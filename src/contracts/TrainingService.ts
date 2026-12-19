import { Context, Effect, Layer } from "effect";
import { HttpApiClient } from "effect/http-api";
import type { TrainingCatalogDto } from "./catalog.ts";
import { TrainingApiError } from "./errors.ts";
import type {
  CreateExerciseInput,
  IdResponse,
  UpdateExerciseCoefficientsInput,
  UpdateExerciseNameInput,
} from "./exercise.ts";
import type { CreateMesocycleInput, CreateTemplateMesocycleInput } from "./mesocycle.ts";
import { TrainingApi } from "./TrainingApi.ts";
import type {
  FinishWorkoutInput,
  LogSetInput,
  SaveExerciseFeedbackInput,
  SaveMuscleFeedbackInput,
  SaveSuggestionInput,
  TodayWorkoutDto,
} from "./workout.ts";

export class TrainingService extends Context.Service<
  TrainingService,
  {
    readonly getCatalog: () => Effect.Effect<TrainingCatalogDto, TrainingApiError>;
    readonly getTodayWorkout: () => Effect.Effect<TodayWorkoutDto, TrainingApiError>;
    readonly logSet: (input: LogSetInput) => Effect.Effect<void, TrainingApiError>;
    readonly saveExerciseFeedback: (
      input: SaveExerciseFeedbackInput,
    ) => Effect.Effect<void, TrainingApiError>;
    readonly saveMuscleFeedback: (
      input: SaveMuscleFeedbackInput,
    ) => Effect.Effect<void, TrainingApiError>;
    readonly saveSuggestion: (input: SaveSuggestionInput) => Effect.Effect<void, TrainingApiError>;
    readonly finishWorkout: (input: FinishWorkoutInput) => Effect.Effect<void, TrainingApiError>;
    readonly createMesocycle: (
      input: CreateMesocycleInput,
    ) => Effect.Effect<IdResponse, TrainingApiError>;
    readonly createTemplateMesocycle: (
      input: CreateTemplateMesocycleInput,
    ) => Effect.Effect<IdResponse, TrainingApiError>;
    readonly createExercise: (
      input: CreateExerciseInput,
    ) => Effect.Effect<IdResponse, TrainingApiError>;
    readonly updateExerciseName: (
      input: UpdateExerciseNameInput,
    ) => Effect.Effect<void, TrainingApiError>;
    readonly updateExerciseCoefficients: (
      input: UpdateExerciseCoefficientsInput,
    ) => Effect.Effect<void, TrainingApiError>;
  }
>()("repledger/TrainingService") {
  static readonly layerHttp = Layer.effect(
    TrainingService,
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(TrainingApi);
      const mapErr = <A, E, R>(
        eff: Effect.Effect<A, E, R>,
      ): Effect.Effect<A, TrainingApiError, R> =>
        eff.pipe(
          Effect.mapError((err) =>
            err instanceof TrainingApiError ? err : new TrainingApiError({ message: String(err) }),
          ),
        );

      return TrainingService.of({
        getCatalog: () => mapErr(client.catalog.getCatalog()),
        getTodayWorkout: () => mapErr(client.workout.getTodayWorkout()),
        logSet: (payload) => mapErr(client.workout.logSet({ payload })),
        saveExerciseFeedback: (payload) => mapErr(client.workout.saveExerciseFeedback({ payload })),
        saveMuscleFeedback: (payload) => mapErr(client.workout.saveMuscleFeedback({ payload })),
        saveSuggestion: (payload) => mapErr(client.workout.saveSuggestion({ payload })),
        finishWorkout: (payload) => mapErr(client.workout.finishWorkout({ payload })),
        createMesocycle: (payload) => mapErr(client.mesocycles.createMesocycle({ payload })),
        createTemplateMesocycle: (payload) =>
          mapErr(client.mesocycles.createTemplateMesocycle({ payload })),
        createExercise: (payload) => mapErr(client.exercises.createExercise({ payload })),
        updateExerciseName: (payload) => mapErr(client.exercises.updateExerciseName({ payload })),
        updateExerciseCoefficients: (payload) =>
          mapErr(client.exercises.updateExerciseCoefficients({ payload })),
      });
    }),
  );
}
