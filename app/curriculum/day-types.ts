export type DayLink = { label: string; url: string };

export type DayOutline = {
  title: string;
  steps: readonly (readonly [minutes: number, task: string])[];
  outcome: string;
  links?: readonly DayLink[];
  checkpoints?: readonly string[];
};
