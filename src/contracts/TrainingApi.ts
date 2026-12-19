import { Schema } from "effect";
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "effect/http-api";
import { TrainingCatalogDto } from "./catalog.ts";
import { TrainingApiError } from "./errors.ts";
import {
  CreateExerciseInput,
  IdResponse,
  UpdateExerciseCoefficientsInput,
  UpdateExerciseNameInput,
} from "./exercise.ts";
import { CreateMesocycleInput, CreateTemplateMesocycleInput } from "./mesocycle.ts";
import {
  FinishWorkoutInput,
  LogSetInput,
  SaveExerciseFeedbackInput,
  SaveMuscleFeedbackInput,
  SaveSuggestionInput,
  TodayWorkoutDto,
} from "./workout.ts";

const BadRequestError = TrainingApiError.pipe(HttpApiSchema.status(400));

export class TrainingApi extends HttpApi.make("training")
  .add(
    HttpApiGroup.make("catalog").add(
      HttpApiEndpoint.get("getCatalog", "/api/catalog", {
        success: TrainingCatalogDto,
        error: BadRequestError,
      }),
    ),
  )
  .add(
    HttpApiGroup.make("workout")
      .add(
        HttpApiEndpoint.get("getTodayWorkout", "/api/workout/today", {
          success: TodayWorkoutDto,
          error: BadRequestError,
        }),
      )
      .add(
        HttpApiEndpoint.post("logSet", "/api/workout/sets", {
          payload: LogSetInput,
          success: Schema.Void,
          error: BadRequestError,
        }),
      )
      .add(
        HttpApiEndpoint.post("saveExerciseFeedback", "/api/workout/exercise-feedback", {
          payload: SaveExerciseFeedbackInput,
          success: Schema.Void,
          error: BadRequestError,
        }),
      )
      .add(
        HttpApiEndpoint.post("saveMuscleFeedback", "/api/workout/muscle-feedback", {
          payload: SaveMuscleFeedbackInput,
          success: Schema.Void,
          error: BadRequestError,
        }),
      )
      .add(
        HttpApiEndpoint.post("saveSuggestion", "/api/workout/suggestions", {
          payload: SaveSuggestionInput,
          success: Schema.Void,
          error: BadRequestError,
        }),
      )
      .add(
        HttpApiEndpoint.post("finishWorkout", "/api/workout/finish", {
          payload: FinishWorkoutInput,
          success: Schema.Void,
          error: BadRequestError,
        }),
      ),
  )
  .add(
    HttpApiGroup.make("mesocycles")
      .add(
        HttpApiEndpoint.post("createMesocycle", "/api/mesocycles", {
          payload: CreateMesocycleInput,
          success: IdResponse,
          error: BadRequestError,
        }),
      )
      .add(
        HttpApiEndpoint.post("createTemplateMesocycle", "/api/template-mesocycles", {
          payload: CreateTemplateMesocycleInput,
          success: IdResponse,
          error: BadRequestError,
        }),
      ),
  )
  .add(
    HttpApiGroup.make("exercises")
      .add(
        HttpApiEndpoint.post("createExercise", "/api/exercises", {
          payload: CreateExerciseInput,
          success: IdResponse,
          error: BadRequestError,
        }),
      )
      .add(
        HttpApiEndpoint.post("updateExerciseName", "/api/exercises/name", {
          payload: UpdateExerciseNameInput,
          success: Schema.Void,
          error: BadRequestError,
        }),
      )
      .add(
        HttpApiEndpoint.post("updateExerciseCoefficients", "/api/exercises/coefficients", {
          payload: UpdateExerciseCoefficientsInput,
          success: Schema.Void,
          error: BadRequestError,
        }),
      ),
  ) {}
