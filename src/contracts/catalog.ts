import { Context, type Effect, Schema } from "effect";
import { MuscleGroup } from "../domain/muscles.ts";
import type { TrainingApiError } from "./errors.ts";
import { ExerciseFamilySummaryDto, ExerciseSummaryDto } from "./exercise.ts";
import { MesocycleSummaryDto, TemplateMesocycleSummaryDto } from "./mesocycle.ts";

export const TrainingCatalogDto = Schema.Struct({
  muscleGroups: Schema.Array(MuscleGroup),
  exercises: Schema.Array(ExerciseSummaryDto),
  exerciseFamilies: Schema.Array(ExerciseFamilySummaryDto),
  templateMesocycles: Schema.Array(TemplateMesocycleSummaryDto),
  mesocycles: Schema.Array(MesocycleSummaryDto),
});
export type TrainingCatalogDto = typeof TrainingCatalogDto.Type;

export class CatalogReader extends Context.Service<
  CatalogReader,
  {
    readonly getCatalog: () => Effect.Effect<TrainingCatalogDto, TrainingApiError>;
  }
>()("repledger/CatalogReader") {}
