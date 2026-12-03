"use client";

import { useMemo, useRef, useState } from "react";
import {
  bandPosition,
  dayAge,
  fmtValue,
  monthAge,
  parseBirthday,
  percentileOf,
  plausibleRange,
  referenceBand,
  stageFor,
  type Metric,
  type Sex,
} from "@/lib/growth";
import { uiStringsFor } from "@/lib/ui-strings";

type Strings = ReturnType<typeof uiStringsFor>;

type GuideResult = {
  months: number;
  days: number;
  stage: ReturnType<typeof stageFor>;
};

const METRICS: { metric: Metric; field: "height" | "weight" | "head"; labelKey: "heightLabel" | "weightLabel" | "headLabel" }[] = [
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

export function MonthlyGuideTool({ t }: { t: Strings }) {
  const [birthday, setBirthday] = useState("");
  const [sex, setSex] = useState<"" | Sex>("");
  const [values, setValues] = useState(EMPTY_VALUES);
  const [result, setResult] = useState<GuideResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tooOld, setTooOld] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const birthdayRef = useRef<HTMLInputElement>(null);
  const sexRef = useRef<HTMLSelectElement>(null);
  const firstMeasureRef = useRef<HTMLInputElement>(null);

  const ready = birthday.trim() !== "" && sex !== "";
  const unit = (metric: Metric) => (metric === "weight" ? t.unitKg : t.unitCm);

  const bands = useMemo(() => {
    if (!result || !sex) return [];
    return METRICS.map((entry) => {
      const band = referenceBand(entry.metric, sex, result.months);
      const value = toNumber(values[entry.field]);
      const p = value != null && value > 0 ? percentileOf(entry.metric, sex, result.months, value) : null;
      return { ...entry, band, value, p };
    });
  }, [result, sex, values]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const birth = parseBirthday(birthday);
    if (!birthday.trim() || !birth) {
      setTooOld(false);
      setResult(null);
      setError(t.errorBirthday);
      birthdayRef.current?.focus();
      return;
    }
    const today = new Date();
    if (monthAge(birthday, today) === -1) {
      setTooOld(false);
      setResult(null);
      setError(t.errorFuture);
      birthdayRef.current?.focus();
      return;
    }
    if (!sex) {
      setError(t.errorSex);
      sexRef.current?.focus();
      return;
    }
    const months = monthAge(birthday, today) ?? 0;
    if (months > 36) {
      setError(null);
      setWarn(null);
      setResult(null);
      setTooOld(true);
      return;
    }
    let warning: string | null = null;
    for (const entry of METRICS) {
      const raw = values[entry.field].trim();
      if (!raw) continue;
      const value = toNumber(raw);
      if (value == null || value <= 0) {
        setError(t.errorValue);
        setResult(null);
        setTooOld(false);
        return;
      }
      const [low, high] = plausibleRange(entry.metric);
      if (value < low || value > high) warning = t.errorRange;
    }
    setError(null);
    setTooOld(false);
    setWarn(warning);
    setResult({ months, days: dayAge(birthday, today) ?? 0, stage: stageFor(months) });
  }

  function reset() {
    setResult(null);
    setTooOld(false);
    setError(null);
    setWarn(null);
    setBirthday("");
    setSex("");
    setValues(EMPTY_VALUES);
    birthdayRef.current?.focus();
  }

  return (
    <div className="tool" id="monthly-guide" data-tool="monthly-guide" data-capability="monthly-guide" data-operation="tool-spec" data-state={result || tooOld ? "success" : error ? "error" : "idle"}>
      <div className="tool-head">
        <h2 className="tool-title">{t.homeToolTitle}</h2>
        <p className="tool-sub">{t.homeToolLede}</p>
      </div>

      <form className="tool-form" onSubmit={submit} noValidate>
        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor="birthday">
              {t.birthdayLabel}
            </label>
            <input
              ref={birthdayRef}
              id="birthday"
              name="birthday" data-tool-input="birthday"
              className="input"
              type="text"
              inputMode="numeric"
              autoComplete="bday"
              placeholder={t.birthdayPlaceholder}
              value={birthday}
              onChange={(event) => setBirthday(event.target.value)}
              aria-describedby="birthday-hint"
            />
            <p className="field-hint" id="birthday-hint">
              {t.birthdayHint}
            </p>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="sex">
              {t.sexLabel}
            </label>
            <select
              ref={sexRef}
              id="sex"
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
        </div>

        <div className="field-3">
          {METRICS.map((entry, index) => (
            <div className="field" key={entry.field}>
              <label className="field-label" htmlFor={entry.field}>
                {t[entry.labelKey]}
                <span className="field-unit">
                  （{unit(entry.metric)}）
                </span>
                <span className="field-optional">{t.optionalMark}</span>
              </label>
              <input
                ref={index === 0 ? firstMeasureRef : undefined}
                id={entry.field}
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
        <p className="field-hint">{t.measureHint}</p>

        <div className="capability-actions">
          <button
            type="submit"
            className="btn btn-primary primary tool-submit"
            aria-disabled={ready ? undefined : "true"}
            data-tool-primary
          >
            {ready ? t.homeRun : t.homeRunNotReady}
          </button>
        </div>
        <p className="tool-hint">{t.privacyLine}</p>
        {error ? (
          <p className="tool-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>

      {tooOld ? (
        <div className="result" data-tool-result data-tool-output>
          <p className="tool-error" role="status">
            {t.errorTooOld}
          </p>
          <button type="button" className="btn btn-secondary result-reset" onClick={reset}>
            {t.resetTool}
          </button>
        </div>
      ) : null}

      {result ? (
        <div className="result result-enter" data-tool-result data-tool-output>
          <div className="result-head">
            <p className="result-age">{t.ageLine.replace("{months}", String(result.months))}</p>
            <span className="result-meta">{t.ageDays.replace("{days}", String(result.days))}</span>
            <span className="result-stage">{t.stageLabel.replace("{stage}", result.stage.label)}</span>
          </div>
          {warn ? (
            <p className="tool-error" role="alert">
              {warn}
            </p>
          ) : null}

          <div className="result-blocks">
            <section className="result-block">
              <h3>{t.noteHeading}</h3>
              <ul>
                {result.stage.note.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
            <section className="result-block">
              <h3>{t.eatHeading}</h3>
              <ul>
                {result.stage.eat.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
            <section className="result-block">
              <h3>{t.doHeading}</h3>
              <ul>
                {result.stage.do.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="bands">
            <h3 className="bands-title">{t.bandHeading}</h3>
            {bands.map((entry) => {
              const p3 = bandPosition(entry.band.p3, entry.band);
              const p50 = bandPosition(entry.band.p50, entry.band);
              const p97 = bandPosition(entry.band.p97, entry.band);
              const dot = entry.value != null && entry.value > 0 ? bandPosition(entry.value, entry.band) : null;
              const u = unit(entry.metric);
              return (
                <div className="band" key={entry.field}>
                  <div className="band-head">
                    <span className="band-name">{t[entry.labelKey]}</span>
                    <span className="band-now">
                      {entry.value != null && entry.value > 0
                        ? `${fmtValue(entry.metric, entry.value)} ${u}`
                        : t.optionalMark}
                    </span>
                  </div>
                  <div className="band-track">
                    <span className="band-range" style={{ left: `${p3}%`, right: `${100 - p97}%` }} />
                    <span className="band-median" style={{ left: `${p50}%` }} />
                    {dot != null ? <span className="band-dot" style={{ left: `${dot}%` }} /> : null}
                  </div>
                  <div className="band-scale">
                    <span>
                      {t.bandLow} {fmtValue(entry.metric, entry.band.p3)}
                    </span>
                    <span>
                      {t.bandMid} {fmtValue(entry.metric, entry.band.p50)}
                    </span>
                    <span>
                      {t.bandHigh} {fmtValue(entry.metric, entry.band.p97)}
                    </span>
                  </div>
                  <p className="band-verdict">
                    {entry.p != null ? t.bandPercentile.replace("{p}", String(Math.round(entry.p))) : t.bandNotEntered}
                  </p>
                </div>
              );
            })}
            <p className="band-caption">{t.bandCaption}</p>
          </section>

          <button type="button" className="btn btn-secondary result-reset" onClick={reset}>
            {t.resetTool}
          </button>
        </div>
      ) : null}
    </div>
  );
}
