import { Option } from "effect";
import { TrainingApiError } from "../../../contracts/errors.ts";
import type { TrainingMethod, WorkloadRating } from "../../../domain/index.ts";

export const toApiError = (err: unknown): TrainingApiError =>
  err instanceof TrainingApiError
    ? err
    : new TrainingApiError({ message: err instanceof Error ? err.message : String(err) });

export const asMethod = (value: string): TrainingMethod =>
  value === "myo-match" ? "myo-match" : "regular";

export const asWorkload = (value: string | null): WorkloadRating | null =>
  value === "too-low" || value === "good" || value === "too-high" ? value : null;

export const formatDate = (opt: Option.Option<Date>): string | null =>
  Option.match(opt, {
    onNone: () => null,
    onSome: (d) => d.toISOString().slice(0, 10),
  });
