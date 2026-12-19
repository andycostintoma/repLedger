import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import { CatalogReaderLive } from "../adapters/outbound/postgres/CatalogReaderLive.ts";
import { ExerciseStoreLive } from "../adapters/outbound/postgres/ExerciseStoreLive.ts";
import { CatalogRepository } from "../adapters/outbound/postgres/gen/CatalogRepository.ts";
import { ExercisesRepository } from "../adapters/outbound/postgres/gen/ExercisesRepository.ts";
import { MesocyclesRepository } from "../adapters/outbound/postgres/gen/MesocyclesRepository.ts";
import { WorkoutRepository } from "../adapters/outbound/postgres/gen/WorkoutRepository.ts";
import { MesocycleStoreLive } from "../adapters/outbound/postgres/MesocycleStoreLive.ts";
import {
  WorkoutReaderLive,
  WorkoutWriterLive,
} from "../adapters/outbound/postgres/WorkoutStoreLive.ts";
import { CatalogReader } from "../contracts/catalog.ts";
import { ExerciseStore } from "../contracts/exercise.ts";
import { MesocycleStore } from "../contracts/mesocycle.ts";
import { TrainingService } from "../contracts/TrainingService.ts";
import { WorkoutReader, WorkoutWriter } from "../contracts/workout.ts";
import { createExercise } from "../usecases/commands/createExercise.ts";
import { createMesocycle } from "../usecases/commands/createMesocycle.ts";
import { createTemplateMesocycle } from "../usecases/commands/createTemplateMesocycle.ts";
import { finishWorkout } from "../usecases/commands/finishWorkout.ts";
import { logSet } from "../usecases/commands/logSet.ts";
import { saveExerciseFeedback } from "../usecases/commands/saveExerciseFeedback.ts";
import { saveMuscleFeedback } from "../usecases/commands/saveMuscleFeedback.ts";
import { saveSuggestion } from "../usecases/commands/saveSuggestion.ts";
import { updateExerciseCoefficients } from "../usecases/commands/updateExerciseCoefficients.ts";
import { updateExerciseName } from "../usecases/commands/updateExerciseName.ts";
import { getCatalog } from "../usecases/queries/getCatalog.ts";
import { getTodayWorkout } from "../usecases/queries/getTodayWorkout.ts";

const defaultPgUrl =
  "postgres://training_user:training_pass@localhost:5432/training?sslmode=disable&search_path=training,public";

export const makePgLayer = (url: string = process.env.PG_URL ?? defaultPgUrl) =>
  PgClient.layer({
    url: Redacted.make(url),
  });

const TrainingServiceLive = Layer.effect(
  TrainingService,
  Effect.gen(function* () {
    const catalogReader = yield* CatalogReader;
    const workoutReader = yield* WorkoutReader;
    const workoutWriter = yield* WorkoutWriter;
    const mesocycleStore = yield* MesocycleStore;
    const exerciseStore = yield* ExerciseStore;

    return TrainingService.of({
      getCatalog: () => getCatalog().pipe(Effect.provideService(CatalogReader, catalogReader)),
      getTodayWorkout: () =>
        getTodayWorkout().pipe(Effect.provideService(WorkoutReader, workoutReader)),
      logSet: (input) => logSet(input).pipe(Effect.provideService(WorkoutWriter, workoutWriter)),
      saveExerciseFeedback: (input) =>
        saveExerciseFeedback(input).pipe(Effect.provideService(WorkoutWriter, workoutWriter)),
      saveMuscleFeedback: (input) =>
        saveMuscleFeedback(input).pipe(Effect.provideService(WorkoutWriter, workoutWriter)),
      saveSuggestion: (input) =>
        saveSuggestion(input).pipe(Effect.provideService(WorkoutWriter, workoutWriter)),
      finishWorkout: (input) =>
        finishWorkout(input).pipe(Effect.provideService(WorkoutWriter, workoutWriter)),
      createMesocycle: (input) =>
        createMesocycle(input).pipe(Effect.provideService(MesocycleStore, mesocycleStore)),
      createTemplateMesocycle: (input) =>
        createTemplateMesocycle(input).pipe(Effect.provideService(MesocycleStore, mesocycleStore)),
      createExercise: (input) =>
        createExercise(input).pipe(Effect.provideService(ExerciseStore, exerciseStore)),
      updateExerciseName: (input) =>
        updateExerciseName(input).pipe(Effect.provideService(ExerciseStore, exerciseStore)),
      updateExerciseCoefficients: (input) =>
        updateExerciseCoefficients(input).pipe(Effect.provideService(ExerciseStore, exerciseStore)),
    });
  }),
);

const SqlcRepositoriesLive = Layer.mergeAll(
  CatalogRepository.layer,
  WorkoutRepository.layer,
  MesocyclesRepository.layer,
  ExercisesRepository.layer,
);

const OutboundPostgresLive = Layer.mergeAll(
  CatalogReaderLive,
  WorkoutReaderLive,
  WorkoutWriterLive,
  MesocycleStoreLive,
  ExerciseStoreLive,
).pipe(Layer.provide(SqlcRepositoriesLive));

export const ServerBackendLive = TrainingServiceLive.pipe(
  Layer.provide(OutboundPostgresLive),
  Layer.provideMerge(makePgLayer()),
);
