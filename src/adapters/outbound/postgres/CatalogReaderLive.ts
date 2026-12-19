import { Effect, Layer, Option } from "effect";
import { CatalogReader } from "../../../contracts/catalog.ts";
import type {
  ExerciseHistoryEntryDto,
  ExerciseMuscleCoefficientDto,
  ExerciseSummaryDto,
} from "../../../contracts/exercise.ts";
import type { LoggedSetDto, MesocycleSummaryDto } from "../../../contracts/mesocycle.ts";
import { CatalogRepository } from "./gen/CatalogRepository.ts";
import { ExercisesRepository } from "./gen/ExercisesRepository.ts";
import { MesocyclesRepository } from "./gen/MesocyclesRepository.ts";
import { asMethod, formatDate, toApiError } from "./mappers.ts";

export const CatalogReaderLive = Layer.effect(
  CatalogReader,
  Effect.gen(function* () {
    const catalogQueries = yield* CatalogRepository;
    const exerciseQueries = yield* ExercisesRepository;
    const mesoQueries = yield* MesocyclesRepository;

    return CatalogReader.of({
      getCatalog: () =>
        Effect.gen(function* () {
          const [
            muscleRows,
            familyRows,
            familyCoeffRows,
            exerciseRows,
            coeffRows,
            templateMesoRows,
            mesoRows,
            sessionRows,
            templateRows,
            wteRows,
            setRows,
          ] = yield* Effect.all([
            catalogQueries.listMuscleGroups(),
            catalogQueries.listExerciseFamilies(),
            catalogQueries.listExerciseFamilyCoefficients(),
            exerciseQueries.listExercises(),
            exerciseQueries.listExerciseMuscleCoefficients(),
            mesoQueries.listTemplateMesocycles(),
            mesoQueries.listMesocycles(),
            mesoQueries.listSessions(),
            mesoQueries.listWorkoutTemplates(),
            catalogQueries.listAllWorkoutTemplateExercises(),
            catalogQueries.listAllLoggedSets(),
          ]);

          const templateNameById = new Map(templateRows.map((t) => [t.id, t.name]));
          const exerciseById = new Map(exerciseRows.map((e) => [e.id, e]));
          const wteById = new Map(wteRows.map((w) => [w.id, w]));
          const sessionById = new Map(sessionRows.map((s) => [s.id, s]));

          const coeffsByFamily = new Map<string, ExerciseMuscleCoefficientDto[]>();
          for (const row of familyCoeffRows) {
            const list = coeffsByFamily.get(row.family_id) ?? [];
            list.push({ muscle: row.muscle, coefficient: row.coefficient });
            coeffsByFamily.set(row.family_id, list);
          }

          const coeffsByExercise = new Map<string, ExerciseMuscleCoefficientDto[]>();
          for (const row of coeffRows) {
            const list = coeffsByExercise.get(row.exercise_id) ?? [];
            list.push({ muscle: row.muscle, coefficient: row.coefficient });
            coeffsByExercise.set(row.exercise_id, list);
          }

          const historyByExercise = new Map<string, ExerciseHistoryEntryDto[]>();
          for (const s of setRows) {
            const wte = wteById.get(s.template_exercise_id);
            const sess = sessionById.get(s.session_id);
            if (!wte || !sess) {
              continue;
            }
            const workoutName = templateNameById.get(sess.template_id) ?? sess.template_id;
            const trainingDate = formatDate(sess.training_date);
            const weekNum = Option.getOrNull(sess.week_number);
            const dayNum = Option.getOrNull(sess.day_number);
            const label =
              trainingDate ??
              (weekNum !== null && dayNum !== null ? `W${weekNum} D${dayNum}` : sess.id);
            const list = historyByExercise.get(wte.exercise_id) ?? [];
            list.push({
              sessionId: sess.id,
              label,
              workoutName,
              loadText: s.load_text,
              reps: s.reps,
              setIndex: s.set_index,
            });
            historyByExercise.set(wte.exercise_id, list);
          }

          const exerciseSummaries: ExerciseSummaryDto[] = exerciseRows.map((e) => {
            const coeffs = coeffsByExercise.get(e.id) ?? [
              { muscle: e.primary_muscle, coefficient: 1 },
            ];
            return {
              id: e.id,
              name: e.name,
              primaryMuscle: e.primary_muscle,
              primaryMuscles: coeffs.filter((c) => c.coefficient === 1).map((c) => c.muscle),
              secondaryMuscles: coeffs
                .filter((c) => c.coefficient > 0 && c.coefficient < 1)
                .map((c) => c.muscle),
              muscleCoefficients: coeffs,
              familyId: Option.getOrNull(e.family_id),
              equipment: e.equipment,
              history: (historyByExercise.get(e.id) ?? []).slice(0, 12),
            };
          });

          const setsBySessionAndWte = new Map<string, LoggedSetDto[]>();
          for (const s of setRows) {
            const key = `${s.session_id}::${s.template_exercise_id}`;
            const list = setsBySessionAndWte.get(key) ?? [];
            list.push({
              setIndex: s.set_index,
              loadText: s.load_text,
              reps: s.reps,
              notes: Option.getOrNull(s.notes),
              pain: Option.getOrNull(s.pain),
            });
            setsBySessionAndWte.set(key, list);
          }

          const wtesByTemplate = new Map<string, (typeof wteRows)[number][]>();
          for (const wte of wteRows) {
            const list = wtesByTemplate.get(wte.template_id) ?? [];
            list.push(wte);
            wtesByTemplate.set(wte.template_id, list);
          }

          const mesocycleSummaries: MesocycleSummaryDto[] = mesoRows.map((m) => {
            const mesoSessions = sessionRows
              .filter((s) => Option.getOrNull(s.mesocycle_id) === m.id)
              .map((s) => {
                const templateWtes = wtesByTemplate.get(s.template_id) ?? [];
                let totalSets = 0;
                const sessionExercises = templateWtes.map((wte) => {
                  const ex = exerciseById.get(wte.exercise_id);
                  const sets = setsBySessionAndWte.get(`${s.id}::${wte.id}`) ?? [];
                  totalSets += sets.length;
                  return {
                    id: wte.id,
                    name: ex?.name ?? wte.exercise_id,
                    equipment: ex?.equipment ?? "unknown",
                    primaryMuscle: ex?.primary_muscle ?? "chest",
                    method: asMethod(wte.method),
                    targetRepRange: wte.target_rep_range,
                    sets,
                  };
                });
                return {
                  id: s.id,
                  name: templateNameById.get(s.template_id) ?? s.template_id,
                  trainingDate: formatDate(s.training_date),
                  status: s.status,
                  weekNumber: Option.getOrNull(s.week_number),
                  dayNumber: Option.getOrNull(s.day_number),
                  source: Option.getOrNull(s.source),
                  notes: Option.getOrNull(s.notes),
                  totalSets,
                  exercises: sessionExercises,
                };
              });

            const latestDate =
              mesoSessions.map((s) => s.trainingDate).findLast((d) => d !== null) ?? null;

            return {
              id: m.id,
              name: m.name,
              status: m.status,
              weeks: m.weeks,
              daysPerWeek: m.days_per_week,
              startedAt: formatDate(m.started_at),
              completedAt: formatDate(m.completed_at),
              sessionCount: mesoSessions.length,
              latestSession: latestDate,
              sessions: mesoSessions,
            };
          });

          return {
            muscleGroups: muscleRows.map((m) => m.id),
            exercises: exerciseSummaries,
            exerciseFamilies: familyRows.map((f) => ({
              id: f.id,
              name: f.name,
              category: f.category,
              coefficients: coeffsByFamily.get(f.id) ?? [],
            })),
            templateMesocycles: templateMesoRows.map((t) => ({
              id: t.id,
              name: t.name,
              category: t.category,
              frequency: t.frequency,
              gender: t.gender,
              weeks: t.weeks,
              daysPerWeek: t.days_per_week,
            })),
            mesocycles: mesocycleSummaries,
          };
        }).pipe(Effect.mapError(toApiError)),
    });
  }),
);
