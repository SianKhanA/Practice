"use client";

import {
  Activity, CalendarDays, Check, ChevronDown, Circle, Clock3, Code2,
  FlaskConical, GitBranch, LayoutDashboard, NotebookPen, Route,
  SlidersHorizontal, Terminal, X,
} from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ExerciseCard, StatusPill, type ExerciseTab } from "./workout";
import { phases, weekLabel, weeks } from "./curriculum";
import { researchHours, researchWeeks } from "./curriculum/research";
import {
  exerciseFor, getWeek,
  type JournalDraft, type WeekPatch, type WeekRecord, type WeekRecords,
} from "./records";
import { Journal, ResearchGuide } from "./study-notes";

const views = [
  { id: "desk", title: "Study desk", icon: LayoutDashboard },
  { id: "roadmap", title: "Roadmap", icon: Route },
  { id: "journal", title: "Journal", icon: NotebookPen },
  { id: "research", title: "Research guide", icon: FlaskConical },
] as const;

type View = typeof views[number]["id"];
type SyncState = "saved" | "saving" | "failed";
const localPreviewKey = "practice-lab-preview-v1";

function firstIncompleteWeek(records: WeekRecords) {
  return weeks.find(({ number }) => getWeek(records, number).status !== "complete")?.number ?? weeks.length;
}

export function StudyDesk({ initialRecords, signedIn, loadError }: {
  initialRecords: WeekRecords;
  signedIn: boolean;
  loadError: boolean;
}) {
  const [records, setRecords] = useState(initialRecords);
  const currentRecords = useRef(initialRecords);
  const [week, setWeek] = useState(() => firstIncompleteWeek(initialRecords));
  const [view, setView] = useState<View>("desk");
  const [tab, setTab] = useState<ExerciseTab>("exercise");
  const [drafts, setDrafts] = useState<Partial<Record<number, JournalDraft>>>({});
  const [syncState, setSyncState] = useState<SyncState>("saved");
  const [editing, setEditing] = useState(false);
  const pending = useRef(new Map<number, WeekPatch>());
  const saving = useRef(false);

  useEffect(() => {
    if (signedIn) return;
    try {
      const saved = window.localStorage.getItem(localPreviewKey);
      if (saved) {
        currentRecords.current = JSON.parse(saved);
        setRecords(currentRecords.current);
        setWeek(firstIncompleteWeek(currentRecords.current));
      }
    } catch {
      // Some browsers disable local storage in embedded previews.
    }
  }, [signedIn]);

  async function sync() {
    if (saving.current || !pending.current.size) return;
    saving.current = true;
    setSyncState("saving");
    try {
      for (const [number, patch] of pending.current) {
        pending.current.delete(number);
        try {
          const response = await fetch("/api/weeks", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ week: number, patch }),
            keepalive: true,
          });
          if (!response.ok) throw new Error("Save failed");
        } catch (error) {
          pending.current.set(number, { ...patch, ...pending.current.get(number) });
          throw error;
        }
      }
      setSyncState("saved");
    } catch {
      setSyncState("failed");
    } finally {
      saving.current = false;
    }
  }

  function updateWeek(number: number, patch: WeekPatch) {
    if (loadError) return;
    const previous = currentRecords.current;
    const next = { ...previous, [number]: { ...previous[number], ...patch } };
    currentRecords.current = next;
    setRecords(next);
    if (signedIn) {
      pending.current.set(number, { ...pending.current.get(number), ...patch });
      void sync();
    } else {
      try {
        window.localStorage.setItem(localPreviewKey, JSON.stringify(next));
        setSyncState("saved");
      } catch {
        setSyncState("failed");
      }
    }
  }

  function selectWeek(number: number) {
    setWeek(number);
    setTab("exercise");
  }

  function changeView(next: View) {
    setView(next);
    window.scrollTo({ top: 0 });
  }

  function openWeek(number: number) {
    selectWeek(number);
    changeView("desk");
  }

  function changeDraft(patch: JournalDraft) {
    setDrafts((all) => ({ ...all, [week]: { ...all[week], ...patch } }));
  }

  function saveDraft(patch: WeekPatch) {
    updateWeek(week, patch);
    setDrafts((all) => {
      const remaining = { ...all[week] };
      for (const field of Object.keys(patch) as (keyof JournalDraft)[]) delete remaining[field];
      return { ...all, [week]: remaining };
    });
  }

  const slot = weeks[week - 1];
  const record = getWeek(records, week);
  const exercise = exerciseFor(record, week);
  const exerciseMonth = weeks.find(({ exercise: item }) => item.id === exercise.id)?.month ?? slot.month;
  const currentView = views.find(({ id }) => id === view)!;
  const done = weeks.filter(({ number }) => getWeek(records, number).status === "complete").length;
  const logged = weeks.reduce((sum, { number }) => sum + getWeek(records, number).hours, 0);
  const entries = weeks.map(({ number }) => ({ number, record: getWeek(records, number) }))
    .filter(({ record: entry }) => entry.hints || entry.expected || entry.reflection || entry.research ||
      entry.hours || entry.status !== "todo" || entry.assessment !== "none");
  const researchTime = researchHours(slot.month, record.target);
  const syncText = syncState === "saving" ? "Saving changes" : signedIn ? "Saved to account" : "Saved in this browser";

  return (
    <div className="shell">
      <a className="skip-link" href="#content">Skip to content</a>
      <aside className="sidebar">
        <button type="button" className="brand" onClick={() => changeView("desk")}>
          <span className="brand-icon"><Terminal size={22} strokeWidth={2.4} /></span>
          <span><strong>Practice Lab</strong><small>ML &amp; data science</small></span>
        </button>
        <nav className="side-nav" aria-label="Workspace">
          {views.map(({ id, title, icon: Icon }) => (
            <button type="button" key={id} onClick={() => changeView(id)} aria-current={view === id ? "page" : undefined}>
              <Icon size={18} strokeWidth={1.85} /><span>{title}</span>
            </button>
          ))}
        </nav>
        <div className="side-phases">
          <h2>Learning path</h2>
          {phases.map((phase, month) => {
            const first = weeks.find(({ month: group, number }) => group === month && getWeek(records, number).status !== "complete")
              ?? weeks.find(({ month: group }) => group === month)!;
            return (
              <button type="button" key={phase.title} className="phase-link" data-active={slot.month === month && view === "desk"} onClick={() => openWeek(first.number)}>
                <span className="phase-dot" data-tone={phase.color} /><span>{phase.title}</span>
              </button>
            );
          })}
        </div>
        <div className="side-bottom">
          <div className="time-card">
            <Clock3 size={17} />
            <div><strong>5–10 hours / week</strong><span>Practice and research</span></div>
          </div>
          <a className="repo-link" href="https://github.com/SianKhanA/Practice" target="_blank" rel="noreferrer"><GitBranch size={16} /> Practice on GitHub</a>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title"><currentView.icon size={18} /> <span>{currentView.title}</span></div>
          <div className="top-actions">
            {!loadError && (
              <span className="sync-status" aria-live="polite">
                {syncState === "failed" ? (
                  signedIn
                    ? <button type="button" className="text-button sync-retry" onClick={() => void sync()}>Save failed · Retry</button>
                    : "Changes saved for this visit"
                ) : <><span className="sync-dot" data-saving={syncState === "saving"} />{syncText}</>}
              </span>
            )}
            <button type="button" className="button button-secondary" onClick={() => setEditing(true)} disabled={loadError}>
              <SlidersHorizontal size={16} /> <span>Edit plan</span>
            </button>
          </div>
        </header>

        <main id="content" className="content">
          {loadError && <div className="notice" role="alert">Your progress couldn’t load. <a href="/">Reload the workspace</a> to restore editing.</div>}

          {view === "desk" && (
            <>
              <PageHeading title="Your study desk" description="A six-month path from familiar ML projects to NLP, LLMs, and RAG." />
              <section className="progress-card" aria-label="Plan progress">
                <div className="progress-details">
                  <span className="progress-label"><Activity size={16} /> Plan progress</span>
                  <h2>{done} <span>of {weeks.length} weeks complete</span></h2>
                  <progress value={done} max={weeks.length} aria-label="Weeks complete" />
                  <p>{logged ? `${Number(logged.toFixed(2))} hours logged` : "Log your first session in the journal."}</p>
                </div>
                <div className="progress-stages" aria-label="Progress by phase">
                  {phases.map((phase, month) => {
                    const group = weeks.filter((item) => item.month === month);
                    const count = group.filter(({ number }) => getWeek(records, number).status === "complete").length;
                    return (
                      <div className="stage" key={phase.title} data-current={month === slot.month} title={`${phase.title} · ${count}/${group.length} complete`}>
                        <div className="stage-ticks" aria-hidden="true">
                          {group.map(({ number }) => <span key={number} data-done={getWeek(records, number).status === "complete"} data-selected={number === week} />)}
                        </div>
                        <span className="stage-label">{phase.short}</span>
                        <span className="sr-only">{count} of {group.length} complete</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <div className="desk-grid">
                <section aria-labelledby="weekly-exercise">
                  <div className="section-top">
                    <h2 id="weekly-exercise">Weekly exercise</h2>
                    <WeekSelect week={week} onChange={selectWeek} />
                  </div>
                  <ExerciseCard
                    key={`${week}:${exercise.id}`}
                    exercise={exercise}
                    phase={phases[exerciseMonth]}
                    record={record}
                    hours={record.target - researchTime}
                    tab={tab}
                    setTab={setTab}
                    onChoose={() => setEditing(true)}
                    onChange={(patch) => updateWeek(week, patch)}
                    readOnly={loadError}
                  />
                </section>

                <aside className="week-sidebar" aria-labelledby="week-notes">
                  <div className="section-top"><h2 id="week-notes">Research &amp; notes</h2></div>
                  <div className="research-preview">
                    <span className="research-symbol"><FlaskConical size={19} /></span>
                    <div>
                      <div className="research-preview-meta">Research track <span>· {researchTime}h</span></div>
                      <h3>{researchWeeks[week - 1][0]}</h3>
                      <button type="button" className="text-button" onClick={() => changeView("research")}>Open research guide</button>
                    </div>
                  </div>
                  <Journal
                    week={week}
                    record={record}
                    draft={drafts[week]}
                    onDraft={changeDraft}
                    onSave={saveDraft}
                    onStatus={(status) => updateWeek(week, { status })}
                    readOnly={loadError}
                  />
                </aside>
              </div>
            </>
          )}

          {view === "roadmap" && (
            <>
              <PageHeading title="Roadmap" description={`Six months, ${weeks.length} weeks, and one exercise at a time. Choose a week to see its exercise or change your plan.`} />
              <div className="roadmap-grid">
                {phases.map((phase, month) => {
                  const group = weeks.filter((item) => item.month === month);
                  const finished = group.filter(({ number }) => getWeek(records, number).status === "complete").length;
                  return (
                    <section key={phase.title} className="panel roadmap-card" data-tone={phase.color}>
                      <div className="roadmap-info">
                        <div className="roadmap-month">Month {month + 1} <span>{finished}/{group.length} complete</span></div>
                        <h2>{phase.title}</h2>
                        <p>{phase.description}</p>
                      </div>
                      <ul>
                        {group.map(({ number }) => {
                          const details = getWeek(records, number);
                          return (
                            <li key={number}>
                              <button type="button" className="roadmap-week" onClick={() => openWeek(number)}>
                                <span>{weekLabel(number)}</span><strong>{exerciseFor(details, number).title}</strong>
                                {details.status === "complete" ? <Check size={17} className="done-icon" aria-label="Complete" /> :
                                  details.status === "working" ? <Activity size={17} className="working-icon" aria-label="In progress" /> :
                                  <Circle size={12} className="todo-icon" aria-label="To do" />}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </>
          )}

          {view === "journal" && (
            <>
              <PageHeading title="Journal" description="Revisit what you expected, what helped, and what you learned." />
              <div className="section-top">
                <h2>Weekly entries</h2>
                <WeekSelect week={week} onChange={(number) => openWeek(number)} />
              </div>
              <div className="journal-entries">
                {entries.map(({ number, record: entry }) => {
                  return (
                    <article className="panel entry" key={number}>
                      <div className="entry-heading">
                        <div><div className="entry-kicker">{weekLabel(number)} · {entry.hours}h logged</div><h3>{exerciseFor(entry, number).title}</h3></div>
                        <StatusPill status={entry.status} />
                      </div>
                      <dl>
                        {([["Hints", entry.hints], ["Expected result", entry.expected], ["Reflection", entry.reflection], ["Research notes", entry.research]] as const)
                          .filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                        {entry.assessment !== "none" && <div><dt>Self-assessment</dt><dd>{entry.assessment === "understood" ? "I understand it" : "Needs review"}</dd></div>}
                      </dl>
                      <button type="button" className="text-button" onClick={() => openWeek(number)}>Open {weekLabel(number).toLowerCase()}</button>
                    </article>
                  );
                })}
                {entries.length === 0 && <div className="panel empty-state">
                  <NotebookPen size={25} /><h3>No entries yet</h3><p>Save your first observation or log time from the study desk.</p>
                  <button type="button" className="button button-primary" onClick={() => openWeek(week)}>Open {weekLabel(week).toLowerCase()}</button>
                </div>}
              </div>
            </>
          )}

          {view === "research" && (
            <>
              <PageHeading title="Research guide" description="Go from reading your first paper to drafting a small, reproducible CSE498R study." />
              <ResearchGuide
                week={week}
                weekSelect={<WeekSelect week={week} onChange={selectWeek} />}
                hours={researchTime}
                record={record}
                draft={drafts[week]}
                onDraft={changeDraft}
                onSave={saveDraft}
                readOnly={loadError}
              />
            </>
          )}
        </main>
      </div>

      {editing &&
        <PlanDialog
          initialWeek={week}
          records={records}
          onClose={() => setEditing(false)}
          onSave={(number, patch) => {
            updateWeek(number, patch);
            selectWeek(number);
            setEditing(false);
          }}
        />
      }
    </div>
  );
}

function PageHeading({ title, description }: { title: string; description: string }) {
  return <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>;
}

export function WeekSelect({ week, onChange }: { week: number; onChange: (number: number) => void }) {
  return (
    <span className="select-control week-select">
      <CalendarDays size={16} className="select-leading" />
      <select aria-label="Choose week" value={week} onChange={(event) => onChange(Number(event.target.value))}>
        {phases.map((phase, month) => <optgroup key={phase.title} label={phase.title}>
          {weeks.filter((slot) => slot.month === month).map(({ number }) => <option key={number} value={number}>{weekLabel(number)}</option>)}
        </optgroup>)}
      </select>
      <ChevronDown size={15} className="select-arrow" />
    </span>
  );
}

function PlanDialog({ initialWeek, records, onClose, onSave }: {
  initialWeek: number;
  records: WeekRecords;
  onClose: () => void;
  onSave: (week: number, patch: WeekPatch) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [week, setWeek] = useState(initialWeek);

  useEffect(() => { dialog.current?.showModal(); }, []);

  return (
    <dialog ref={dialog} className="plan-dialog" aria-labelledby="plan-title" onClose={onClose}>
      <div className="dialog-header">
        <div><h2 id="plan-title">Edit weekly plan</h2><p>Choose an exercise and budget time for both tracks.</p></div>
        <button className="icon-button" type="button" aria-label="Close plan editor" onClick={() => dialog.current?.close()}><X size={20} /></button>
      </div>
      <div className="dialog-week"><span>Week to edit</span><WeekSelect week={week} onChange={setWeek} /></div>
      <PlanFields key={week} week={week} record={getWeek(records, week)} onSave={onSave} onClose={() => dialog.current?.close()} />
    </dialog>
  );
}

function PlanFields({ week, record, onSave, onClose }: {
  week: number;
  record: WeekRecord;
  onSave: (week: number, patch: WeekPatch) => void;
  onClose: () => void;
}) {
  const [exerciseId, setExerciseId] = useState(record.exerciseId);
  const [target, setTarget] = useState(record.target);
  const [focus, setFocus] = useState(record.focus);
  const recommended = weeks[week - 1];
  const changed = exerciseId !== record.exerciseId;
  const research = researchHours(recommended.month, target);
  const chosen = exerciseFor({ ...record, exerciseId }, week);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const patch: WeekPatch = {};
    if (changed) Object.assign(patch, { exerciseId, checks: [false, false, false], status: "todo", assessment: "none" });
    if (target !== record.target) patch.target = target;
    if (focus.trim() !== record.focus) patch.focus = focus.trim();
    if (Object.keys(patch).length) onSave(week, patch);
    else onClose();
  }

  return (
    <form className="plan-form" onSubmit={submit}>
      <label className="field">
        <span>Python exercise</span>
        <span className="select-control">
          <Code2 size={16} className="select-leading" />
          <select value={exerciseId} onChange={(event) => setExerciseId(event.target.value)}>
            <option value={recommended.exercise.id}>{recommended.exercise.title} (recommended)</option>
            {phases.map((phase, month) => <optgroup key={phase.title} label={phase.title}>
              {weeks.filter((slot) => slot.month === month && slot.number !== week).map(({ exercise }) => <option key={exercise.id} value={exercise.id}>{exercise.title}</option>)}
            </optgroup>)}
          </select>
          <ChevronDown size={15} className="select-arrow" />
        </span>
      </label>
      <p className="field-detail">{chosen.summary}</p>
      <label className="field">
        <span>Total weekly time</span>
        <span className="select-control">
          <Clock3 size={16} className="select-leading" />
          <select value={target} onChange={(event) => setTarget(Number(event.target.value))}>
            {[5, 6, 7, 8, 9, 10].map((hours) => <option key={hours} value={hours}>{hours} hours</option>)}
          </select>
          <ChevronDown size={15} className="select-arrow" />
        </span>
      </label>
      <p className="field-detail">{target - research}h practice · {research}h research</p>
      <label className="field">
        <span>Personal focus <small>Optional</small></span>
        <input type="text" value={focus} maxLength={240} placeholder="A skill, topic, or dataset to try" onChange={(event) => setFocus(event.target.value)} />
      </label>
      {changed && (record.status !== "todo" || record.checks.some(Boolean) || record.assessment !== "none") &&
        <p className="field-detail">Changing the exercise resets this week’s checklist, status, and self-assessment.</p>}
      <div className="dialog-actions">
        <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="button button-primary"><Check size={17} /> Save plan</button>
      </div>
    </form>
  );
}
