export const researchWeeks = [
  ["Read your first paper", "Read S. Keshav’s guide, then skim Leo Breiman’s Random Forests. Write the question it asks and its main contribution in your own words."],
  ["Start a paper library", "Set up Zotero. Save Random Forests and one paper from Google Scholar or ACL Anthology. Record a method, result, and limitation for each."],
  ["Try three search terms", "Search for explainable ML, Bangla NLP, and RAG evaluation. Save one promising paper in each area and write what interests you."],
  ["Compare two papers", "Add two papers to a literature matrix. Compare their datasets, baselines, metrics, and limitations."],
  ["Pick a tentative area", "Choose one area to focus on for a few weeks. Keep a shortlist of papers and explain why the area fits the data and compute you have."],
  ["Read methods and figures", "Give one key paper a second pass. Identify its dataset, split, baseline, and most important figure."],
  ["Trace a citation", "Follow a baseline back to the original paper. Record what changed between that paper and the study you found it in."],
  ["Prepare a supervisor note", "Draft a short note for a potential CSE498R supervisor. Include your prior project, two papers, and one tentative question."],
  ["Write a gap hypothesis", "Compare related work and limitations. Draft a possible gap, then search for a recent paper that may already address it."],
  ["Reproduce one result", "Choose one small baseline or figure. Save the exact inputs and settings and compare your output with the reported result."],
  ["Narrow the question", "Define the data, systems being compared, and measurable outcome in one question. Remove a variable you cannot control."],
  ["Check data feasibility", "Record the dataset source, license, available labels, and language coverage. Test access before committing to the topic."],
  ["Document a discrepancy", "Write one thing your reproduction matched and one thing it missed. List plausible reasons you can test."],
  ["Draft an experiment protocol", "Choose a baseline, one comparison method, a primary metric, and a held-out set. Write down what stays fixed."],
  ["Build a tiny pilot set", "Label a few queries and expected source IDs. Include an ambiguous case and an unanswerable one."],
  ["Record a pilot run", "Save the exact data and settings for one run. Check outputs manually and note which failures deserve a category."],
  ["Set the analysis plan", "Choose how you’ll summarize differences, which slices you’ll inspect, and how you’ll report uncertainty."],
  ["Track configurations", "Record model versions, dataset versions, seeds, and commands in an experiment log."],
  ["Run a fair comparison", "Keep the same labeled examples and metric for both methods. Compare one change at a time."],
  ["Analyze mistakes", "Separate misses in retrieval, unsupported answers, and expected abstentions. Save two examples with their evidence."],
  ["Check reproducibility", "Rerun one result from a clean directory and keep the setup commands that worked."],
  ["Make a result table", "Show the metric, denominator, and settings. Include latency or uncertainty when it helps answer the question."],
  ["Draft methods and results", "Describe the dataset and procedure in enough detail to rerun the study, then add your clearest result table."],
  ["Write the discussion", "Explain which results answer the question and what limits your conclusions. Use concrete failure examples."],
  ["Review with a reader", "Ask a peer or supervisor for feedback if available. Make a revision list for clarity, methodology, and missing evidence."],
  ["Finish a study draft", "Write the abstract last, check your citations, and package the code, data instructions, and limitations for CSE498R."],
] as const;

export const paperTemplate = `Title, authors, year, and venue
DOI or link
Question and contribution
Dataset, split, and method
Baselines and metrics
Main result and what supports it
Limitations and possible gap
One thing to try or follow up`;

export const readingPasses = [
  {title: "Skim for fit", time: "10–15 min", text: "Read the abstract, headings, and conclusion. Name the question, main contribution, and whether it matters to your work."},
  {title: "Read for evidence", time: "30–60 min", text: "Inspect the dataset, baselines, metrics, figures, and limitations. Write down what you still need to understand."},
  {title: "Reconstruct the method", time: "Key papers only", text: "Check the assumptions and how the split is built. Try to reproduce one result using the documented inputs."},
];

export const researchResources = [
  {title: "How to Read a Paper", description: "S. Keshav’s guide to the three-pass method", url: "https://cs.uwaterloo.ca/~brecht/courses/Perf-Eval-Shared/readings/keshav-paper-reading.pdf"},
  {title: "Random Forests", description: "Leo Breiman’s paper for the first reading exercise", url: "https://doi.org/10.1023/A:1010933404324"},
  {title: "Google Scholar", description: "Search across fields and follow citations", url: "https://scholar.google.com/"},
  {title: "ACL Anthology", description: "Find NLP and multilingual retrieval papers", url: "https://aclanthology.org/"},
  {title: "arXiv", description: "Find recent preprints and check their review status", url: "https://arxiv.org/"},
  {title: "Zotero", description: "Save papers, notes, and citations", url: "https://www.zotero.org/"},
];

export function researchHours(month: number, hours: number) {
  const share = [0.28, 0.30, 0.40, 0.45, 0.50, 0.58][month];
  return Math.round(hours * share);
}
