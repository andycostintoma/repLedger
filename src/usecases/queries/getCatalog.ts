import { Effect } from "effect";
import { CatalogReader, type TrainingCatalogDto } from "../../contracts/catalog.ts";
import type { TrainingApiError } from "../../contracts/errors.ts";

export const getCatalog = (): Effect.Effect<TrainingCatalogDto, TrainingApiError, CatalogReader> =>
  CatalogReader.use((reader) => reader.getCatalog());
