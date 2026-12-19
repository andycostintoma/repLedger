import { Command, UiSchema } from "@effect/ui";
import { Effect, Schema } from "effect";
import { CreateTemplateMesocycleInput } from "../../../../contracts/mesocycle.ts";
import { TrainingService } from "../../../../contracts/TrainingService.ts";
import { CatalogQuery } from "../queries/TrainingQueries.ts";

export const TemplatesPageMessage = UiSchema.TaggedEnum({
  UpdatedField: {
    field: Schema.Literals(["name", "category", "frequency", "gender", "weeks", "daysPerWeek"]),
    value: Schema.String,
  },
  SubmittedCreate: {},
  MutationFailed: { message: Schema.String },
  MutationSucceeded: {},
});

export class CreateTemplateCmd extends Command.Service<CreateTemplateCmd>()(
  "repledger/CreateTemplateMesocycle",
  { args: CreateTemplateMesocycleInput.fields, success: TemplatesPageMessage },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.createTemplateMesocycle(input).pipe(
          Effect.tap(() => CatalogQuery.invalidate()),
          Effect.as(TemplatesPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(TemplatesPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}
