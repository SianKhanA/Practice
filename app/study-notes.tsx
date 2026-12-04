"use client";

import { BookOpen, Check, ChevronDown, Clock3, FileText, FlaskConical, NotebookPen } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { paperTemplate, readingPasses, researchResources, researchWeeks } from "./curriculum/research";
import { weekLabel } from "./curriculum";
import { statuses, type JournalDraft, type WeekPatch, type WeekRecord, type WeekStatus } from "./records";
import { CopyButton } from "./workout";

const journalFields = [
  { id: "hints", label: "My hints", placeholder: "What clue or approach helped?" },
  { id: "expected", label: "My expected result", placeholder: "What should the code return?" },
  { id: "reflection", label: "Reflection", placeholder: "What happened? What would you try next?" },
] as const;

export function Journal({ week, record, draft, onDraft, onSave, onStatus, readOnly }: {
  week: number;
  record: WeekRecord;
  draft: JournalDraft | undefined;
  onDraft: (patch: JournalDraft) => void;
  onSave: (patch: WeekPatch) => void;
  onStatus: (status: WeekStatus) => void;
  readOnly: boolean;
}) {
  const patch: WeekPatch = {};
  for (const { id } of journalFields) {
    if (draft?.[id] !== undefined && draft[id] !== record[id]) patch[id] = draft[id];
  }
  const hours = draft?.hours ?? (record.hours ? String(record.hours) : "");
  if (Number.isFinite(Number(hours)) && Number(hours) !== record.hours) patch.hours = Number(hours);
  const changed = Object.keys(patch).length > 0;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (changed) onSave(patch);
  }

  return (
    <form className="panel journal-form" onSubmit={submit}>
      <div className="journal-heading">
        <span className="journal-icon"><NotebookPen size={17} /></span>
        <h3>Progress journal</h3>
        <span>{weekLabel(week)}</span>
      </div>
      <fieldset disabled={readOnly}>
        <div className="journal-meta">
          <label className="field">
            <span>Status</span>
            <span className="select-control">
              <select value={record.status} onChange={(event) => onStatus(event.target.value as WeekStatus)}>
                {statuses.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
              </select>
              <ChevronDown className="select-arrow" size={15} />
            </span>
          </label>
          <label className="field">
            <span>Hours logged</span>
            <input type="number" min="0" max="168" step="any" inputMode="decimal" placeholder="0" value={hours} onChange={(event) => onDraft({ hours: event.target.value })} />
          </label>
        </div>
        {journalFields.map(({ id, label, placeholder }) => (
          <label className="field" key={id}>
            <span>{label}</span>
            <textarea rows={2} maxLength={4000} placeholder={placeholder} value={draft?.[id] ?? record[id]}
              onChange={(event) => onDraft({ [id]: event.target.value })} />
          </label>
        ))}
        <div className="journal-actions">
          <span aria-live="polite">{changed ? "Unsaved notes" : ""}</span>
          <button type="submit" className="button button-secondary" disabled={!changed}><Check size={17} /> Save journal</button>
        </div>
      </fieldset>
    </form>
  );
}

export function ResearchGuide({ week, weekSelect, hours, record, draft, onDraft, onSave, readOnly }: {
  week: number;
  weekSelect: ReactNode;
  hours: number;
  record: WeekRecord;
  draft: JournalDraft | undefined;
  onDraft: (patch: JournalDraft) => void;
  onSave: (patch: WeekPatch) => void;
  readOnly: boolean;
}) {
  const [title, task] = researchWeeks[week - 1];
  const note = draft?.research ?? record.research;
  return (
    <div className="research-grid">
      <div className="research-main">
        <section className="panel research-task">
          <div className="section-top"><h2><FlaskConical size={20} /> This week’s research</h2>{weekSelect}</div>
          <div className="research-task-body">
            <span className="budget-label"><Clock3 size={16} /> {hours}h of your weekly time</span>
            <h3>{title}</h3><p>{task}</p>
            <form onSubmit={(event) => { event.preventDefault(); if (note !== record.research) onSave({ research: note }); }}>
              <label className="field">
                <span>Research notes</span>
                <textarea rows={4} maxLength={4000} placeholder="Save a paper link, a question, or your result for this week." value={note}
                  onChange={(event) => onDraft({ research: event.target.value })} disabled={readOnly} />
              </label>
              <div className="journal-actions">
                <span>{note !== record.research ? "Unsaved notes" : ""}</span>
                <button type="submit" className="button button-primary" disabled={readOnly || note === record.research}><Check size={17} /> Save research notes</button>
              </div>
            </form>
          </div>
        </section>

        <section className="panel guide-section">
          <h2><BookOpen size={21} /> Read a paper in three passes</h2>
          <ol className="reading-list">
            {readingPasses.map(({ title: heading, time, text }) => <li key={heading}>
              <div><h3>{heading}</h3><p>{text}</p></div><span>{time}</span>
            </li>)}
          </ol>
          <p className="muted">Start with the first two passes this month. Use the third when a paper is central to your study.</p>
        </section>

        <section className="panel guide-section">
          <h2><FlaskConical size={21} /> From topic to study</h2>
          <details className="disclosure">
            <summary>Find a research question <ChevronDown size={16} className="disclosure-arrow" /></summary>
            <div className="disclosure-body prose-stack">
              <p>Start with explainable ML, Bangla NLP, or RAG evaluation. Use the related work and limitations sections to find an open question. Check newer papers before treating it as a gap.</p>
              <p><strong>Example question</strong> How does retrieval quality change when scanned Bangla documents contain OCR errors?</p>
            </div>
          </details>
          <details className="disclosure">
            <summary>Plan and run a fair comparison <ChevronDown size={16} className="disclosure-arrow" /></summary>
            <div className="disclosure-body prose-stack">
              <p>Choose a feasible dataset, fixed split, baseline, and primary metric. Compare one change at a time. For the Bangla example, compare keyword and dense search using the same queries, then report recall at a fixed cutoff and latency.</p>
              <p>Record the commands, versions, seeds, and examples that failed. Keep a separate set for the final evaluation. Report uncertainty when the data supports it.</p>
            </div>
          </details>
          <details className="disclosure">
            <summary>Draft and revise a paper <ChevronDown size={16} className="disclosure-arrow" /></summary>
            <div className="disclosure-body prose-stack">
              <p>Write the methods as you run the work. Add the results, interpretation, and limitations. Then draft related work, the introduction, and the abstract.</p>
              <p>Ask a peer or supervisor for feedback. Keep the runnable code and a short README with your CSE498R draft.</p>
            </div>
          </details>
        </section>
      </div>

      <aside className="research-resources">
        <section className="panel guide-section">
          <h2><BookOpen size={20} /> Where to start</h2>
          <ul className="resource-list">
            {researchResources.map((resource) => <li key={resource.title}>
              <a href={resource.url} target="_blank" rel="noreferrer">{resource.title}</a>
              <span>{resource.description}</span>
            </li>)}
          </ul>
        </section>
        <section className="panel guide-section">
          <h2><FileText size={20} /> Paper notes template</h2>
          <p className="muted">Save each paper in Zotero and keep one row per paper in a literature spreadsheet.</p>
          <ul className="template-list">{paperTemplate.split("\n").map((line) => <li key={line}>{line}</li>)}</ul>
          <CopyButton text={paperTemplate} name="Copy template" />
        </section>
      </aside>
    </div>
  );
}
