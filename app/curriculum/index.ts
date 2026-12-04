import { foundations } from "./foundations";
import { language } from "./language";
import { projects } from "./projects";

export const exercises = [...foundations, ...language, ...projects];

export const phases = [
  { title: "ML refresher", short: "Refresh", description: "Reopen your existing projects and rerun a small experiment.", length: 4, color: "mint" },
  { title: "Applied data science", short: "Applied ML", description: "Clean data, compare models, and package a scoring tool.", length: 4, color: "blue" },
  { title: "NLP & deep learning", short: "NLP", description: "Work from a text baseline to vectors, tokenizers, and evaluation.", length: 5, color: "violet" },
  { title: "LLMs & RAG", short: "LLMs", description: "Build prompts, chunk documents, and evaluate cited answers.", length: 4, color: "amber" },
  { title: "AI evaluation", short: "Evaluation", description: "Improve retrieval and measure repeatable results.", length: 5, color: "rose" },
  { title: "Capstone", short: "Capstone", description: "Ship one small project with evidence, tests, and a demo.", length: 4, color: "cyan" },
] as const;

export const weeks = phases.flatMap((phase, month) => {
  const offset = phases.slice(0, month).reduce((sum, earlier) => sum + earlier.length, 0);
  return Array.from({ length: phase.length }, (_, index) => ({
    number: offset + index + 1,
    month,
    exercise: exercises[offset + index],
  }));
});

export const weekLabel = (week: number) => `Week ${String(week).padStart(2, "0")}`;
