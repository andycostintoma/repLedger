import { Effect, Layer } from "effect";
import { HttpServer } from "effect/http";
import { HttpApiBuilder } from "effect/http-api";
import { TrainingApi } from "../../../contracts/TrainingApi.ts";
import { TrainingService } from "../../../contracts/TrainingService.ts";

const CatalogHandlers = HttpApiBuilder.group(
  TrainingApi,
  "catalog",
  Effect.fn(function* (handlers) {
    const training = yield* TrainingService;
    return handlers.handle("getCatalog", () => training.getCatalog());
  }),
);

const WorkoutHandlers = HttpApiBuilder.group(
  TrainingApi,
  "workout",
  Effect.fn(function* (handlers) {
    const training = yield* TrainingService;
    return handlers
      .handle("getTodayWorkout", () => training.getTodayWorkout())
      .handle("logSet", ({ payload }) => training.logSet(payload))
      .handle("saveExerciseFeedback", ({ payload }) => training.saveExerciseFeedback(payload))
      .handle("saveMuscleFeedback", ({ payload }) => training.saveMuscleFeedback(payload))
      .handle("saveSuggestion", ({ payload }) => training.saveSuggestion(payload))
      .handle("finishWorkout", ({ payload }) => training.finishWorkout(payload));
  }),
);

const MesocyclesHandlers = HttpApiBuilder.group(
  TrainingApi,
  "mesocycles",
  Effect.fn(function* (handlers) {
    const training = yield* TrainingService;
    return handlers
      .handle("createMesocycle", ({ payload }) => training.createMesocycle(payload))
      .handle("createTemplateMesocycle", ({ payload }) =>
        training.createTemplateMesocycle(payload),
      );
  }),
);

const ExercisesHandlers = HttpApiBuilder.group(
  TrainingApi,
  "exercises",
  Effect.fn(function* (handlers) {
    const training = yield* TrainingService;
    return handlers
      .handle("createExercise", ({ payload }) => training.createExercise(payload))
      .handle("updateExerciseName", ({ payload }) => training.updateExerciseName(payload))
      .handle("updateExerciseCoefficients", ({ payload }) =>
        training.updateExerciseCoefficients(payload),
      );
  }),
);

export const TrainingApiLive = HttpApiBuilder.layer(TrainingApi).pipe(
  Layer.provide([
    CatalogHandlers,
    WorkoutHandlers,
    MesocyclesHandlers,
    ExercisesHandlers,
    HttpServer.layerServices,
  ]),
);
