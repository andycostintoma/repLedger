import { Context, type Effect, Schema } from "effect";
import { MuscleGroup } from "../domain/muscles.ts";
import type { TrainingApiError } from "./errors.ts";

export const IdResponse = Schema.Struct({
  id: Schema.String,
});
export type IdResponse = typeof IdResponse.Type;

export const ExerciseMuscleCoefficientDto = Schema.Struct({
  muscle: MuscleGroup,
  coefficient: Schema.Number,
});
export type ExerciseMuscleCoefficientDto = typeof ExerciseMuscleCoefficientDto.Type;

export const ExerciseHistoryEntryDto = Schema.Struct({
  sessionId: Schema.String,
  label: Schema.String,
  workoutName: Schema.String,
  loadText: Schema.String,
  reps: Schema.Int,
  setIndex: Schema.Int,
});
export type ExerciseHistoryEntryDto = typeof ExerciseHistoryEntryDto.Type;

export const ExerciseSummaryDto = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  primaryMuscle: MuscleGroup,
  primaryMuscles: Schema.Array(MuscleGroup),
  secondaryMuscles: Schema.Array(MuscleGroup),
  muscleCoefficients: Schema.Array(ExerciseMuscleCoefficientDto),
  familyId: Schema.NullOr(Schema.String),
  equipment: Schema.String,
  history: Schema.Array(ExerciseHistoryEntryDto),
});
export type ExerciseSummaryDto = typeof ExerciseSummaryDto.Type;

export const ExerciseFamilySummaryDto = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  category: Schema.String,
  coefficients: Schema.Array(ExerciseMuscleCoefficientDto),
});
export type ExerciseFamilySummaryDto = typeof ExerciseFamilySummaryDto.Type;

export const CreateExerciseInput = Schema.Struct({
  name: Schema.String,
  primaryMuscle: MuscleGroup,
  equipment: Schema.String,
  familyId: Schema.NullOr(Schema.String),
  coefficients: Schema.Array(ExerciseMuscleCoefficientDto),
});
export type CreateExerciseInput = typeof CreateExerciseInput.Type;

export const UpdateExerciseNameInput = Schema.Struct({
  exerciseId: Schema.String,
  name: Schema.String,
});
export type UpdateExerciseNameInput = typeof UpdateExerciseNameInput.Type;

export const UpdateExerciseCoefficientsInput = Schema.Struct({
  exerciseId: Schema.String,
  familyId: Schema.NullOr(Schema.String),
  coefficients: Schema.Array(ExerciseMuscleCoefficientDto),
});
export type UpdateExerciseCoefficientsInput = typeof UpdateExerciseCoefficientsInput.Type;

export class ExerciseStore extends Context.Service<
  ExerciseStore,
  {
    readonly listOrderedMuscleIds: () => Effect.Effect<readonly MuscleGroup[], TrainingApiError>;
    readonly createExercise: (params: {
      readonly id: string;
      readonly name: string;
      readonly primaryMuscle: MuscleGroup;
      readonly familyId: string | null;
      readonly equipment: string;
      readonly coefficients: readonly ExerciseMuscleCoefficientDto[];
    }) => Effect.Effect<void, TrainingApiError>;
    readonly updateExerciseName: (params: {
      readonly exerciseId: string;
      readonly name: string;
    }) => Effect.Effect<void, TrainingApiError>;
    readonly updateExerciseCoefficients: (params: {
      readonly exerciseId: string;
      readonly primaryMuscle: MuscleGroup;
      readonly familyId: string | null;
      readonly coefficients: readonly ExerciseMuscleCoefficientDto[];
    }) => Effect.Effect<void, TrainingApiError>;
  }
>()("repledger/ExerciseStore") {}
