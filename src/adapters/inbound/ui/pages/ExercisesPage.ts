import { Component } from "@effect/ui";
import { Button, Input } from "@effect/ui-kit";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import {
  COARSE_COEFFICIENTS,
  formatMuscleLabel,
  MuscleGroup,
  suggestExerciseFamilyId,
} from "../../../../domain/index.ts";
import {
  CreateExerciseCmd,
  ExercisesPageMessage,
  RenameExerciseCmd,
  UpdateCoefficientsCmd,
} from "../commands/ExercisesCommands.ts";
import { CatalogQuery } from "../queries/TrainingQueries.ts";

export const ExercisesPage = Html.component({
  name: "ExercisesPage",
  model: Schema.Struct({
    search: Schema.String,
    newName: Schema.String,
    newEquipment: Schema.String,
    newPrimary: MuscleGroup,
    editingId: Schema.NullOr(Schema.String),
    editName: Schema.String,
    editFamilyId: Schema.NullOr(Schema.String),
    editCoefficients: Schema.Record(Schema.String, Schema.Number),
    busy: Schema.Boolean,
    error: Schema.NullOr(Schema.String),
  }),
  message: ExercisesPageMessage,
  queries: {
    catalog: { query: CatalogQuery, args: () => ({}) },
  },
})
  .make({
    init: () => ({
      search: "",
      newName: "",
      newEquipment: "machine",
      newPrimary: "chest" as MuscleGroup,
      editingId: null,
      editName: "",
      editFamilyId: null,
      editCoefficients: {},
      busy: false,
      error: null,
    }),
    update: {
      UpdatedSearch: ($, { value }) => $.evolve({ search: value }),
      UpdatedNewName: ($, { value }) => $.evolve({ newName: value, error: null }),
      UpdatedNewEquipment: ($, { value }) => $.evolve({ newEquipment: value, error: null }),
      SelectedNewPrimary: ($, { muscle }) => $.evolve({ newPrimary: muscle, error: null }),
      SubmittedCreate: ($) => {
        const name = $.model.newName.trim();
        if (!name) {
          return $.evolve({ error: "Exercise name is required." });
        }
        const equipment = $.model.newEquipment.trim() || "unknown";
        const familyId = suggestExerciseFamilyId(name, equipment);
        return $.evolve({ busy: true, error: null }).run(
          CreateExerciseCmd.make({
            name,
            primaryMuscle: $.model.newPrimary,
            equipment,
            familyId,
            coefficients: [{ muscle: $.model.newPrimary, coefficient: 1 }],
          }),
        );
      },
      OpenedEditor: ($, { exerciseId, name, familyId, coefficients }) =>
        $.evolve({
          editingId: exerciseId,
          editName: name,
          editFamilyId: familyId,
          editCoefficients: coefficients,
          error: null,
        }),
      ClosedEditor: ($) => $.evolve({ editingId: null, error: null }),
      UpdatedEditName: ($, { value }) => $.evolve({ editName: value, error: null }),
      SetEditCoefficient: ($, { muscle, coefficient }) => ({
        ...$.model,
        editCoefficients: {
          ...$.model.editCoefficients,
          [muscle]: coefficient,
        },
        error: null,
      }),
      SubmittedRename: ($) => {
        if (!$.model.editingId || !$.model.editName.trim()) {
          return $.evolve({ error: "Exercise name is required." });
        }
        return $.evolve({ busy: true, error: null }).run(
          RenameExerciseCmd.make({
            exerciseId: $.model.editingId,
            name: $.model.editName.trim(),
          }),
        );
      },
      SubmittedCoefficients: ($) => {
        if (!$.model.editingId) {
          return $.model;
        }
        const coefficients = Object.entries($.model.editCoefficients).flatMap(
          ([muscle, coefficient]) => (coefficient > 0 ? [{ muscle, coefficient }] : []),
        );
        return $.evolve({ busy: true, error: null }).run(
          UpdateCoefficientsCmd.make({
            exerciseId: $.model.editingId,
            familyId: $.model.editFamilyId,
            coefficients,
          }),
        );
      },
      MutationFailed: ($, { message }) => $.evolve({ busy: false, error: message }),
      MutationSucceeded: ($) => $.evolve({ busy: false, error: null, newName: "" }),
    },
    view: (h, model) => {
      const result = h.queries.catalog;
      const searchLower = model.search.trim().toLowerCase();

      return h.div.class("space-y-4").children(
        model.error !== null &&
          h.div
            .class("p-2.5 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-300")
            .children(model.error),
        h.form
          .on("submit", ExercisesPageMessage.SubmittedCreate())
          .class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2.5")
          .children(
            h.h2.class("text-sm font-semibold").children("Add Exercise"),
            Input(h, {
              props: { value: model.newName },
              onUpdate: ({ value }) => ExercisesPageMessage.UpdatedNewName({ value }),
            })
              .attr("placeholder", "Exercise name")
              .class("w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
            h.div.class("grid grid-cols-2 gap-2").children(
              Input(h, {
                props: { value: model.newEquipment },
                onUpdate: ({ value }) => ExercisesPageMessage.UpdatedNewEquipment({ value }),
              })
                .attr("placeholder", "Equipment")
                .class("px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
              Button(h, { props: { type: "submit", disabled: model.busy } })
                .class(
                  "py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white cursor-pointer",
                )
                .children("Add Exercise"),
            ),
          ),
        Input(h, {
          props: { value: model.search },
          onUpdate: ({ value }) => ExercisesPageMessage.UpdatedSearch({ value }),
        })
          .attr("type", "search")
          .attr("placeholder", "Filter exercises…")
          .class("w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs"),
        AsyncResult.isFailure(result) &&
          h.p.class("text-xs text-red-400").children("Failed to load exercises."),
        AsyncResult.isSuccess(result) &&
          h.div.class("space-y-2.5").children(
            result.value.exercises
              .filter((ex) => !searchLower || ex.name.toLowerCase().includes(searchLower))
              .map((ex) => {
                const isEditing = model.editingId === ex.id;
                const coeffRecord: Record<string, number> = {};
                for (const c of ex.muscleCoefficients) {
                  coeffRecord[c.muscle] = c.coefficient;
                }
                return h.section
                  .key(ex.id)
                  .class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2")
                  .children(
                    h.div.class("flex items-start justify-between gap-2").children(
                      h.div.children(
                        h.h3.class("text-sm font-semibold").children(ex.name),
                        h.p
                          .class("text-xs text-zinc-400")
                          .children(
                            `${formatMuscleLabel(ex.primaryMuscle)} • ${ex.equipment}${ex.familyId ? ` • ${ex.familyId}` : ""}`,
                          ),
                      ),
                      Button(h, {})
                        .on(
                          "click",
                          isEditing
                            ? ExercisesPageMessage.ClosedEditor()
                            : ExercisesPageMessage.OpenedEditor({
                                exerciseId: ex.id,
                                name: ex.name,
                                familyId: ex.familyId,
                                coefficients: coeffRecord,
                              }),
                        )
                        .class(
                          "px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[11px] text-zinc-200 cursor-pointer shrink-0",
                        )
                        .children(isEditing ? "Close" : "Edit"),
                    ),
                    h.div.class("flex flex-wrap gap-1").children(
                      ex.muscleCoefficients.map((c) =>
                        h.span
                          .key(c.muscle)
                          .class(
                            "px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300",
                          )
                          .children(`${formatMuscleLabel(c.muscle)} ${c.coefficient}`),
                      ),
                    ),
                    isEditing &&
                      h.div.class("pt-2 border-t border-zinc-800 space-y-2.5").children(
                        h.form
                          .on("submit", ExercisesPageMessage.SubmittedRename())
                          .class("flex gap-2")
                          .children(
                            Input(h, {
                              props: { value: model.editName },
                              onUpdate: ({ value }) =>
                                ExercisesPageMessage.UpdatedEditName({ value }),
                            }).class(
                              "flex-1 px-2.5 py-1.5 rounded bg-zinc-950 border border-zinc-800 text-xs",
                            ),
                            Button(h, { props: { type: "submit", disabled: model.busy } })
                              .class(
                                "px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-100 cursor-pointer",
                              )
                              .children("Rename"),
                          ),
                        h.div.class("space-y-1.5 max-h-60 overflow-y-auto pr-1").children(
                          result.value.muscleGroups.map((muscle) => {
                            const current = model.editCoefficients[muscle] ?? 0;
                            return h.div
                              .key(muscle)
                              .class("flex items-center justify-between gap-2 text-xs")
                              .children(
                                h.span.class("text-zinc-300").children(formatMuscleLabel(muscle)),
                                h.div.class("flex gap-1").children(
                                  COARSE_COEFFICIENTS.map((coeff) =>
                                    Button(h, {})
                                      .on(
                                        "click",
                                        ExercisesPageMessage.SetEditCoefficient({
                                          muscle,
                                          coefficient: coeff,
                                        }),
                                      )
                                      .class(
                                        current === coeff
                                          ? "px-2 py-0.5 rounded bg-blue-600 text-white text-[11px] cursor-pointer"
                                          : "px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[11px] cursor-pointer",
                                      )
                                      .children(String(coeff)),
                                  ),
                                ),
                              );
                          }),
                        ),
                        Button(h, { props: { disabled: model.busy } })
                          .on("click", ExercisesPageMessage.SubmittedCoefficients())
                          .class(
                            "w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white cursor-pointer",
                          )
                          .children("Save Coefficients"),
                      ),
                  );
              }),
          ),
      );
    },
  })
  .pipe(
    Component.provide(CatalogQuery.layer),
    Component.provide(CreateExerciseCmd.layer),
    Component.provide(RenameExerciseCmd.layer),
    Component.provide(UpdateCoefficientsCmd.layer),
  );
