type ResearchSession = readonly [title: string, prepare: string, work: string, outcome: string];
type ResearchWeek = readonly [ResearchSession, ResearchSession];

// One pair for each week after the two-week refresher.
export const researchDays: readonly ResearchWeek[] = [
  [
    ["Build a shortlist across three areas", "Open your Day 14 question drafts.", "Search explainable ML, Bangla NLP, and RAG evaluation. For each area, skim one title, abstract, and conclusion to see what it measures.", "Three papers with links and a reason each is relevant."],
    ["Narrow your reading queue", "Review the three papers and your own interests.", "Rank papers by useful evidence and feasible follow-up. Choose one to read in depth and write a question about its evaluation.", "A three-paper queue and one specific question to investigate."],
  ],
  [
    ["Start a literature matrix", "Choose two papers that answer a related question.", "Build a table with the dataset, method, baseline, metric, finding, and limitation. Fill it from the methods and results sections.", "Two fully comparable literature rows with page or section references."],
    ["Compare the papers’ evidence", "Look for a difference in data or measurement.", "Write where the results agree, where the settings differ, and one comparison you cannot make from the reported evidence.", "A short synthesis and one question that is still open."],
  ],
  [
    ["Pick a tentative research direction", "Review your papers and recent Python exercises.", "Write a brief case for one area based on your interest, available data, compute, and how quickly you could test a baseline.", "A tentative area and a realistic first experiment."],
    ["Check the practical constraints", "List the licenses, labels, and compute your experiment would require.", "Try opening a dataset or artifact and identify one fallback with accessible data. Record whether the original question still fits.", "A feasibility note with links and any required changes to scope."],
  ],
  [
    ["Read one paper’s methods closely", "Retrieve the paper you chose for a second pass.", "Locate its population, dataset split, baseline model, metric, seed or repeat policy, and preprocessing. Mark any missing details.", "A concise method summary with citations to the relevant sections."],
    ["Recreate a figure in words", "Pick one results figure or table from that paper.", "Define every axis, metric, and comparison. Explain the takeaway and any claim the figure alone cannot support.", "An annotated figure note you could explain to a peer."],
  ],
  [
    ["Trace one baseline to its source", "Choose a method used in a recent paper you found.", "Follow its citation to the original paper or artifact. Identify how the recent work reuses the method and where it differs.", "A citation chain with one concrete methodological change."],
    ["Check whether results are comparable", "Put the old and new method descriptions side by side.", "Compare data, splits, preprocessing, and metrics. Write the minimum controlled comparison needed to link the two results.", "A comparison note separating evidence from differences in setup."],
  ],
  [
    ["Read a possible supervisor’s work", "Identify a potential research supervisor in your area.", "Skim two relevant publications or abstracts. Note one connection to your past project and evidence of how their group evaluates work.", "A short list of shared topics with links to two papers."],
    ["Draft a CSE498R supervisor note", "Review your candidate question and scoped project idea.", "Draft a short message introducing your relevant project, referencing the papers, and asking for feedback on one focused question.", "A draft to review or send yourself when you are ready."],
  ],
  [
    ["State a tentative research gap", "Read limitations and related work in two papers.", "Write a claim about a setting or comparison their studies leave open. Record which section supports that reading.", "A gap hypothesis with evidence, ready to challenge with newer work."],
    ["Search for a paper that closes the gap", "List synonyms and alternate names for your proposed gap.", "Search recent papers and follow citation links. Update the claim based on the closest result you found.", "A revised question and a record of which search results could change it."],
  ],
  [
    ["Define a reproducible target", "Choose one published score, figure, or baseline small enough to run.", "Find the inputs, split, dependencies, and reported settings. Write the run command and the expected range or shape of the result.", "A reproduction plan small enough for one controlled run."],
    ["Run and record a small reproduction", "Check that the saved inputs and settings match your plan.", "Run the experiment, capture output and settings, then compare with the reported target. Record one discrepancy even if the values are close.", "A reproduction log with what matched, what differed, and how to rerun it."],
  ],
  [
    ["Turn the gap into one measurable question", "Re-read the gap and your reproduction notes.", "Write a question naming the data, baseline, comparison, and metric. Remove a variable you cannot control.", "A focused question with a measurable outcome and clear units."],
    ["Challenge the scope of the question", "List the smallest amount of data needed for a useful pilot.", "Design two examples or cases where the methods may disagree. Explain what result would weaken your hypothesis.", "A narrow question and explicit examples that could falsify your expectation."],
  ],
  [
    ["Audit dataset access and licensing", "Find the dataset’s official card or documentation.", "Check terms, intended use, download access, language coverage, and label definitions. Open a few representative records.", "A short dataset card with license, access, coverage, and labels documented."],
    ["Test whether labels fit your metric", "Review three examples and their annotations.", "Map each annotation to your planned score. Identify ambiguous cases and a rule for handling them consistently.", "A label-to-metric note and one constraint on what the dataset can answer."],
  ],
  [
    ["Explain a reproduction discrepancy", "Choose one reported result that differs from yours.", "List three plausible causes and order them by ease of testing. Check the strongest candidate against your saved configuration.", "A discrepancy note grounded in a specific setting or input."],
    ["Run one discrepancy check", "Decide which variable you can change alone.", "Run with one changed setting and keep everything else fixed. Compare outcomes and update your explanation.", "Two paired runs and a record of what they do and do not explain."],
  ],
  [
    ["Draft the experiment protocol", "Restate your question and the testable hypothesis.", "Specify the baseline, one competing method, fixed test set, primary metric, and details that must stay fixed.", "A one-page protocol another person could review before you run the experiment."],
    ["Plan missing cases and failure criteria", "Review the proposed test set and evaluation rules.", "Add an ambiguous and an unanswerable case. Define when each will be flagged and when it belongs outside the metric denominator.", "A revised protocol with unambiguous scoring rules and stopping conditions."],
  ],
  [
    ["Label a tiny retrieval pilot", "Choose a small corpus and assign stable document IDs.", "Write several queries with expected source IDs and a reason for each. Include one ambiguous and one unanswerable query.", "A small labeled pilot dataset with documented rationale."],
    ["Audit and revise the pilot labels", "Hide your labels and review the questions as a new reader.", "Check whether another passage could reasonably count as relevant. Revise the annotations or admit multiple source IDs and record why.", "A reviewed pilot set with clearer relevance and abstention rules."],
  ],
  [
    ["Run the pilot once", "Freeze the pilot data, code version, and settings.", "Run your baseline and save retrieved passages, answers, citations, and gold labels. Keep the raw outputs alongside the aggregate score.", "A recorded pilot run with exact inputs and reproducible settings."],
    ["Sort the pilot errors", "Read individual results before inspecting the overall score.", "Label retrieval misses, unsupported answers, and appropriate abstentions separately. Decide which failure mode is worth measuring next.", "A first error taxonomy backed by at least two concrete examples."],
  ],
  [
    ["Define the analysis before the comparison", "Review your protocol and outcome of interest.", "Pick the primary metric, what counts as a pair, and which language or difficulty slices you will inspect.", "An analysis plan with one primary metric and a fixed set of comparisons."],
    ["Decide how to describe uncertainty", "Check how many paired cases each slice contains.", "Choose descriptive intervals or explicit counts you can support. Write how you will report inconclusive findings without overclaiming.", "A reporting plan with denominators and a rule for interpreting small samples."],
  ],
  [
    ["Create an experiment log", "Collect the exact run commands from your pilot.", "Record dataset and model versions, preprocessing choices, seed, query set, and expected outputs in a compact log.", "A standard log entry that identifies the inputs to a run."],
    ["Verify a saved configuration", "Open your log before starting a fresh run.", "Use the documented command to reproduce one result. Compare output and revise any missing environment or dependency detail.", "A configuration confirmed by an independent rerun."],
  ],
  [
    ["Run one fair baseline comparison", "Freeze the labeled queries, cutoff, and chosen metric.", "Compare the baseline and one alternative on the same cases. Store per-query scores and the parameter you changed.", "Paired results from a one-variable experiment."],
    ["Interpret the paired results", "Find one win, one tie, and one loss if present.", "Compare the examples and record where the alternative helps or fails. State what a follow-up run should change.", "A short analysis that connects the aggregate difference to specific cases."],
  ],
  [
    ["Classify failure modes", "Select a sample of misses and successes from both methods.", "Review the retrieved passages, answer text, and citation support. Assign a category to each example with a reason.", "An evidence-backed error table with clear first-failure categories."],
    ["Choose a targeted follow-up", "Look for one frequent failure that is within scope.", "Save two representative examples and design one change and test that would show whether the failure is reduced.", "A focused follow-up experiment tied to observed failures."],
  ],
  [
    ["Rerun from a clean environment", "List the requirements a new reader starts with.", "Follow only the setup instructions and your saved run command. Record any hidden dependencies or environment assumptions.", "A clean-run log and specific setup corrections."],
    ["Create a reproducibility checklist", "Compare the fresh result with the stored one.", "Check the versions, seed, input access, and output path. Document which variation is expected and which would indicate a regression.", "A short checklist someone else can use to check your result."],
  ],
  [
    ["Build the primary results table", "Choose the baseline, comparison, metric, and dataset shown.", "Fill a table with the settings, denominators, outcomes, and relevant timings or intervals. Link to the corresponding runs.", "A results table where every number is tied to a recorded experiment."],
    ["Explain the result and its limits", "Read the table without the rest of your notebook.", "Write what changed between methods and one data or measurement limitation. Check that the table labels still make sense on their own.", "A self-contained caption and an accurate takeaway for the study draft."],
  ],
  [
    ["Write methods from the run log", "Gather your protocol, data card, and reproduction notes.", "Write how cases were selected, where the split occurred, what each method did, and how you scored outcomes.", "A reproducible methods section with inputs and setup documented."],
    ["Write results from the evidence", "Choose the clearest table and one failure example.", "Draft a results section that reports the comparison before explaining why it may have occurred. Make counts and conditions explicit.", "A short results section with a readable table and linked run details."],
  ],
  [
    ["Draft the discussion", "Reopen the question and find the result most relevant to it.", "Write how the outcome answers the question. Use one example where a method worked and one where it failed.", "A discussion grounded in observed evidence."],
    ["Write limitations and next steps", "Check sample size, data coverage, labels, and measurement choices.", "Name two limits on generalizing your results and propose one improvement with a clear success measure.", "A limitations paragraph and one feasible next experiment."],
  ],
  [
    ["Review the draft like a new reader", "Pick a section with a substantial conclusion.", "Trace each claim to a table, citation, or saved result. If a peer or supervisor is available, ask them which step is hardest to reproduce.", "Feedback or a self-review list prioritized by clarity, methods, and evidence."],
    ["Apply one round of revisions", "Pick the highest-impact issue from your review.", "Revise the relevant text or rerun its test. Record what changed and what still needs evidence.", "A revised section and a concise revision note."],
  ],
  [
    ["Write the abstract and verify citations", "Review your question, methods, strongest result, and limits.", "Draft an abstract after the results are stable. Check every referenced paper and dataset link against the bibliography.", "A short evidence-based abstract and checked references."],
    ["Package your CSE498R study draft", "Gather the draft, setup instructions, run logs, and evaluation artifacts.", "Rehearse a short explanation of your question, one finding, and one limitation. Confirm that your code and data notes match the written methods.", "A study draft and a reproducible handoff ready for review."],
  ],
];
