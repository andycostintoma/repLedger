import { Component } from "@effect/ui";
import { Button, Input } from "@effect/ui-kit";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import {
  formatMuscleLabel,
  type MuscleGroup,
  type WorkloadRating,
} from "../../../../domain/index.ts";
import {
  FinishWorkoutCmd,
  LogSetCmd,
  SaveMuscleFeedbackCmd,
  SaveSuggestionCmd,
  WorkoutPageMessage,
} from "../commands/WorkoutCommands.ts";
import { TodayWorkoutQuery } from "../queries/TrainingQueries.ts";

const SetDraft = Schema.Struct({
  loadText: Schema.String,
  reps: Schema.String,
  pain: Schema.String,
});

export const WorkoutPage = Html.component({
  name: "WorkoutPage",
  model: Schema.Struct({
    drafts: Schema.Record(Schema.String, SetDraft),
    error: Schema.NullOr(Schema.String),
    busy: Schema.Boolean,
  }),
  message: WorkoutPageMessage,
  queries: {
    today: { query: TodayWorkoutQuery, args: () => ({}) },
  },
})
  .make({
    init: () => ({ drafts: {}, error: null, busy: false }),
    update: {
      UpdatedSetDraft: ($, { templateExerciseId, field, value }) => {
        const prev = $.model.drafts[templateExerciseId] ?? { loadText: "", reps: "", pain: "" };
        return $.evolve({
          drafts: {
            ...$.model.drafts,
            [templateExerciseId]: { ...prev, [field]: value },
          },
          error: null,
        });
      },
      SubmittedSet: ($, { sessionId, templateExerciseId, setIndex }) => {
        const draft = $.model.drafts[templateExerciseId] ?? { loadText: "", reps: "", pain: "" };
        const repsNum = Number.parseInt(draft.reps, 10);
        const painNum = draft.pain.trim() === "" ? null : Number.parseInt(draft.pain, 10);
        if (draft.loadText.trim() === "" || Number.isNaN(repsNum) || repsNum < 0) {
          return $.evolve({ error: "Enter load and valid non-negative reps." });
        }
        return $.evolve({ busy: true, error: null }).run(
          LogSetCmd.make({
            sessionId,
            templateExerciseId,
            setIndex,
            loadText: draft.loadText.trim(),
            reps: repsNum,
            notes: null,
            pain: painNum !== null && !Number.isNaN(painNum) ? painNum : null,
          }),
        );
      },
      SavedMuscleFeedback: ($, { sessionId, muscle, workload }) =>
        $.evolve({ busy: true, error: null }).run(
          SaveMuscleFeedbackCmd.make({
            sessionId,
            muscle: muscle as MuscleGroup,
            soreness: null,
            pump: null,
            workload: workload as WorkloadRating,
            notes: null,
          }),
        ),
      UpdatedSuggestionStatus: ($, { sessionId, muscle, suggestion, status }) =>
        $.evolve({ busy: true, error: null }).run(
          SaveSuggestionCmd.make({
            sessionId,
            muscle: muscle as MuscleGroup,
            suggestion,
            status,
          }),
        ),
      ClickedFinishWorkout: ($, { sessionId }) =>
        $.evolve({ busy: true, error: null }).run(FinishWorkoutCmd.make({ sessionId })),
      MutationFailed: ($, { message }) => $.evolve({ busy: false, error: message }),
      MutationSucceeded: ($) => $.evolve({ busy: false, error: null }),
    },
    view: (h, model) => {
      const result = h.queries.today;
      if (AsyncResult.isFailure(result)) {
        return h.div
          .class("p-3 rounded-lg bg-red-950/50 border border-red-800 text-xs text-red-300")
          .children("Could not load today's workout. Ensure Postgres is running.");
      }
      if (!AsyncResult.isSuccess(result)) {
        return h.p.class("text-sm text-zinc-400").children("Loading workout…");
      }
      const w = result.value;
      if (!w.sessionId) {
        return h.div
          .class("p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2")
          .children(
            h.h2.class("text-base font-semibold").children(w.name),
            h.p
              .class("text-xs text-zinc-400")
              .children("Create or activate a mesocycle in Mesos to plan today's session."),
          );
      }

      return h.div.class("space-y-4").children(
        model.error !== null &&
          h.div
            .class("p-2.5 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-300")
            .children(model.error),
        h.div
          .class(
            "p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between",
          )
          .children(
            h.div.children(
              h.h2.class("text-base font-semibold").children(w.name),
              h.p
                .class("text-xs text-zinc-400")
                .children(`${w.status}${w.date ? ` • ${w.date}` : ""}`),
            ),
            w.status !== "completed" &&
              Button(h, { props: { disabled: model.busy } })
                .on("click", WorkoutPageMessage.ClickedFinishWorkout({ sessionId: w.sessionId }))
                .class(
                  "px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white cursor-pointer",
                )
                .children("Finish"),
          ),
        h.div.class("space-y-3").children(
          w.exercises.map((ex) => {
            const draft = model.drafts[ex.id] ?? { loadText: "", reps: "", pain: "" };
            const nextIndex = ex.loggedSets.length + 1;
            return h.section
              .key(ex.id)
              .class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2.5")
              .children(
                h.div
                  .class("flex items-start justify-between gap-2")
                  .children(
                    h.div.children(
                      h.h3.class("text-sm font-semibold").children(ex.name),
                      h.p
                        .class("text-xs text-zinc-400")
                        .children(
                          `${formatMuscleLabel(ex.primaryMuscle)} • ${ex.programmedSets} sets (${ex.targetRepRange})`,
                        ),
                    ),
                    h.span
                      .class(
                        "px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-800 text-zinc-300 shrink-0",
                      )
                      .children(ex.method),
                  ),
                ex.loggedSets.length > 0 &&
                  h.div.class("space-y-1").children(
                    ex.loggedSets.map((s) =>
                      h.div
                        .key(String(s.setIndex))
                        .class(
                          "flex items-center justify-between text-xs px-2.5 py-1.5 rounded bg-zinc-950/70 border border-zinc-800/80",
                        )
                        .children(
                          h.span.class("text-zinc-400").children(`Set ${s.setIndex}`),
                          h.span
                            .class("font-mono text-zinc-100")
                            .children(`${s.loadText} × ${s.reps}`),
                        ),
                    ),
                  ),
                h.form
                  .on(
                    "submit",
                    WorkoutPageMessage.SubmittedSet({
                      sessionId: w.sessionId,
                      templateExerciseId: ex.id,
                      setIndex: nextIndex,
                    }),
                  )
                  .class("grid grid-cols-12 gap-1.5 pt-1")
                  .children(
                    Input(h, {
                      props: { value: draft.loadText },
                      onUpdate: ({ value }) =>
                        WorkoutPageMessage.UpdatedSetDraft({
                          templateExerciseId: ex.id,
                          field: "loadText",
                          value,
                        }),
                    })
                      .attr("placeholder", "Load")
                      .class(
                        "col-span-4 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100",
                      ),
                    Input(h, {
                      props: { value: draft.reps },
                      onUpdate: ({ value }) =>
                        WorkoutPageMessage.UpdatedSetDraft({
                          templateExerciseId: ex.id,
                          field: "reps",
                          value,
                        }),
                    })
                      .attr("type", "number")
                      .attr("placeholder", "Reps")
                      .class(
                        "col-span-3 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100",
                      ),
                    Input(h, {
                      props: { value: draft.pain },
                      onUpdate: ({ value }) =>
                        WorkoutPageMessage.UpdatedSetDraft({
                          templateExerciseId: ex.id,
                          field: "pain",
                          value,
                        }),
                    })
                      .attr("type", "number")
                      .attr("placeholder", "Pain")
                      .class(
                        "col-span-2 px-2 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100",
                      ),
                    Button(h, { props: { type: "submit", disabled: model.busy } })
                      .class(
                        "col-span-3 px-2 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white cursor-pointer",
                      )
                      .children(`+ Set ${nextIndex}`),
                  ),
              );
          }),
        ),
        w.volumeFacts.length > 0 &&
          h.section.class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2").children(
            h.h3
              .class("text-xs font-semibold uppercase tracking-wider text-zinc-400")
              .children("Session & Week Volume"),
            h.div.class("space-y-1.5").children(
              w.volumeFacts.map((fact) =>
                h.div
                  .key(fact.muscle)
                  .class(
                    "flex items-center justify-between text-xs py-1 border-b border-zinc-800/60 last:border-0",
                  )
                  .children(
                    h.span.class("text-zinc-200").children(formatMuscleLabel(fact.muscle)),
                    h.span
                      .class("font-mono text-zinc-400")
                      .children(
                        `Sess ${fact.sessionEffectiveSets} (D:${fact.sessionDirectSets} I:${fact.sessionIndirectSets}) • WTD ${fact.weekToDateEffectiveSets}`,
                      ),
                  ),
              ),
            ),
          ),
        w.muscleFeedback.length > 0 &&
          h.section.class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2").children(
            h.h3
              .class("text-xs font-semibold uppercase tracking-wider text-zinc-400")
              .children("Muscle Workload Feedback"),
            h.div.class("space-y-2").children(
              w.muscleFeedback.map((fb) =>
                h.div
                  .key(fb.muscle)
                  .class("flex items-center justify-between gap-2 text-xs")
                  .children(
                    h.span.class("text-zinc-200").children(formatMuscleLabel(fb.muscle)),
                    h.div.class("flex gap-1").children(
                      (["too-low", "good", "too-high"] as const).map((rating) =>
                        Button(h, { props: { disabled: model.busy } })
                          .on(
                            "click",
                            WorkoutPageMessage.SavedMuscleFeedback({
                              sessionId: w.sessionId,
                              muscle: fb.muscle,
                              workload: rating,
                            }),
                          )
                          .class(
                            fb.workload === rating
                              ? "px-2 py-1 rounded bg-blue-600 text-white text-[11px] cursor-pointer"
                              : "px-2 py-1 rounded bg-zinc-800 text-zinc-300 text-[11px] hover:bg-zinc-700 cursor-pointer",
                          )
                          .children(rating),
                      ),
                    ),
                  ),
              ),
            ),
          ),
        w.suggestions.length > 0 &&
          h.section.class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2").children(
            h.h3
              .class("text-xs font-semibold uppercase tracking-wider text-zinc-400")
              .children("Next-Session Suggestions"),
            h.div.class("space-y-2").children(
              w.suggestions.map((sug) =>
                h.div
                  .key(sug.muscle)
                  .class("p-2.5 rounded-lg bg-zinc-950/70 border border-zinc-800 space-y-1.5")
                  .children(
                    h.p.class("text-xs text-zinc-200").children(sug.suggestion),
                    h.div.class("flex items-center justify-between text-[11px]").children(
                      h.span.class("text-zinc-500").children(`Status: ${sug.status}`),
                      h.div.class("flex gap-1.5").children(
                        Button(h, {})
                          .on(
                            "click",
                            WorkoutPageMessage.UpdatedSuggestionStatus({
                              sessionId: w.sessionId,
                              muscle: sug.muscle,
                              suggestion: sug.suggestion,
                              status: "accepted",
                            }),
                          )
                          .class("px-2 py-0.5 rounded bg-emerald-700 text-white cursor-pointer")
                          .children("Accept"),
                        Button(h, {})
                          .on(
                            "click",
                            WorkoutPageMessage.UpdatedSuggestionStatus({
                              sessionId: w.sessionId,
                              muscle: sug.muscle,
                              suggestion: sug.suggestion,
                              status: "ignored",
                            }),
                          )
                          .class("px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 cursor-pointer")
                          .children("Ignore"),
                      ),
                    ),
                  ),
              ),
            ),
          ),
      );
    },
  })
  .pipe(
    Component.provide(TodayWorkoutQuery.layer),
    Component.provide(LogSetCmd.layer),
    Component.provide(SaveMuscleFeedbackCmd.layer),
    Component.provide(SaveSuggestionCmd.layer),
    Component.provide(FinishWorkoutCmd.layer),
  );
