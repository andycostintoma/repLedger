import { Command, UiSchema } from "@effect/ui";
import { Effect, Schema } from "effect";
import {
  CreateExerciseInput,
  UpdateExerciseCoefficientsInput,
  UpdateExerciseNameInput,
} from "../../../../contracts/exercise.ts";
import { TrainingService } from "../../../../contracts/TrainingService.ts";
import { MuscleGroup } from "../../../../domain/index.ts";
import { CatalogQuery } from "../queries/TrainingQueries.ts";

export const ExercisesPageMessage = UiSchema.TaggedEnum({
  UpdatedSearch: { value: Schema.String },
  UpdatedNewName: { value: Schema.String },
  UpdatedNewEquipment: { value: Schema.String },
  SelectedNewPrimary: { muscle: MuscleGroup },
  SubmittedCreate: {},
  OpenedEditor: {
    exerciseId: Schema.String,
    name: Schema.String,
    familyId: Schema.NullOr(Schema.String),
    coefficients: Schema.Record(Schema.String, Schema.Number),
  },
  ClosedEditor: {},
  UpdatedEditName: { value: Schema.String },
  SetEditCoefficient: { muscle: MuscleGroup, coefficient: Schema.Number },
  SubmittedRename: {},
  SubmittedCoefficients: {},
  MutationFailed: { message: Schema.String },
  MutationSucceeded: {},
});

export class CreateExerciseCmd extends Command.Service<CreateExerciseCmd>()(
  "repledger/CreateExercise",
  { args: CreateExerciseInput.fields, success: ExercisesPageMessage },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.createExercise(input).pipe(
          Effect.tap(() => CatalogQuery.invalidate()),
          Effect.as(ExercisesPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(ExercisesPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}

export class RenameExerciseCmd extends Command.Service<RenameExerciseCmd>()(
  "repledger/RenameExercise",
  { args: UpdateExerciseNameInput.fields, success: ExercisesPageMessage },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.updateExerciseName(input).pipe(
          Effect.tap(() => CatalogQuery.invalidate()),
          Effect.as(ExercisesPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(ExercisesPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}

export class UpdateCoefficientsCmd extends Command.Service<UpdateCoefficientsCmd>()(
  "repledger/UpdateExerciseCoefficients",
  { args: UpdateExerciseCoefficientsInput.fields, success: ExercisesPageMessage },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync(
      (t) => (input) =>
        t.updateExerciseCoefficients(input).pipe(
          Effect.tap(() => CatalogQuery.invalidate()),
          Effect.as(ExercisesPageMessage.MutationSucceeded()),
          Effect.catch((err) =>
            Effect.succeed(ExercisesPageMessage.MutationFailed({ message: err.message })),
          ),
        ),
    ),
  );
}
