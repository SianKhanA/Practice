export type Exercise = {
  id: string;
  title: string;
  summary: string;
  setup: string;
  tasks: [string, string, string];
  hints: [string, string];
  expected: string;
  starter: string;
  solution: string;
  source?: { label: string; url: string };
};
