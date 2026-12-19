import { Schema } from "effect";

export const MuscleGroup = Schema.String;
export type MuscleGroup = string;

export const COARSE_COEFFICIENTS = [0, 0.5, 0.75, 1] as const;
export type CoarseCoefficient = (typeof COARSE_COEFFICIENTS)[number];

export const formatMuscleLabel = (muscle: string): string =>
  muscle
    .split("_")
    .filter(Boolean)
    .map((part, index) => (index === 0 ? part.charAt(0).toUpperCase() + part.slice(1) : part))
    .join(" ");
