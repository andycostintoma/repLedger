import { Effect } from "effect";
import { TrainingApiError } from "../../contracts/errors.ts";
import type { IdResponse } from "../../contracts/exercise.ts";
import { type CreateMesocycleInput, MesocycleStore } from "../../contracts/mesocycle.ts";
import { slugWithTime } from "../helpers.ts";

export const createMesocycle = (
  input: CreateMesocycleInput,
): Effect.Effect<IdResponse, TrainingApiError, MesocycleStore> =>
  Effect.gen(function* () {
    const name = input.name.trim();
    if (!name) {
      return yield* Effect.fail(new TrainingApiError({ message: "mesocycle name is required" }));
    }

    const store = yield* MesocycleStore;
    let weeks = input.weeks;
    let daysPerWeek = input.daysPerWeek;
    if (input.templateMesoId) {
      const tmpl = yield* store.getTemplateMesocycle(input.templateMesoId);
      if (!tmpl) {
        return yield* Effect.fail(
          new TrainingApiError({
            message: `template mesocycle not found: ${input.templateMesoId}`,
          }),
        );
      }
      weeks = tmpl.weeks;
      daysPerWeek = tmpl.daysPerWeek;
    }
    if (weeks <= 0 || daysPerWeek <= 0) {
      return yield* Effect.fail(
        new TrainingApiError({ message: "weeks and days per week must be positive" }),
      );
    }

    const id = slugWithTime(name);
    yield* store.createMesocycleWithSessions({
      id,
      name,
      status: input.status,
      weeks,
      daysPerWeek,
      templateMesoId: input.templateMesoId,
    });
    return { id };
  });
