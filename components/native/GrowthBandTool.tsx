"use client";

import { useRef, useState } from "react";
import {
  bandPosition,
  clampMonth,
  fmtValue,
  percentileOf,
  plausibleRange,
  referenceBand,
  type Metric,
  type Sex,
} from "@/lib/growth";
import { uiStringsFor } from "@/lib/ui-strings";

type Strings = ReturnType<typeof uiStringsFor>;

type Row = {
  metric: Metric;
  field: "height" | "weight" | "head";
  labelKey: "heightLabel" | "weightLabel" | "headLabel";
};

const METRICS: Row[] = [
  { metric: "length", field: "height", labelKey: "heightLabel" },
  { metric: "weight", field: "weight", labelKey: "weightLabel" },
  { metric: "head", field: "head", labelKey: "headLabel" },
];

const EMPTY_VALUES = { height: "", weight: "", head: "" };

function toNumber(raw: string): number | null {
  const cleaned = String(raw).replace(/[，,]/g, ".").trim();
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

export function GrowthBandTool({ t, idPrefix = "" }: { t: Strings; idPrefix?: string }) {
  // On its own page the tool keeps the plain ids the tool spec and the site's
  // own script address (#sex, #month, #height); a second instance gets a prefix.
  const fieldId = (name: string) => (idPrefix ? `${idPrefix}-${name}` : name);
  const [sex, setSex] = useState<"" | Sex>("");
  const [month, setMonth] = useState("");
  const [values, setValues] = useState(EMPTY_VALUES);
  const [result, setResult] = useState<{ month: number; sex: Sex } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const sexRef = useRef<HTMLSelectElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const measureRef = useRef<HTMLInputElement>(null);

  const ready = sex !== "" && month.trim() !== "";
  const unit = (metric: Metric) => (metric === "weight" ? t.unitKg : t.unitCm);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const rawMonth = toNumber(month);
    if (rawMonth == null || rawMonth < 0 || rawMonth > 160) {
      setResult(null);
      setError(t.errorMonth);
      monthRef.current?.focus();
      return;
    }
    if (!sex) {
      setError(t.errorSex);
      sexRef.current?.focus();
      return;
    }
    const filled = METRICS.filter((entry) => values[entry.field].trim() !== "");
    if (filled.length === 0) {
      setResult(null);
      setError(t.growthNeedMeasure);
      measureRef.current?.focus();
      return;
    }
    let warning: string | null = null;
    for (const entry of filled) {
      const value = toNumber(values[entry.field]);
      if (value == null || value <= 0) {
        setResult(null);
        setError(t.errorValue);
        return;
      }
      const [low, high] = plausibleRange(entry.metric);
      if (value < low || value > high) warning = t.errorRange;
    }
    setError(null);
    setWarn(warning);
    setResult({ month: Math.round(rawMonth), sex });
  }

  function reset() {
    setSex("");
    setMonth("");
    setValues(EMPTY_VALUES);
    setResult(null);
    setError(null);
    setWarn(null);
    sexRef.current?.focus();
  }

  const rows =
    result == null
      ? []
      : METRICS.filter((entry) => values[entry.field].trim() !== "").map((entry) => {
          const band = referenceBand(entry.metric, result.sex, clampMonth(result.month));
          const value = toNumber(values[entry.field]) as number;
          const p = percentileOf(entry.metric, result.sex, clampMonth(result.month), value);
          return {
            ...entry,
            band,
            value,
            p,
            p3Pos: bandPosition(band.p3, band),
            p50Pos: bandPosition(band.p50, band),
            p97Pos: bandPosition(band.p97, band),
            dot: bandPosition(value, band),
          };
        });

  return (
    <div className="tool" id="growth-band" data-tool="growth-band" data-capability="growth-band" data-operation="tool-spec" data-state={result ? "success" : error ? "error" : "idle"}>
      <div className="tool-head">
        <h2 className="tool-title">{t.growthToolTitle}</h2>
        <p className="tool-sub">{t.growthToolLede}</p>
      </div>

      <form className="tool-form" onSubmit={submit} noValidate>
        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor={fieldId("sex")}>
              {t.sexLabel}
            </label>
            <select
              ref={sexRef}
              id={fieldId("sex")}
              name="sex" data-tool-input="sex"
              className="select"
              value={sex}
              onChange={(event) => setSex(event.target.value as "" | Sex)}
            >
              <option value="">{t.sexPlaceholder}</option>
              <option value="boy">{t.sexBoy}</option>
              <option value="girl">{t.sexGirl}</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor={fieldId("month")}>
              {t.monthLabel}
              <span className="field-unit">（{t.monthsUnit}）</span>
            </label>
            <input
              ref={monthRef}
              id={fieldId("month")}
              name="month" data-tool-input="month"
              className="input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={t.monthPlaceholder}
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              aria-describedby={fieldId("month-hint")}
            />
            <p className="field-hint" id={fieldId("month-hint")}>
              {t.monthHint}
            </p>
          </div>
        </div>

        <div className="field-3">
          {METRICS.map((entry, index) => (
            <div className="field" key={entry.field}>
              <label className="field-label" htmlFor={fieldId(entry.field)}>
                {t[entry.labelKey]}
                <span className="field-unit">（{unit(entry.metric)}）</span>
              </label>
              <input
                ref={index === 0 ? measureRef : undefined}
                id={fieldId(entry.field)}
                name={entry.field}
                data-tool-input={entry.field}
                className="input"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder={entry.metric === "weight" ? "9.2" : "72.5"}
                value={values[entry.field]}
                onChange={(event) => setValues((current) => ({ ...current, [entry.field]: event.target.value }))}
              />
            </div>
          ))}
        </div>

        <div className="capability-actions">
          <button
            type="submit"
            className="btn btn-primary primary tool-submit"
            aria-disabled={ready ? undefined : "true"}
            data-tool-primary
          >
            {ready ? t.growthRun : t.growthRunNotReady}
          </button>
        </div>
        <p className="tool-hint">{t.privacyLine}</p>
        {error ? (
          <p className="tool-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>

      {result ? (
        <div className="result result-enter" data-tool-result data-tool-output>
          <h3 className="result-title">
            {t.growthHeading
              .replace("{month}", String(result.month))
              .replace("{sex}", result.sex === "boy" ? t.sexBoy : t.sexGirl)}
          </h3>
          {result.month > 36 ? <p className="result-meta">{t.growthCoverage.replace("{month}", String(result.month))}</p> : null}
          {warn ? (
            <p className="tool-error" role="alert">
              {warn}
            </p>
          ) : null}

          <div className="bands">
            {rows.map((row) => (
              <div className="band" key={row.field}>
                <div className="band-head">
                  <span className="band-name">{t[row.labelKey]}</span>
                  <span className="band-now">
                    {fmtValue(row.metric, row.value)} {unit(row.metric)}
                  </span>
                </div>
                <div className="band-track">
                  <span className="band-range" style={{ left: `${row.p3Pos}%`, right: `${100 - row.p97Pos}%` }} />
                  <span className="band-median" style={{ left: `${row.p50Pos}%` }} />
                  <span className="band-dot" style={{ left: `${row.dot}%` }} />
                </div>
                <div className="band-scale">
                  <span>
                    {t.bandLow} {fmtValue(row.metric, row.band.p3)}
                  </span>
                  <span>
                    {t.bandMid} {fmtValue(row.metric, row.band.p50)}
                  </span>
                  <span>
                    {t.bandHigh} {fmtValue(row.metric, row.band.p97)}
                  </span>
                </div>
                <p className="band-range-line">
                  {t.growthRange
                    .replace("{low}", fmtValue(row.metric, row.band.p3))
                    .replace("{high}", fmtValue(row.metric, row.band.p97))
                    .replace("{unit}", unit(row.metric))}
                </p>
                <p className="band-verdict">
                  {(row.p < 3
                    ? t.growthConclusionLow
                    : row.p > 97
                      ? t.growthConclusionHigh
                      : t.growthConclusionIn
                  ).replace("{p}", String(Math.round(row.p)))}
                </p>
              </div>
            ))}
          </div>
          <p className="band-caption">{t.growthNote}</p>

          <button type="button" className="btn btn-secondary result-reset" onClick={reset}>
            {t.resetTool}
          </button>
        </div>
      ) : null}
    </div>
  );
}
