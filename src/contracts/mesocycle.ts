import { Context, type Effect, Schema } from "effect";
import { MuscleGroup } from "../domain/muscles.ts";
import { TrainingMethod } from "../domain/sets.ts";
import type { TrainingApiError } from "./errors.ts";

export const LoggedSetDto = Schema.Struct({
  setIndex: Schema.Int,
  loadText: Schema.String,
  reps: Schema.Int,
  notes: Schema.NullOr(Schema.String),
  pain: Schema.NullOr(Schema.Int),
});
export type LoggedSetDto = typeof LoggedSetDto.Type;

export const TemplateMesocycleSummaryDto = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  category: Schema.String,
  frequency: Schema.String,
  gender: Schema.String,
  weeks: Schema.Int,
  daysPerWeek: Schema.Int,
});
export type TemplateMesocycleSummaryDto = typeof TemplateMesocycleSummaryDto.Type;

export const MesocycleExerciseSummaryDto = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  equipment: Schema.String,
  primaryMuscle: MuscleGroup,
  method: TrainingMethod,
  targetRepRange: Schema.String,
  sets: Schema.Array(LoggedSetDto),
});

export const MesocycleSessionSummaryDto = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  trainingDate: Schema.NullOr(Schema.String),
  status: Schema.String,
  weekNumber: Schema.NullOr(Schema.Int),
  dayNumber: Schema.NullOr(Schema.Int),
  source: Schema.NullOr(Schema.String),
  notes: Schema.NullOr(Schema.String),
  totalSets: Schema.Int,
  exercises: Schema.Array(MesocycleExerciseSummaryDto),
});

export const MesocycleSummaryDto = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  status: Schema.String,
  weeks: Schema.Int,
  daysPerWeek: Schema.Int,
  startedAt: Schema.NullOr(Schema.String),
  completedAt: Schema.NullOr(Schema.String),
  sessionCount: Schema.Int,
  latestSession: Schema.NullOr(Schema.String),
  sessions: Schema.Array(MesocycleSessionSummaryDto),
});
export type MesocycleSummaryDto = typeof MesocycleSummaryDto.Type;

export const CreateMesocycleInput = Schema.Struct({
  name: Schema.String,
  weeks: Schema.Int,
  daysPerWeek: Schema.Int,
  status: Schema.Literals(["current", "planned", "completed"]),
  templateMesoId: Schema.NullOr(Schema.String),
});
export type CreateMesocycleInput = typeof CreateMesocycleInput.Type;

export const CreateTemplateMesocycleInput = Schema.Struct({
  name: Schema.String,
  category: Schema.String,
  frequency: Schema.String,
  gender: Schema.String,
  weeks: Schema.Int,
  daysPerWeek: Schema.Int,
});
export type CreateTemplateMesocycleInput = typeof CreateTemplateMesocycleInput.Type;

export class MesocycleStore extends Context.Service<
  MesocycleStore,
  {
    readonly getTemplateMesocycle: (
      id: string,
    ) => Effect.Effect<
      { readonly weeks: number; readonly daysPerWeek: number } | null,
      TrainingApiError
    >;
    readonly createMesocycleWithSessions: (params: {
      readonly id: string;
      readonly name: string;
      readonly status: "current" | "planned" | "completed";
      readonly weeks: number;
      readonly daysPerWeek: number;
      readonly templateMesoId: string | null;
    }) => Effect.Effect<void, TrainingApiError>;
    readonly createTemplateMesocycle: (params: {
      readonly id: string;
      readonly name: string;
      readonly category: string;
      readonly frequency: string;
      readonly gender: string;
      readonly weeks: number;
      readonly daysPerWeek: number;
    }) => Effect.Effect<void, TrainingApiError>;
  }
>()("repledger/MesocycleStore") {}
