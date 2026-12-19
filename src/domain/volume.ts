import type { MuscleGroup } from "./muscles.ts";
import { loggedSetEquivalents, type TrainingMethod } from "./sets.ts";

export interface VolumeExercise {
  readonly templateExerciseId: string;
  readonly method: TrainingMethod;
  readonly coefficients: Partial<Record<MuscleGroup, number>>;
}

export interface LoggedSetRef {
  readonly templateExerciseId: string;
}

export interface MuscleVolumeFact {
  readonly muscle: MuscleGroup;
  readonly sessionDirectSets: number;
  readonly sessionIndirectSets: number;
  readonly sessionEffectiveSets: number;
  readonly weekToDateDirectSets: number;
  readonly weekToDateIndirectSets: number;
  readonly weekToDateEffectiveSets: number;
}

export const roundVolume = (value: number): number => Math.round(value * 4) / 4;

export const musclesForExercises = (
  exercises: readonly VolumeExercise[],
  orderedMuscles?: readonly MuscleGroup[],
): MuscleGroup[] => {
  const present = new Set<MuscleGroup>();
  for (const exercise of exercises) {
    for (const [muscle, coeff] of Object.entries(exercise.coefficients)) {
      if (coeff !== undefined) {
        present.add(muscle);
      }
    }
  }
  if (orderedMuscles && orderedMuscles.length > 0) {
    return orderedMuscles.filter((muscle) => present.has(muscle));
  }
  return [...present];
};

export const buildMuscleVolumeFacts = (
  exercises: readonly VolumeExercise[],
  savedSets: readonly LoggedSetRef[],
  priorWeekVolume: Partial<Record<MuscleGroup, number>> = {},
  orderedMuscles?: readonly MuscleGroup[],
): MuscleVolumeFact[] => {
  const sessionVolume: Partial<Record<MuscleGroup, number>> = {};
  const sessionDirectVolume: Partial<Record<MuscleGroup, number>> = {};
  const sessionIndirectVolume: Partial<Record<MuscleGroup, number>> = {};

  for (const exercise of exercises) {
    let loggedSetCount = 0;
    for (const set of savedSets) {
      if (set.templateExerciseId === exercise.templateExerciseId) {
        loggedSetCount += 1;
      }
    }

    const setEquivalents = loggedSetEquivalents(exercise.method, loggedSetCount);
    for (const muscle of musclesForExercises([exercise], orderedMuscles)) {
      const coefficient = exercise.coefficients[muscle] ?? 0;
      sessionVolume[muscle] = (sessionVolume[muscle] ?? 0) + setEquivalents * coefficient;
      if (coefficient === 1) {
        sessionDirectVolume[muscle] = (sessionDirectVolume[muscle] ?? 0) + setEquivalents;
      } else if (coefficient > 0) {
        sessionIndirectVolume[muscle] = (sessionIndirectVolume[muscle] ?? 0) + setEquivalents;
      }
    }
  }

  return musclesForExercises(exercises, orderedMuscles).map((muscle) => ({
    muscle,
    sessionDirectSets: roundVolume(sessionDirectVolume[muscle] ?? 0),
    sessionIndirectSets: roundVolume(sessionIndirectVolume[muscle] ?? 0),
    sessionEffectiveSets: roundVolume(sessionVolume[muscle] ?? 0),
    weekToDateDirectSets: roundVolume(sessionDirectVolume[muscle] ?? 0),
    weekToDateIndirectSets: roundVolume(sessionIndirectVolume[muscle] ?? 0),
    weekToDateEffectiveSets: roundVolume(
      (priorWeekVolume[muscle] ?? 0) + (sessionVolume[muscle] ?? 0),
    ),
  }));
};
