"use client";

import { BookOpen, Check, Clock3, Code2, FlaskConical, Lightbulb, ListChecks, NotebookPen } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { dayLabel, sessionLabel, totalDays, type StudyDay } from "./curriculum/daily-plan";
import { weekLabel, weeks } from "./curriculum";
import { dayKey, hasDayProgress, type DayDraft, type DayPatch, type DayRecords } from "./daily-records";
import type { WeekRecord } from "./records";
import { StatusPill } from "./workout";

export function durationLabel(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function dayStatus(record: DayPatch | undefined): WeekRecord["status"] {
  if (record?.complete) return "complete";
  return hasDayProgress(record) ? "working" : "todo";
}

export function DayStrip({ days, selected, records, week, target, picker, onSelect }: {
  days: StudyDay[];
  selected: number;
  records: DayRecords;
  week: number;
  target: number;
  picker: ReactNode;
  onSelect: (day: number) => void;
}) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const row = list.current;
    const active = row?.querySelector<HTMLLIElement>('li:has([aria-current="step"])');
    if (!row || !active) return;
    if (active.offsetLeft < row.scrollLeft) row.scrollLeft = active.offsetLeft;
    const right = active.offsetLeft + active.offsetWidth;
    if (right > row.scrollLeft + row.clientWidth) row.scrollLeft = right - row.clientWidth;
  }, [selected]);
  const practice = days.filter(({ track }) => track === "practice").reduce((sum, { minutes }) => sum + minutes, 0);
  return (
    <section className="day-strip" aria-labelledby="day-strip-title">
      <div className="section-top">
        <div>
          <h2 id="day-strip-title">{weekLabel(week)} <span>· {target}h planned</span></h2>
          <p>{week <= 2 && days[0].activity === weeks[week - 1].exercise.id ? "Original two-week refresher" : `${durationLabel(practice)} practice · ${durationLabel(target * 60 - practice)} research`}</p>
        </div>
        {picker}
      </div>
      <ol ref={list} className="day-strip-items">
        {days.map(({ day, activity, title, track, minutes }) => {
          const complete = Boolean(records[dayKey(day, activity)]?.complete);
          return (
            <li key={day}>
              <button type="button" className="day-chip" data-track={track} aria-current={selected === day ? "step" : undefined}
                aria-label={`${dayLabel(day)}, ${title}, ${durationLabel(minutes)}${complete ? ", complete" : ""}`}
                onClick={() => onSelect(day)}>
                <span className="day-chip-top"><strong>{dayLabel(day)}</strong>{complete ? <Check size={15} /> : track === "research" ? <FlaskConical size={14} /> : <Code2 size={14} />}</span>
                <span className="day-chip-title">{title}</span>
                <small>{durationLabel(minutes)}</small>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function DaySession({ session, record, focus, onChange, onSelect, onOpenExercise, readOnly }: {
  session: StudyDay;
  record: DayPatch | undefined;
  focus: string;
  onChange: (patch: DayPatch) => void;
  onSelect: (day: number) => void;
  onOpenExercise: () => void;
  readOnly: boolean;
}) {
  const { day, minutes, title, steps, track, outcome, checkpoints, links } = session;
  const research = track === "research";
  const checked = steps.filter((_, index) => record?.checks?.[index]).length;
  return (
    <article className="panel day-session" aria-labelledby="selected-session">
      <div className="day-session-heading">
        <div className="exercise-top">
          <span className="topic" data-tone={research ? "violet" : "mint"}>
            {research ? <FlaskConical size={16} /> : <Code2 size={16} />} {research ? "Research" : "ML practice"}
          </span>
          <StatusPill status={dayStatus(record)} />
        </div>
        <div className="day-kicker">{sessionLabel(day)} <span><Clock3 size={15} /> {minutes} minutes</span></div>
        <h2 id="selected-session">{title}</h2>
        {focus && !research && <p className="day-focus"><strong>My focus</strong> {focus}</p>}
      </div>
      <div className="day-session-body">
        <div className="body-section-heading"><h3><ListChecks size={18} /> Session checklist</h3><span>{checked}/{steps.length} done</span></div>
        <ol className="day-steps checklist">
          {steps.map(({ task, minutes: duration }, index) => (
            <li key={task}>
              <label>
                <input type="checkbox" checked={Boolean(record?.checks?.[index])} disabled={readOnly}
                  onChange={(event) => onChange({ checks: { [index]: event.target.checked } })} />
                <span className="check-square"><Check size={13} strokeWidth={2.8} /></span>
                <span className="day-step-task">{task}</span>
                <span className="day-step-time">{duration} min</span>
              </label>
            </li>
          ))}
        </ol>

        <div className="day-outcome">
          <Lightbulb size={18} />
          <div><h3>Finish with</h3><p>{outcome}</p></div>
        </div>
        {checkpoints && <details className="disclosure day-self-check">
          <summary>Self-check questions</summary>
          <div className="disclosure-body"><ul>{checkpoints.map((question) => <li key={question}>{question}</li>)}</ul></div>
        </details>}
        {links && <div className="day-links" aria-label="Session resources">
          <BookOpen size={16} />
          <ul>{links.map(({ url, label }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
        </div>}
      </div>
      <div className="day-session-actions">
        <div className="day-nav">
          <button type="button" className="button button-secondary" disabled={day === 1} onClick={() => onSelect(day - 1)}>Previous day</button>
          <button type="button" className="button button-secondary" disabled={day === totalDays} onClick={() => onSelect(day + 1)}>Next day</button>
        </div>
        <button type="button" className={`button ${record?.complete ? "button-secondary" : "button-primary"}`} disabled={readOnly}
          onClick={() => onChange({ complete: !record?.complete })}>
          {record?.complete ? "Reopen day" : <><Check size={17} /> Complete day</>}
        </button>
      </div>
      {!research && <div className="day-exercise-link">
        <button type="button" className="text-button" onClick={onOpenExercise}><Code2 size={16} /> Open Python exercise, hints, and solution</button>
      </div>}
    </article>
  );
}

const journalPrompts = [
  "What I revised",
  "What I understood",
  "What still feels unclear",
  "Code or experiments I tried",
  "Papers I explored",
  "What to revisit",
].join("\n\n");

export function DayJournal({ session, record, draft, onDraft, onSave, readOnly }: {
  session: StudyDay;
  record: DayPatch | undefined;
  draft: DayDraft | undefined;
  onDraft: (patch: DayDraft) => void;
  onSave: (patch: DayPatch) => void;
  readOnly: boolean;
}) {
  const time = draft?.minutes ?? (record?.minutes ? String(record.minutes) : "");
  const notes = draft?.notes ?? record?.notes ?? "";
  const patch: DayPatch = {};
  if (Number(time) !== (record?.minutes ?? 0)) patch.minutes = Number(time);
  if (notes !== (record?.notes ?? "")) patch.notes = notes;
  const changed = Object.keys(patch).length > 0;
  return (
    <form className="panel journal-form day-journal" onSubmit={(event) => {
      event.preventDefault();
      if (changed) onSave(patch);
    }}>
      <div className="journal-heading">
        <span className="journal-icon"><NotebookPen size={17} /></span>
        <h3>Daily journal</h3>
        <span>{dayLabel(session.day)}</span>
      </div>
      <fieldset disabled={readOnly}>
        <label className="field">
          <span>Minutes spent</span>
          <input type="number" min="0" max="1440" step="1" inputMode="numeric" placeholder={String(session.minutes)} value={time}
            onChange={(event) => onDraft({ minutes: event.target.value })} />
        </label>
        <label className="field">
          <span>Session notes</span>
          <textarea rows={6} maxLength={4000} value={notes} placeholder="What did you try, learn, or want to revisit?"
            onChange={(event) => onDraft({ notes: event.target.value })} />
        </label>
        {!notes.trim() && <button type="button" className="text-button journal-template" onClick={() => onDraft({ notes: `${journalPrompts}\n\n` })}>Use journal prompts</button>}
        <div className="journal-actions">
          <span aria-live="polite">{changed ? "Unsaved notes" : ""}</span>
          <button type="submit" className="button button-secondary" disabled={!changed}><Check size={17} /> Save day notes</button>
        </div>
      </fieldset>
    </form>
  );
}
