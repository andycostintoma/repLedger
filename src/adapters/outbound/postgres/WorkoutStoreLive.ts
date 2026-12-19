import { Effect, Layer, Option } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import {
  type PlannedExerciseDto,
  WorkoutReader,
  WorkoutWriter,
} from "../../../contracts/workout.ts";
import {
  buildMuscleVolumeFacts,
  musclesForExercises,
  type MuscleGroup,
  type VolumeExercise,
} from "../../../domain/index.ts";
import { CatalogRepository } from "./gen/CatalogRepository.ts";
import { ExercisesRepository } from "./gen/ExercisesRepository.ts";
import { WorkoutRepository } from "./gen/WorkoutRepository.ts";
import { asMethod, asWorkload, formatDate, toApiError } from "./mappers.ts";

export const WorkoutReaderLive = Layer.effect(
  WorkoutReader,
  Effect.gen(function* () {
    const workoutQueries = yield* WorkoutRepository;
    const catalogQueries = yield* CatalogRepository;
    const exerciseQueries = yield* ExercisesRepository;

    return WorkoutReader.of({
      getTodayWorkout: () =>
        Effect.gen(function* () {
          const todayOpt = yield* workoutQueries.getTodaySession();
          const todaySession = Option.getOrNull(todayOpt);
          if (!todaySession) {
            return {
              id: "",
              sessionId: "",
              name: "No workout planned",
              date: null,
              status: "planned",
              exercises: [],
              muscles: [],
              volumeFacts: [],
              muscleFeedback: [],
              suggestions: [],
            };
          }

          const [muscleRows, wtes, sessionSets, exFbRows, mFbRows, sugRows] = yield* Effect.all([
            catalogQueries.listMuscleGroups(),
            workoutQueries.listPlannedExercises({ templateId: todaySession.template_id }),
            workoutQueries.listLoggedSetsBySession({ sessionId: todaySession.id }),
            workoutQueries.listExerciseFeedbackBySession({ sessionId: todaySession.id }),
            workoutQueries.listMuscleFeedbackBySession({ sessionId: todaySession.id }),
            workoutQueries.listSuggestionsBySession({ sessionId: todaySession.id }),
          ]);

          const orderedMuscles = muscleRows.map((m) => m.id);
          const exFbMap = new Map(exFbRows.map((f) => [f.template_exercise_id, f]));
          const mFbMap = new Map(mFbRows.map((f) => [f.muscle, f]));

          const volumeExercises: VolumeExercise[] = [];
          const plannedExercises: PlannedExerciseDto[] = [];

          for (const wte of wtes) {
            const coeffRows = yield* exerciseQueries.listCoefficientsForExercise({
              exerciseId: wte.exercise_id,
            });
            const coeffs: Partial<Record<MuscleGroup, number>> = {};
            for (const row of coeffRows) {
              if (row.coefficient > 0) {
                coeffs[row.muscle] = row.coefficient;
              }
            }
            if (Object.keys(coeffs).length === 0) {
              coeffs[wte.primary_muscle] = 1;
            }
            const method = asMethod(wte.method);
            volumeExercises.push({
              templateExerciseId: wte.template_exercise_id,
              method,
              coefficients: coeffs,
            });
            const exSets = sessionSets
              .filter((s) => s.template_exercise_id === wte.template_exercise_id)
              .map((s) => ({
                setIndex: s.set_index,
                loadText: s.load_text,
                reps: s.reps,
                notes: Option.getOrNull(s.notes),
                pain: Option.getOrNull(s.pain),
              }));
            const fb = exFbMap.get(wte.template_exercise_id);
            plannedExercises.push({
              id: wte.template_exercise_id,
              exerciseId: wte.exercise_id,
              name: wte.name,
              equipment: wte.equipment,
              method,
              programmedSets: wte.programmed_sets,
              targetRepRange: wte.target_rep_range,
              previousPerformance: "",
              primaryMuscle: wte.primary_muscle,
              loggedSets: exSets,
              feedback: fb
                ? {
                    painAfter: Option.getOrNull(fb.pain_after),
                    notes: Option.getOrNull(fb.notes),
                  }
                : null,
            });
          }

          const muscles = musclesForExercises(volumeExercises, orderedMuscles);
          const muscleFeedbackList = muscles.map((muscle) => {
            const saved = mFbMap.get(muscle);
            return saved
              ? {
                  muscle,
                  soreness: Option.getOrNull(saved.soreness),
                  pump: Option.getOrNull(saved.pump),
                  workload: asWorkload(Option.getOrNull(saved.workload)),
                  notes: Option.getOrNull(saved.notes),
                }
              : { muscle, soreness: null, pump: null, workload: null, notes: null };
          });

          const status =
            todaySession.status !== "completed" && sessionSets.length > 0
              ? "in-progress"
              : todaySession.status;

          return {
            id: todaySession.template_id,
            sessionId: todaySession.id,
            name: todaySession.name,
            date: formatDate(todaySession.training_date),
            status,
            exercises: plannedExercises,
            muscles,
            volumeFacts: buildMuscleVolumeFacts(
              volumeExercises,
              sessionSets.map((s) => ({ templateExerciseId: s.template_exercise_id })),
              {},
              orderedMuscles,
            ),
            muscleFeedback: muscleFeedbackList,
            suggestions: sugRows.map((s) => ({
              muscle: s.muscle,
              suggestion: s.suggestion,
              status: s.status,
            })),
          };
        }).pipe(Effect.mapError(toApiError)),
    });
  }),
);

export const WorkoutWriterLive = Layer.effect(
  WorkoutWriter,
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    const queries = yield* WorkoutRepository;

    return WorkoutWriter.of({
      logSet: (input) =>
        sql
          .withTransaction(
            Effect.gen(function* () {
              yield* queries.upsertLoggedSet({
                id: `${input.sessionId}-${input.templateExerciseId}-${input.setIndex}`,
                sessionId: input.sessionId,
                templateExerciseId: input.templateExerciseId,
                setIndex: input.setIndex,
                loadText: input.loadText,
                reps: input.reps,
                notes: Option.fromNullishOr(input.notes),
                pain: Option.fromNullishOr(input.pain),
              });
              yield* queries.markSessionInProgress({ id: input.sessionId });
            }),
          )
          .pipe(Effect.mapError(toApiError)),

      saveExerciseFeedback: (input) =>
        Effect.gen(function* () {
          yield* queries.upsertExerciseFeedback({
            id: `${input.sessionId}-${input.templateExerciseId}`,
            sessionId: input.sessionId,
            templateExerciseId: input.templateExerciseId,
            painAfter: Option.fromNullishOr(input.painAfter),
            notes: Option.fromNullishOr(input.notes),
          });
          const match = Option.getOrNull(
            yield* queries.getTemplateExercisePrimary({ id: input.templateExerciseId }),
          );
          return match ? { exerciseName: match.name, primaryMuscle: match.primary_muscle } : null;
        }).pipe(Effect.mapError(toApiError)),

      saveMuscleFeedback: (input) =>
        queries
          .upsertMuscleFeedback({
            id: `${input.sessionId}-${input.muscle}`,
            sessionId: input.sessionId,
            muscle: input.muscle,
            soreness: Option.fromNullishOr(input.soreness),
            pump: Option.fromNullishOr(input.pump),
            workload: Option.fromNullishOr(input.workload),
            notes: Option.fromNullishOr(input.notes),
          })
          .pipe(Effect.mapError(toApiError)),

      saveSuggestion: (input) =>
        queries
          .upsertSuggestion({
            id: `${input.sessionId}-${input.muscle}`,
            sessionId: input.sessionId,
            muscle: input.muscle,
            suggestion: input.suggestion,
            status: input.status,
          })
          .pipe(Effect.mapError(toApiError)),

      finishWorkout: (sessionId) =>
        queries.finishWorkout({ id: sessionId }).pipe(Effect.mapError(toApiError)),
    });
  }),
);
