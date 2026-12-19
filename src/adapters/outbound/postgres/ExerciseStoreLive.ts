import { Effect, Layer, Option } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { ExerciseStore } from "../../../contracts/exercise.ts";
import { CatalogRepository } from "./gen/CatalogRepository.ts";
import { ExercisesRepository } from "./gen/ExercisesRepository.ts";
import { toApiError } from "./mappers.ts";

export const ExerciseStoreLive = Layer.effect(
  ExerciseStore,
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    const catalogQueries = yield* CatalogRepository;
    const queries = yield* ExercisesRepository;

    return ExerciseStore.of({
      listOrderedMuscleIds: () =>
        catalogQueries.listMuscleGroups().pipe(
          Effect.map((rows) => rows.map((r) => r.id)),
          Effect.mapError(toApiError),
        ),

      createExercise: (params) =>
        sql
          .withTransaction(
            Effect.gen(function* () {
              yield* queries.insertExercise({
                id: params.id,
                name: params.name,
                primaryMuscle: params.primaryMuscle,
                familyId: Option.fromNullishOr(params.familyId),
                equipment: params.equipment,
              });
              for (const entry of params.coefficients) {
                yield* queries.insertExerciseMuscleCoefficient({
                  exerciseId: params.id,
                  muscle: entry.muscle,
                  coefficient: entry.coefficient.toFixed(2),
                });
              }
            }),
          )
          .pipe(Effect.mapError(toApiError)),

      updateExerciseName: (params) =>
        queries
          .updateExerciseName({ id: params.exerciseId, name: params.name })
          .pipe(Effect.mapError(toApiError)),

      updateExerciseCoefficients: (params) =>
        sql
          .withTransaction(
            Effect.gen(function* () {
              yield* queries.updateExercisePrimaryAndFamily({
                id: params.exerciseId,
                primaryMuscle: params.primaryMuscle,
                familyId: Option.fromNullishOr(params.familyId),
              });
              yield* queries.deleteExerciseMuscleCoefficients({ exerciseId: params.exerciseId });
              for (const entry of params.coefficients) {
                yield* queries.insertExerciseMuscleCoefficient({
                  exerciseId: params.exerciseId,
                  muscle: entry.muscle,
                  coefficient: entry.coefficient.toFixed(2),
                });
              }
            }),
          )
          .pipe(Effect.mapError(toApiError)),
    });
  }),
);
