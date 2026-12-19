import { Schema } from "effect";

export class TrainingApiError extends Schema.TaggedError<TrainingApiError>()("TrainingApiError", {
  message: Schema.String,
}) {}
