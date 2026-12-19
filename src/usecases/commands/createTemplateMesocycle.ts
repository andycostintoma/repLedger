import { Effect } from "effect";
import { TrainingApiError } from "../../contracts/errors.ts";
import type { IdResponse } from "../../contracts/exercise.ts";
import { type CreateTemplateMesocycleInput, MesocycleStore } from "../../contracts/mesocycle.ts";
import { slugWithTime } from "../helpers.ts";

export const createTemplateMesocycle = (
  input: CreateTemplateMesocycleInput,
): Effect.Effect<IdResponse, TrainingApiError, MesocycleStore> =>
  Effect.gen(function* () {
    const name = input.name.trim();
    if (!name) {
      return yield* Effect.fail(new TrainingApiError({ message: "template name is required" }));
    }
    if (input.weeks <= 0 || input.daysPerWeek <= 0) {
      return yield* Effect.fail(
        new TrainingApiError({ message: "weeks and days per week must be positive" }),
      );
    }

    const store = yield* MesocycleStore;
    const id = slugWithTime(name);
    yield* store.createTemplateMesocycle({
      id,
      name,
      category: input.category,
      frequency: input.frequency,
      gender: input.gender,
      weeks: input.weeks,
      daysPerWeek: input.daysPerWeek,
    });
    return { id };
  });
