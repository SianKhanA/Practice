"use client";

import { BookOpen, Check, ChevronDown, CircleHelp, Clock3, Code2, Copy, Eye, EyeOff, GitBranch, ListChecks, LockKeyhole } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import type { phases } from "./curriculum";
import type { Exercise } from "./curriculum/types";
import { statuses, type WeekPatch, type WeekRecord } from "./records";

const tabs = [
  { id: "exercise", label: "Exercise", icon: Code2 },
  { id: "hints", label: "Hints", icon: CircleHelp },
  { id: "solution", label: "Solution", icon: LockKeyhole },
] as const;

export type ExerciseTab = typeof tabs[number]["id"];

export function ExerciseCard({ exercise, phase, record, hours, tab, setTab, onChoose, onChange, readOnly }: {
  exercise: Exercise;
  phase: (typeof phases)[number];
  record: WeekRecord;
  hours: number;
  tab: ExerciseTab;
  setTab: (tab: ExerciseTab) => void;
  onChoose: () => void;
  onChange: (patch: WeekPatch) => void;
  readOnly: boolean;
}) {
  const [revealed, setRevealed] = useState(false);
  const completed = record.checks.filter(Boolean).length;

  function toggleCheck(index: number, checked: boolean) {
    const checks: WeekRecord["checks"] = [...record.checks];
    checks[index] = checked;
    onChange({ checks, ...(checked && record.status === "todo" ? { status: "working" } : {}) });
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!offset && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + offset + tabs.length) % tabs.length;
    setTab(tabs[next].id);
    document.getElementById(`tab-${tabs[next].id}`)?.focus();
  }

  return (
    <article className="panel exercise-card">
      <div className="exercise-header">
        <div className="exercise-top">
          <span className="topic" data-tone={phase.color}><Code2 size={16} /> {phase.title}</span>
          <StatusPill status={record.status} />
        </div>
        <h3>{exercise.title}</h3>
        <p>{exercise.summary}</p>
        <div className="exercise-meta">
          <span><Clock3 size={16} /> {hours}h practice</span>
          <button type="button" className="text-button" onClick={onChoose} disabled={readOnly}>Choose exercise</button>
        </div>
        {record.focus && <p className="personal-focus"><strong>My focus</strong> {record.focus}</p>}
      </div>
      <div className="workout-tabs" role="tablist" aria-label="Exercise materials">
        {tabs.map(({ id, label, icon: Icon }, index) => (
          <button type="button" key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id}
            aria-controls={tab === id ? `panel-${id}` : undefined} tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)} onKeyDown={(event) => navigateTabs(event, index)}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div className="exercise-body" id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0}>
        {tab === "exercise" && (
          <>
            <div className="body-section-heading"><h4><ListChecks size={18} /> Practice checklist</h4><span>{completed}/{exercise.tasks.length} done</span></div>
            <div className="checklist">
              {exercise.tasks.map((task, index) => (
                <label key={task}>
                  <input type="checkbox" checked={record.checks[index]} onChange={(event) => toggleCheck(index, event.target.checked)} disabled={readOnly} />
                  <span className="check-square"><Check size={13} strokeWidth={2.8} /></span>
                  <span>{task}</span>
                </label>
              ))}
            </div>
            <details className="disclosure">
              <summary><Code2 size={17} /> Setup &amp; starter Python <ChevronDown size={16} className="disclosure-arrow" /></summary>
              <div className="disclosure-body">
                <p>{exercise.setup}</p>
                <CodeBlock code={exercise.starter.trim()} label="Starter Python" />
              </div>
            </details>
            {exercise.source && <a className="source-link" href={exercise.source.url} target="_blank" rel="noreferrer">
              <GitBranch size={16} /> {exercise.source.label}
            </a>}
          </>
        )}

        {tab === "hints" && (
          <>
            <div className="body-section-heading"><h4><CircleHelp size={18} /> Try a hint</h4></div>
            <p className="muted">Open one hint when you get stuck. Save what helped in your journal.</p>
            <div className="hint-list">
              {exercise.hints.map((hint, index) => (
                <details key={hint} className="disclosure">
                  <summary>Hint {index + 1} <ChevronDown size={16} className="disclosure-arrow" /></summary>
                  <div className="disclosure-body"><p>{hint}</p></div>
                </details>
              ))}
              <details className="disclosure">
                <summary>Expected output <ChevronDown size={16} className="disclosure-arrow" /></summary>
                <div className="disclosure-body"><p>{exercise.expected}</p></div>
              </details>
            </div>
          </>
        )}

        {tab === "solution" && (
          revealed ? (
            <div className="reference">
              <div className="body-section-heading">
                <h4>Reference solution</h4>
                <button className="text-button" type="button" onClick={() => setRevealed(false)}><EyeOff size={16} /> Hide solution</button>
              </div>
              <p className="reference-result"><strong>Expected output</strong> {exercise.expected}</p>
              <CodeBlock code={`${exercise.starter.trim()}\n\n${exercise.solution.trim()}`} label="Reference Python" />
              <div className="assessment">
                <h4>How did it go?</h4>
                <p>Compare your result and approach with the reference, then save a self-assessment.</p>
                <div className="assessment-actions">
                  <button type="button" className="button button-secondary" aria-pressed={record.assessment === "review"} disabled={readOnly}
                    onClick={() => onChange({ assessment: record.assessment === "review" ? "none" : "review" })}>Needs review</button>
                  <button type="button" className="button button-secondary" aria-pressed={record.assessment === "understood"} disabled={readOnly}
                    onClick={() => onChange({ assessment: record.assessment === "understood" ? "none" : "understood" })}>I understand it</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="solution-gate">
              <span><LockKeyhole size={24} /></span>
              <h4>Solution hidden</h4>
              <p>Try the exercise first, then compare your approach with the reference.</p>
              <button type="button" className="button button-primary" onClick={() => setRevealed(true)}><Eye size={17} /> Reveal solution</button>
            </div>
          )
        )}
      </div>

      <div className="exercise-footer">
        <span><BookOpen size={16} /> {record.assessment === "understood" ? "Self-assessment saved" : record.assessment === "review" ? "Flagged for review" : "Run in your Python environment"}</span>
        <button type="button" className={`button ${record.status === "complete" ? "button-secondary" : "button-primary"}`} disabled={readOnly}
          onClick={() => onChange({ status: record.status === "complete" ? "working" : "complete" })}>
          {record.status === "complete" ? "Reopen week" : <><Check size={18} /> Mark complete</>}
        </button>
      </div>
    </article>
  );
}

export function StatusPill({ status }: { status: WeekRecord["status"] }) {
  return <span className="status-pill" data-status={status}>{status === "complete" ? <Check size={13} /> : <span />}
    {statuses.find(({ id }) => id === status)?.label}</span>;
}

export function CopyButton({ text, name = "Copy" }: { text: string; name?: string }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage("Copy unavailable");
    }
  }
  return (
    <button type="button" className="copy-button" onClick={() => void copy()} aria-live="polite">
      {message === "Copied" ? <Check size={15} /> : <Copy size={15} />} {message || name}
    </button>
  );
}

function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <div className="code-block">
      <div className="code-toolbar"><span>{label}</span><CopyButton text={code} name="Copy Python" /></div>
      <pre tabIndex={0}><code>{code}</code></pre>
    </div>
  );
}
