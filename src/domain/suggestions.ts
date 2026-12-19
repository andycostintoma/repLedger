import type { MuscleGroup } from "./muscles.ts";

export type WorkloadRating = "too-low" | "good" | "too-high";

export interface MuscleFeedbackInput {
  readonly muscle: MuscleGroup;
  readonly soreness: number | null;
  readonly pump: number | null;
  readonly workload: WorkloadRating | null;
}

export const buildMuscleFeedbackSuggestion = (feedback: MuscleFeedbackInput): string => {
  if (feedback.soreness !== null && feedback.soreness >= 4) {
    return `${feedback.muscle}: high soreness. Hold or reduce next-session volume until soreness normalizes.`;
  }

  if (feedback.workload === "too-high") {
    return `${feedback.muscle}: workload felt too high. Repeat or reduce next exposure instead of adding sets/load.`;
  }

  if (feedback.pump !== null && feedback.pump <= 1 && feedback.workload === "too-low") {
    return `${feedback.muscle}: weak pump and low workload. Consider a small next-exposure increase if performance stays in range and pain is low.`;
  }

  if (feedback.workload === "too-low") {
    return `${feedback.muscle}: workload felt low. Consider a small next-exposure progression if reps stay in the target range.`;
  }

  return `${feedback.muscle}: feedback looks acceptable. Repeat the plan next exposure unless performance or pain says otherwise.`;
};

export const buildPainSuggestion = (
  exerciseName: string,
  muscle: MuscleGroup,
  painAfter: number,
): string =>
  `Pain after ${exerciseName} was ${painAfter}/10. Hold or reduce loading next exposure and do not add volume for ${muscle}.`;
