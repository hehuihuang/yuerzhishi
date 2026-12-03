"use client";

import { useMemo, useRef, useState } from "react";
import { redFlagsForMonth } from "@/lib/growth/red-flags";
import {
  dayAge,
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
  birthday: string;
  sex: Sex;
  months: number;
  baseMonths: number;
  days: number;
};

type MeasureField = "height" | "weight" | "head";

const METRICS: { metric: Metric; field: MeasureField; labelKey: "heightLabel" | "weightLabel" | "headLabel" }[] = [
  { metric: "length", field: "height", labelKey: "heightLabel" },
  { metric: "weight", field: "weight", labelKey: "weightLabel" },
  { metric: "head", field: "head", labelKey: "headLabel" },
];

const EMPTY_VALUES = { height: "", weight: "", head: "" };
const MAX_MONTHS = 36;

const FEED_SOURCE = "https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding";
const GROWTH_SOURCE = "https://www.who.int/tools/child-growth-standards";
const MILESTONE_SOURCE = "https://www.cdc.gov/ncbddd/actearly/milestones/index.html";

function toNumber(raw: string): number | null {
  const cleaned = String(raw).replace(/[，,]/g, ".").trim();
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

function round(value: number, digits: number): string {
  return String(Number(value.toFixed(digits)));
}

function decimalsFor(metric: Metric): number {
  return metric === "weight" ? 2 : 1;
}

/** The example is a real profile of the kind visitors bring: an 18-month-old boy at the median. */
function exampleProfile() {
  const today = new Date();
  const born = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 18, 15));
  const birthday = born.toISOString().slice(0, 10);
  const lengthBand = referenceBand("length", "boy", 18);
  const weightBand = referenceBand("weight", "boy", 18);
  const headBand = referenceBand("head", "boy", 18);
  return {
    birthday,
    sex: "boy" as Sex,
    values: {
      height: round(lengthBand.p50, 1),
      weight: round(weightBand.p50, 2),
      head: round(headBand.p50, 1),
    },
  };
}

export function MonthlyGuideTool({ t, idPrefix = "monthly" }: { t: Strings; idPrefix?: string }) {
  const birthdayRef = useRef<HTMLInputElement>(null);
  const sexRef = useRef<HTMLSelectElement>(null);
  const [birthday, setBirthday] = useState("");
  const [sex, setSex] = useState<"" | Sex>("");
  const [values, setValues] = useState(EMPTY_VALUES);
  const [result, setResult] = useState<GuideResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tooOld, setTooOld] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [remindOn, setRemindOn] = useState(false);
  const [email, setEmail] = useState("");
  const [remindSending, setRemindSending] = useState(false);
  const [remindMessage, setRemindMessage] = useState("");

  // The site's own tool script and the tool spec address this tool by the plain
  // field ids (#birthday, #sex, #height …), so the home instance keeps them and
  // only a second instance on another page gets a prefix.
  const fieldId = (name: string) => (idPrefix === "monthly" ? name : `${idPrefix}-${name}`);
  const unit = (metric: Metric) => (metric === "weight" ? t.unitKg : t.unitCm);

  const bands = useMemo(() => {
    if (!result) return [];
    return METRICS.map((entry) => {
      const band = referenceBand(entry.metric, result.sex, result.months);
      const value = toNumber(values[entry.field]);
      const usable = value != null && value > 0 ? value : null;
      const p = usable != null ? percentileOf(entry.metric, result.sex, result.months, usable) : null;
      const span = band.p97 - band.p3;
      const dot = usable != null && span > 0 ? Math.min(100, Math.max(0, ((usable - band.p3) / span) * 100)) : null;
      return { ...entry, band, value: usable, p, dot };
    });
  }, [result, values]);

  const stage = useMemo(() => (result ? stageFor(result.months) : null), [result]);

  function run(birthdayValue: string, sexValue: "" | Sex, map: { height: string; weight: string; head: string }) {
    const today = new Date();
    if (!birthdayValue.trim() || !parseBirthday(birthdayValue)) {
      setTooOld(false);
      setResult(null);
      setWarn(null);
      setError(t.errorBirthday);
      birthdayRef.current?.focus();
      return;
    }
    if (monthAge(birthdayValue, today) === -1) {
      setTooOld(false);
      setResult(null);
      setWarn(null);
      setError(t.errorFuture);
      birthdayRef.current?.focus();
      return;
    }
    if (!sexValue) {
      setResult(null);
      setTooOld(false);
      setWarn(null);
      setError(t.errorSex);
      sexRef.current?.focus();
      return;
    }
    const months = monthAge(birthdayValue, today) ?? 0;
    if (months > MAX_MONTHS) {
      setError(null);
      setWarn(null);
      setResult(null);
      setTooOld(true);
      return;
    }
    let warning: string | null = null;
    for (const entry of METRICS) {
      const raw = map[entry.field].trim();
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
    setRemindMessage("");
    setResult({
      birthday: birthdayValue.trim(),
      sex: sexValue,
      months,
      baseMonths: months,
      days: dayAge(birthdayValue, today) ?? 0,
    });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    run(birthday, sex, values);
  }

  function useExample() {
    const example = exampleProfile();
    setBirthday(example.birthday);
    setSex(example.sex);
    setValues(example.values);
    run(example.birthday, example.sex, example.values);
  }

  function nextMonth() {
    setResult((current) => (current ? { ...current, months: Math.min(MAX_MONTHS, current.months + 1) } : current));
  }

  function reset() {
    setResult(null);
    setTooOld(false);
    setError(null);
    setWarn(null);
    setRemindMessage("");
    setRemindOn(false);
    setBirthday("");
    setSex("");
    setValues(EMPTY_VALUES);
    birthdayRef.current?.focus();
  }

  async function saveReminder() {
    if (!result) return;
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setRemindMessage(t.monthlyRemindBad);
      return;
    }
    setRemindSending(true);
    setRemindMessage("");
    try {
      const response = await fetch("/api/reminder/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: address, birthday: result.birthday, sex: result.sex, months: result.months }),
      });
      const payload = (await response.json().catch(() => ({}))) as { message?: string };
      setRemindMessage(payload.message || t.monthlyRemindSent);
    } catch {
      setRemindMessage(t.monthlyRemindNet);
    } finally {
      setRemindSending(false);
    }
  }

  const print = () => {
    if (typeof window !== "undefined") window.print();
  };

  /** The month's "see a doctor" red flags — shown for every month 0–36, printed with the list. */
  const redFlags = result ? redFlagsForMonth(result.months) : null;

  /**
   * Every key claim carries the line that says where it comes from and when it
   * was checked. The link itself appears once per source in a result: the
   * sections that cite the same page name it in plain text, so the visitor sees
   * one control per destination instead of three identical ones.
   */
  const citedSources = new Set<string>();
  const sourceLine = (claim: string, who: string, href: string) => {
    const first = !citedSources.has(href);
    citedSources.add(href);
    return (
      <p className="block-source">
        {claim} · {t.monthlySourceLabel}
        {first ? (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {who}
          </a>
        ) : (
          <span>{who}</span>
        )}
        {t.monthlySourceChecked}
      </p>
    );
  };

  return (
    <div
      className="tool tool-compact"
      id={idPrefix === "monthly" ? "monthly-guide" : `${idPrefix}-monthly-guide`}
      data-tool="monthly-guide"
      data-capability="monthly-guide"
      data-operation="tool-spec"
      data-state={result || tooOld ? "success" : error ? "error" : "idle"}
    >
      <div className="tool-head">
        <h2 className="tool-title" id={fieldId("title")}>
          {t.homeToolTitle}
        </h2>
        <p className="tool-sub">{t.homeToolLede}</p>
      </div>

      <form className="tool-form" onSubmit={submit} noValidate aria-labelledby={fieldId("title")}>
        <div className="field-row field-row-5">
          <div className="field">
            <label className="field-label" htmlFor={fieldId("birthday")}>
              {t.birthdayLabel}
            </label>
            <input
              ref={birthdayRef}
              id={fieldId("birthday")}
              name="birthday"
              data-tool-input="birthday"
              className="input"
              type="text"
              inputMode="numeric"
              autoComplete="bday"
              placeholder="年-月-日"
              value={birthday}
              aria-describedby={fieldId("hint")}
              onChange={(event) => setBirthday(event.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor={fieldId("sex")}>
              {t.sexLabel}
            </label>
            <select
              ref={sexRef}
              id={fieldId("sex")}
              name="sex"
              data-tool-input="sex"
              className="input select"
              value={sex}
              onChange={(event) => setSex(event.target.value as "" | Sex)}
            >
              <option value="">{t.sexPlaceholder}</option>
              <option value="girl">{t.sexGirl}</option>
              <option value="boy">{t.sexBoy}</option>
            </select>
          </div>
        </div>
        <p className="field-hint" id={fieldId("hint")}>
          {t.measureHint}
        </p>

        <details className="tool-more">
          <summary>{t.moreOptions}</summary>
          <div className="field-3 tool-more-fields">
            {METRICS.map((entry) => (
              <div className="field" key={entry.field}>
                <label className="field-label" htmlFor={fieldId(entry.field)}>
                  {t[entry.labelKey]}
                </label>
                <input
                  id={fieldId(entry.field)}
                  name={entry.field}
                  data-tool-input={entry.field}
                  className="input"
                  type="text"
                  inputMode="decimal"
                  placeholder={entry.metric === "weight" ? "9.2" : "72.5"}
                  value={values[entry.field]}
                  onChange={(event) => setValues((current) => ({ ...current, [entry.field]: event.target.value }))}
                />
              </div>
            ))}
          </div>
        </details>

        <div className="capability-actions">
          <button type="submit" className="btn btn-primary" data-tool-submit data-tool-primary>
            {t.monthlyRun}
          </button>
          <button type="button" className="btn btn-quiet" data-shipsite-example onClick={useExample}>
            {t.monthlyExample}
          </button>
        </div>
        <p className="tool-privacy">{t.monthlyPrivacy}</p>
      </form>

      {error ? (
        <p className="tool-error" role="alert">
          {error}
        </p>
      ) : null}

      {tooOld ? (
        <div className="result result-compact" data-tool-result data-tool-output>
          <p className="result-note" role="status">
            {t.monthlyCoverage}
          </p>
        </div>
      ) : null}

      {!result && !tooOld && !error ? <p className="result-empty">{t.monthlyEmpty}</p> : null}

      {result ? (
        <>
        <div className="result result-compact" data-tool-result data-tool-output>
          <div className="result-head">
            <p className="result-age">
              <strong>{result.months}</strong>
              <span className="result-age-unit">{t.monthlyMonthUnit}</span>
              {result.months > result.baseMonths ? <span className="result-badge">{t.monthlyNextBadge}</span> : null}
            </p>
            <p className="result-meta">
              {t.monthlyDaysPrefix}
              {result.days}
              {t.monthlyDaysSuffix}
              {stage ? ` · ${stage.label}` : ""}
            </p>
            <div className="result-actions">
              <button type="button" className="btn btn-quiet" data-next-month onClick={nextMonth} disabled={result.months >= MAX_MONTHS}>
                {t.monthlyNext}
              </button>
              <button type="button" className="btn btn-quiet result-reset" onClick={reset}>
                {t.resetTool}
              </button>
              <button type="button" className="btn btn-secondary print-btn" data-print onClick={print}>
                {t.monthlyPrint}
              </button>
            </div>
          </div>

          <div className="print-area">
            <p className="print-head">
              {t.monthlyPrintHeader} · {result.birthday} · {result.sex === "boy" ? t.sexBoy : t.sexGirl} ·{" "}
              {result.months}
              {t.monthlyMonthUnit}
            </p>

            <div className="result-blocks">
              <section className="result-block">
                <h3>{t.monthlyNote}</h3>
                <ul>
                  {(stage?.note ?? []).map((line, index) => <li key={index}>{line}</li>)}
                </ul>
                {sourceLine(t.monthlyNote, t.monthlySourceCdc, MILESTONE_SOURCE)}
              </section>
              <section className="result-block">
                <h3>{t.monthlyEat}</h3>
                <ul>
                  {(stage?.eat ?? []).map((line, index) => <li key={index}>{line}</li>)}
                </ul>
                {sourceLine(t.monthlyEat, t.monthlySourceWhoFeed, FEED_SOURCE)}
              </section>
              <section className="result-block">
                <h3>{t.monthlyDo}</h3>
                <ul>
                  {(stage?.do ?? []).map((line, index) => <li key={index}>{line}</li>)}
                </ul>
                {sourceLine(t.monthlyDo, t.monthlySourceCdc, MILESTONE_SOURCE)}
              </section>
            </div>

            {redFlags ? (
              <section className="red-flags" data-red-flag="month" data-credit="monthly-doctor">
                  <h3>{t.monthlyDoctor}</h3>
                  <ul className="red-flag-list">
                    {redFlags.items.map((flag) => (
                      <li key={flag.domain}>
                        <span className="red-flag-domain">{flag.domain}</span>
                        {"："}
                        <span className="red-flag-text">{flag.text}</span>
                      </li>
                    ))}
                    <li>
                      <span className="red-flag-domain">{t.monthlyRegression}</span>
                      {"："}
                      <span className="red-flag-text">{redFlags.regression}</span>
                    </li>
                  </ul>
                  <p className="red-flag-note">{t.monthlyDoctorNote}</p>
                  {sourceLine(t.monthlyDoctor, t.monthlySourceCdc, MILESTONE_SOURCE)}
                </section>
            ) : null}

            <div className="bands">
              <h3 className="bands-title">{t.monthlyBands}</h3>
              <div className="bands-grid">
                {bands.map((entry) => (
                  <div className="band" key={entry.field}>
                    <div className="band-head">
                      <span className="band-name">{t[entry.labelKey]}</span>
                      <span className="band-now">
                        {entry.value != null ? `${round(entry.value, decimalsFor(entry.metric))}${unit(entry.metric)}` : t.bandEmpty}
                        {entry.p != null ? ` · ${t.monthlyPercentilePrefix}${Math.round(entry.p)}${t.monthlyPercentileSuffix}` : ""}
                      </span>
                    </div>
                    <div className="band-track" aria-hidden="true">
                      {entry.dot != null ? <span className="band-dot" style={{ left: `${entry.dot}%` }} /> : null}
                    </div>
                    <p className="band-scale">
                      <span>
                        {t.bandP3} {round(entry.band.p3, decimalsFor(entry.metric))}
                      </span>
                      <span>
                        {t.bandP50} {round(entry.band.p50, decimalsFor(entry.metric))}
                      </span>
                      <span>
                        {t.bandP97} {round(entry.band.p97, decimalsFor(entry.metric))}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
              {sourceLine(t.monthlyBands, t.monthlySourceWhoGrowth, GROWTH_SOURCE)}
            </div>
          </div>

        </div>

          <div className="remind">
            <label className="remind-toggle" htmlFor={fieldId("remind")}>
              <input
                id={fieldId("remind")}
                type="checkbox"
                checked={remindOn}
                onChange={(event) => setRemindOn(event.target.checked)}
              />
              <span>{t.monthlyRemind}</span>
            </label>
            {remindOn ? (
              <div className="remind-row">
                <input
                  type="email"
                  className="input"
                  value={email}
                  placeholder={t.monthlyRemindEmail}
                  aria-label={t.monthlyRemindEmail}
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                />
                <button type="button" className="btn btn-quiet" onClick={saveReminder} disabled={remindSending}>
                  {remindSending ? t.monthlyRemindSaving : t.monthlyRemindSave}
                </button>
                <span className="remind-note">{t.monthlyRemindNote}</span>
              </div>
            ) : null}
            {remindMessage ? (
              <p className="remind-msg" role="status">
                {remindMessage}
              </p>
            ) : null}
          </div>
      </>) : null}

      {warn ? (
        <p className="tool-warn" role="status">
          {warn}
        </p>
      ) : null}
    </div>
  );
}
