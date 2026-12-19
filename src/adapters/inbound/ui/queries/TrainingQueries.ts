import { Query } from "@effect/ui";
import { TrainingCatalogDto } from "../../../../contracts/catalog.ts";
import { TrainingApiError } from "../../../../contracts/errors.ts";
import { TrainingService } from "../../../../contracts/TrainingService.ts";
import { TodayWorkoutDto } from "../../../../contracts/workout.ts";

export class TodayWorkoutQuery extends Query.Service<TodayWorkoutQuery>()(
  "repledger/TodayWorkoutQuery",
  {
    args: {},
    success: TodayWorkoutDto,
    error: TrainingApiError,
    staleTime: "10 seconds",
  },
) {
  static readonly layer = this.toLayer(
    TrainingService.useSync((training) => () => training.getTodayWorkout()),
  );
}

export class CatalogQuery extends Query.Service<CatalogQuery>()("repledger/CatalogQuery", {
  args: {},
  success: TrainingCatalogDto,
  error: TrainingApiError,
  staleTime: "10 seconds",
}) {
  static readonly layer = this.toLayer(
    TrainingService.useSync((training) => () => training.getCatalog()),
  );
}
