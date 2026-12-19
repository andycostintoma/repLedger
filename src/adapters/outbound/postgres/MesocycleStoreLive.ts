import { Effect, Layer, Option } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { MesocycleStore } from "../../../contracts/mesocycle.ts";
import { MesocyclesRepository } from "./gen/MesocyclesRepository.ts";
import { toApiError } from "./mappers.ts";

export const MesocycleStoreLive = Layer.effect(
  MesocycleStore,
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    const queries = yield* MesocyclesRepository;

    return MesocycleStore.of({
      getTemplateMesocycle: (id) =>
        queries.getTemplateMesocycle({ id }).pipe(
          Effect.map((opt) =>
            Option.match(opt, {
              onNone: () => null,
              onSome: (t) => ({ weeks: t.weeks, daysPerWeek: t.days_per_week }),
            }),
          ),
          Effect.mapError(toApiError),
        ),

      createMesocycleWithSessions: (params) =>
        sql
          .withTransaction(
            Effect.gen(function* () {
              yield* queries.insertMesocycle({
                id: params.id,
                name: params.name,
                status: params.status,
                weeks: params.weeks,
                daysPerWeek: params.daysPerWeek,
                templateMesoId: Option.fromNullishOr(params.templateMesoId),
              });
              const templates = yield* queries.listWorkoutTemplates();
              if (templates.length > 0) {
                for (let week = 1; week <= params.weeks; week += 1) {
                  for (let day = 1; day <= params.daysPerWeek; day += 1) {
                    const template = templates[(day - 1) % templates.length]!;
                    yield* queries.insertSession({
                      id: `${params.id}-w${week}-d${day}`,
                      mesocycleId: Option.some(params.id),
                      templateId: template.id,
                      weekNumber: Option.some(week),
                      dayNumber: Option.some(day),
                    });
                  }
                }
              }
            }),
          )
          .pipe(Effect.mapError(toApiError)),

      createTemplateMesocycle: (params) =>
        queries.insertTemplateMesocycle(params).pipe(Effect.mapError(toApiError)),
    });
  }),
);
