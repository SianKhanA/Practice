"use client";

import {
  Activity, CalendarDays, Check, ChevronDown, Circle, Clock3, Code2,
  FlaskConical, GitBranch, LayoutDashboard, NotebookPen, Route,
  SlidersHorizontal, Terminal, X,
} from "lucide-react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { ExerciseCard, StatusPill, type ExerciseTab } from "./workout";
import { phases, weekLabel, weeks } from "./curriculum";
import { dayLabel, firstDayOfWeek, planWeek, totalDays, weekForDay } from "./curriculum/daily-plan";
import { DayJournal, DaySession, DayStrip, durationLabel } from "./daily-session";
import { dayKey, hasDayProgress, type DayDraft, type DayPatch, type DayRecords } from "./daily-records";
import { useStudyRecords } from "./progress-sync";
import { researchHours, researchWeeks } from "./curriculum/research";
import {
  exerciseFor, getWeek,
  type JournalDraft, type WeekPatch, type WeekRecord, type WeekRecords,
} from "./records";
import { Journal, ResearchGuide } from "./study-notes";

const views = [
  { id: "desk", title: "Daily planner", icon: LayoutDashboard },
  { id: "exercise", title: "Python exercise", icon: Code2 },
  { id: "roadmap", title: "Roadmap", icon: Route },
  { id: "journal", title: "Journal", icon: NotebookPen },
  { id: "research", title: "Research guide", icon: FlaskConical },
] as const;

type View = typeof views[number]["id"];
function planFor(records: WeekRecords, week: number) {
  const record = getWeek(records, week);
  return planWeek(week, record.exerciseId, record.target);
}

function firstIncompleteDay(records: WeekRecords, days: DayRecords) {
  for (const { number } of weeks) {
    const first = planFor(records, number).find(({ day, activity }) => !days[dayKey(day, activity)]?.complete);
    if (first) return first.day;
  }
  return totalDays;
}

export function StudyDesk({ initialRecords, initialDays, signedIn, loadError }: {
  initialRecords: WeekRecords;
  initialDays: DayRecords;
  signedIn: boolean;
  loadError: boolean;
}) {
  const { records, days, loadPreview, syncState, sync, storeUpdate } = useStudyRecords(initialRecords, initialDays, signedIn, loadError);
  const [day, setDay] = useState(() => firstIncompleteDay(initialRecords, initialDays));
  const [view, setView] = useState<View>("desk");
  const [tab, setTab] = useState<ExerciseTab>("exercise");
  const [drafts, setDrafts] = useState<Partial<Record<number, JournalDraft>>>({});
  const [dayDrafts, setDayDrafts] = useState<Partial<Record<string, DayDraft>>>({});
  const [editing, setEditing] = useState(false);
  const week = weekForDay(day);
  const schedule = useMemo(() => weeks.map(({ number }) => planFor(records, number)), [records]);

  useEffect(() => {
    if (signedIn) return;
    try {
      const local = loadPreview();
      setDay(firstIncompleteDay(local.records, local.days));
    } catch {
      // Some embedded browsers disable local storage.
    }
  }, [signedIn, loadPreview]);

  function updateWeek(number: number, patch: WeekPatch) {
    storeUpdate({ kind: "week", week: number, patch });
  }

  function selectDay(number: number) {
    if (weekForDay(number) !== week) setTab("exercise");
    setDay(number);
  }

  function selectWeek(number: number) {
    const next = schedule[number - 1].find(({ day: date, activity }) => !days[dayKey(date, activity)]?.complete);
    selectDay(next?.day ?? firstDayOfWeek(number));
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

  function openDay(number: number) {
    selectDay(number);
    changeView("desk");
  }

  const slot = weeks[week - 1];
  const record = getWeek(records, week);
  const exercise = exerciseFor(record, week);
  const exerciseMonth = weeks.find(({ exercise: item }) => item.id === exercise.id)?.month ?? slot.month;
  const currentView = views.find(({ id }) => id === view)!;
  const sessions = schedule[week - 1];
  const session = sessions[day - firstDayOfWeek(week)];
  const selectedKey = dayKey(day, session.activity);
  const selectedDayRecord = days[selectedKey];

  function updateDay(patch: DayPatch) {
    storeUpdate({ kind: "day", day, activity: session.activity, patch });
  }

  function changeDayDraft(patch: DayDraft) {
    setDayDrafts((all) => ({ ...all, [selectedKey]: { ...all[selectedKey], ...patch } }));
  }

  function saveDayDraft(patch: DayPatch) {
    updateDay(patch);
    setDayDrafts((all) => ({ ...all, [selectedKey]: undefined }));
  }

  const completedDays = schedule.flat().filter(({ day: number, activity }) => days[dayKey(number, activity)]?.complete);
  const weeklyCount = (number: number) => schedule[number - 1].filter(({ day: date, activity }) => days[dayKey(date, activity)]?.complete).length;
  const loggedMinutes = Object.values(days).reduce((sum, entry) => sum + (entry?.minutes ?? 0), 0);
  const entries = weeks.map(({ number }) => ({ number, record: getWeek(records, number) }))
    .filter(({ record: entry }) => entry.hints || entry.expected || entry.reflection || entry.research ||
      entry.hours || entry.status !== "todo" || entry.assessment !== "none");
  const dailyEntries = Object.entries(days).flatMap(([key, entry]) => {
    if (!entry || !hasDayProgress(entry)) return [];
    const [dayText, activity] = key.split(":");
    const number = Number(dayText);
    if (!Number.isInteger(number) || number < 1 || number > totalDays) return [];
    const parentWeek = weekForDay(number);
    const currentPlan = schedule[parentWeek - 1][number - firstDayOfWeek(parentWeek)];
    const active = currentPlan.activity === activity;
    const session = active ? currentPlan : planWeek(parentWeek, activity, getWeek(records, parentWeek).target)
      .find((item) => item.day === number && item.activity === activity);
    return session ? [{ key, session, entry, active }] : [];
  }).sort((a, b) => b.session.day - a.session.day);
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
          {views.filter(({ id }) => id !== "exercise").map(({ id, title, icon: Icon }) => (
            <button type="button" key={id} onClick={() => changeView(id)} aria-current={view === id ? "page" : undefined}>
              <Icon size={18} strokeWidth={1.85} /><span>{title}</span>
            </button>
          ))}
        </nav>
        <div className="side-phases">
          <h2>Learning path</h2>
          {phases.map((phase, month) => {
            const first = weeks.find(({ month: group, number }) => group === month && weeklyCount(number) < schedule[number - 1].length)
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
              <PageHeading title="Daily planner" description="Work through ML, NLP, LLMs, and RAG one study session at a time." />
              <section className="progress-card daily-progress" aria-label="Plan progress">
                <div className="progress-details">
                  <span className="progress-label"><Activity size={16} /> Plan progress</span>
                  <h2>{completedDays.length} <span>of {totalDays} days complete</span></h2>
                  <progress value={completedDays.length} max={totalDays} aria-label="Days complete" />
                  <p>{loggedMinutes ? `${durationLabel(loggedMinutes)} logged in daily sessions` : "Five practice days and two research days each week."}</p>
                </div>
                <div className="progress-stages" aria-label="Progress by phase">
                  {phases.map((phase, month) => {
                    const group = weeks.filter((item) => item.month === month);
                    const count = group.reduce((sum, { number }) => sum + weeklyCount(number), 0);
                    const total = group.reduce((sum, { number }) => sum + schedule[number - 1].length, 0);
                    return (
                      <div className="stage" key={phase.title} data-current={month === slot.month} title={`${phase.title} · ${count}/${total} days complete`}>
                        <div className="stage-ticks" aria-hidden="true">
                          {group.map(({ number }) => <span key={number} data-done={weeklyCount(number) === schedule[number - 1].length} data-selected={number === week} />)}
                        </div>
                        <span className="stage-label">{phase.short}</span>
                        <span className="sr-only">{count} of {total} days complete</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <DayStrip days={sessions} selected={day} records={days} week={week} target={record.target}
                picker={<WeekSelect week={week} onChange={selectWeek} />} onSelect={selectDay} />
              <div className="desk-grid">
                <DaySession session={session} record={selectedDayRecord} focus={record.focus}
                  onChange={updateDay} onSelect={(number) => {
                    selectDay(number);
                    document.getElementById("selected-session")?.scrollIntoView({ block: "start" });
                  }} onOpenExercise={() => changeView("exercise")} readOnly={loadError} />
                <aside className="week-sidebar day-sidebar" aria-label="Daily study notes and research">
                  <DayJournal session={session} record={selectedDayRecord} draft={dayDrafts[selectedKey]}
                    onDraft={changeDayDraft} onSave={saveDayDraft} readOnly={loadError} />
                  <div className="research-preview">
                    <span className="research-symbol"><FlaskConical size={19} /></span>
                    <div>
                      <div className="research-preview-meta">{weekLabel(week)} research <span>· {researchTime}h</span></div>
                      <h3>{researchWeeks[week - 1][0]}</h3>
                      <button type="button" className="text-button" onClick={() => openDay(sessions.find(({ track }) => track === "research")!.day)}>Open research sessions</button>
                      <button type="button" className="text-button" onClick={() => changeView("research")}>Open research guide</button>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}

          {view === "exercise" && (
            <>
              <PageHeading title="Python exercise" description={`Starter code, hints, and the reference solution for ${weekLabel(week).toLowerCase()}.`} />
              <div className="section-top">
                <button type="button" className="button button-secondary" onClick={() => changeView("desk")}>Back to {dayLabel(day).toLowerCase()}</button>
                <WeekSelect week={week} onChange={selectWeek} />
              </div>
              <div className="desk-grid">
                <section aria-labelledby="weekly-exercise">
                  <div className="section-top">
                    <h2 id="weekly-exercise">Exercise steps</h2>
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
              <PageHeading title="Roadmap" description={`${totalDays} sessions across six months. Choose a week to open its next unfinished day.`} />
              <div className="roadmap-grid">
                {phases.map((phase, month) => {
                  const group = weeks.filter((item) => item.month === month);
                  const finished = group.filter(({ number }) => weeklyCount(number) === schedule[number - 1].length).length;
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
                          const completed = weeklyCount(number);
                          return (
                            <li key={number}>
                              <button type="button" className="roadmap-week" onClick={() => openWeek(number)}>
                                <span>{weekLabel(number)}</span><strong>{exerciseFor(details, number).title}</strong>
                                {completed === schedule[number - 1].length ? <Check size={17} className="done-icon" aria-label="All days complete" /> :
                                  completed ? <Activity size={17} className="working-icon" aria-label="Daily sessions in progress" /> :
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
              <div className="section-top"><h2>Daily entries</h2></div>
              <div className="journal-entries daily-entries">
                {dailyEntries.map(({ key, session: item, entry, active }) => (
                  <article className="panel entry" key={key}>
                    <div className="entry-heading">
                      <div>
                        <div className="entry-kicker">{dayLabel(item.day)} · {entry.minutes ?? 0} min logged{!active && " · Earlier exercise"}</div>
                        <h3>{item.title}</h3>
                      </div>
                      <StatusPill status={entry.complete ? "complete" : "working"} />
                    </div>
                    {entry.notes && <dl><div><dt>Session notes</dt><dd>{entry.notes}</dd></div></dl>}
                    {active && <button type="button" className="text-button" onClick={() => openDay(item.day)}>Open {dayLabel(item.day).toLowerCase()}</button>}
                  </article>
                ))}
                {dailyEntries.length === 0 && <div className="panel empty-state">
                  <NotebookPen size={25} /><h3>No daily entries yet</h3><p>Log time, save a note, or complete a step in the daily planner.</p>
                  <button type="button" className="button button-primary" onClick={() => openDay(day)}>Open {dayLabel(day).toLowerCase()}</button>
                </div>}
              </div>
              <div className="section-top">
                <h2>Exercise and research entries</h2>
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
                      <button type="button" className="text-button" onClick={() => { selectWeek(number); changeView("exercise"); }}>Open {weekLabel(number).toLowerCase()} exercise</button>
                    </article>
                  );
                })}
                {entries.length === 0 && <div className="panel entry"><p className="muted">Exercise and research notes appear here when you save them.</p></div>}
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
            if (patch.exerciseId) selectDay(firstDayOfWeek(number));
            else if (number !== week) selectWeek(number);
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
        <div><h2 id="plan-title">Edit weekly plan</h2><p>Choose an exercise and redistribute the time across seven sessions.</p></div>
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
      {changed && <p className="field-detail">This choice creates five practice sessions for this week and starts a fresh exercise checklist. Earlier daily notes stay in the journal.</p>}
      <div className="dialog-actions">
        <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="button button-primary"><Check size={17} /> Save plan</button>
      </div>
    </form>
  );
}
