import { Command, UiSchema } from "@effect/ui";
import { Effect, Schema } from "effect";
import { CreateMesocycleInput } from "../../../../contracts/mesocycle.ts";
import { TrainingService } from "../../../../contracts/TrainingService.ts";
import { CatalogQuery, TodayWorkoutQuery } from "../queries/TrainingQueries.ts";

export const MesosPageMessage = UiSchema.TaggedEnum({
  UpdatedField: {
    field: Schema.Literals(["name", "weeks", "daysPerWeek"]),
    value: Schema.String,
  },
  UpdatedStatus: { status: Schema.Literals(["current", "planned"]) },
  SubmittedCreate: {},
  MutationFailed: { message: Schema.String },
  MutationSucceeded: {},
});

export class CreateMesocycleCmd extends Command.Service<CreateMesocycleCmd>()(
  "repledger/CreateMesocycle",
  { args: CreateMesocycleInput.fields, success: MesosPageMessage },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.createMesocycle(input).pipe(
          Effect.tap(() => Effect.all([CatalogQuery.invalidate(), TodayWorkoutQuery.invalidate()])),
          Effect.as(MesosPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(MesosPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}
