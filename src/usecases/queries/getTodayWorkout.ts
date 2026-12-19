import { Effect } from "effect";
import type { TrainingApiError } from "../../contracts/errors.ts";
import { type TodayWorkoutDto, WorkoutReader } from "../../contracts/workout.ts";

export const getTodayWorkout = (): Effect.Effect<
  TodayWorkoutDto,
  TrainingApiError,
  WorkoutReader
> => WorkoutReader.use((reader) => reader.getTodayWorkout());
