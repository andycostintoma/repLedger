import { Schema } from "effect";

export const TRAINING_METHODS = ["regular", "myo-match"] as const;

export const TrainingMethod = Schema.Literals(TRAINING_METHODS);
export type TrainingMethod = typeof TrainingMethod.Type;

const MYO_MATCH_SET_EQUIVALENTS: Readonly<Record<number, number>> = {
  1: 1,
  2: 2.5,
  3: 4.5,
  4: 7,
  5: 10,
};

export const loggedSetEquivalents = (method: TrainingMethod, loggedSetCount: number): number => {
  if (loggedSetCount <= 0) {
    return 0;
  }
  if (method === "regular") {
    return loggedSetCount;
  }
  const clamped = Math.min(loggedSetCount, 5);
  return MYO_MATCH_SET_EQUIVALENTS[clamped] ?? 0;
};
