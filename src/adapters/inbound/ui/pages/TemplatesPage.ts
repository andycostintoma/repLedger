import { Component } from "@effect/ui";
import { Button, Input } from "@effect/ui-kit";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { CreateTemplateCmd, TemplatesPageMessage } from "../commands/TemplatesCommands.ts";
import { CatalogQuery } from "../queries/TrainingQueries.ts";

export const TemplatesPage = Html.component({
  name: "TemplatesPage",
  model: Schema.Struct({
    name: Schema.String,
    category: Schema.String,
    frequency: Schema.String,
    gender: Schema.String,
    weeks: Schema.String,
    daysPerWeek: Schema.String,
    busy: Schema.Boolean,
    error: Schema.NullOr(Schema.String),
  }),
  message: TemplatesPageMessage,
  queries: {
    catalog: { query: CatalogQuery, args: () => ({}) },
  },
})
  .make({
    init: () => ({
      name: "",
      category: "Hypertrophy",
      frequency: "4x/wk",
      gender: "unisex",
      weeks: "4",
      daysPerWeek: "4",
      busy: false,
      error: null,
    }),
    update: {
      UpdatedField: ($, { field, value }) => $.evolve({ [field]: value, error: null }),
      SubmittedCreate: ($) => {
        const weeks = Number.parseInt($.model.weeks, 10);
        const daysPerWeek = Number.parseInt($.model.daysPerWeek, 10);
        if (
          !$.model.name.trim() ||
          Number.isNaN(weeks) ||
          weeks <= 0 ||
          Number.isNaN(daysPerWeek) ||
          daysPerWeek <= 0
        ) {
          return $.evolve({ error: "Enter a name, positive weeks, and positive days/week." });
        }
        return $.evolve({ busy: true, error: null }).run(
          CreateTemplateCmd.make({
            name: $.model.name.trim(),
            category: $.model.category.trim() || "Hypertrophy",
            frequency: $.model.frequency.trim() || `${daysPerWeek}x/wk`,
            gender: $.model.gender.trim() || "unisex",
            weeks,
            daysPerWeek,
          }),
        );
      },
      MutationFailed: ($, { message }) => $.evolve({ busy: false, error: message }),
      MutationSucceeded: ($) => $.evolve({ busy: false, error: null, name: "" }),
    },
    view: (h, model) => {
      const result = h.queries.catalog;
      return h.div.class("space-y-4").children(
        model.error !== null &&
          h.div
            .class("p-2.5 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-300")
            .children(model.error),
        h.form
          .on("submit", TemplatesPageMessage.SubmittedCreate())
          .class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2.5")
          .children(
            h.h2.class("text-sm font-semibold").children("New Template Mesocycle"),
            Input(h, {
              props: { value: model.name },
              onUpdate: ({ value }) => TemplatesPageMessage.UpdatedField({ field: "name", value }),
            })
              .attr("placeholder", "Template name")
              .class("w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
            h.div.class("grid grid-cols-3 gap-2").children(
              Input(h, {
                props: { value: model.category },
                onUpdate: ({ value }) =>
                  TemplatesPageMessage.UpdatedField({ field: "category", value }),
              })
                .attr("placeholder", "Category")
                .class("px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
              Input(h, {
                props: { value: model.weeks },
                onUpdate: ({ value }) =>
                  TemplatesPageMessage.UpdatedField({ field: "weeks", value }),
              })
                .attr("type", "number")
                .attr("placeholder", "Weeks")
                .class("px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
              Input(h, {
                props: { value: model.daysPerWeek },
                onUpdate: ({ value }) =>
                  TemplatesPageMessage.UpdatedField({ field: "daysPerWeek", value }),
              })
                .attr("type", "number")
                .attr("placeholder", "Days")
                .class("px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
            ),
            Button(h, { props: { type: "submit", disabled: model.busy } })
              .class(
                "w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white cursor-pointer",
              )
              .children("Create Template"),
          ),
        AsyncResult.isFailure(result) &&
          h.p.class("text-xs text-red-400").children("Failed to load templates."),
        AsyncResult.isSuccess(result) &&
          h.div.class("space-y-2.5").children(
            result.value.templateMesocycles.length === 0
              ? h.p.class("text-xs text-zinc-400").children("No template mesocycles yet.")
              : result.value.templateMesocycles.map((tmpl) =>
                  h.div
                    .key(tmpl.id)
                    .class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1")
                    .children(
                      h.div
                        .class("flex items-center justify-between")
                        .children(
                          h.h3.class("text-sm font-semibold").children(tmpl.name),
                          h.span
                            .class("text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300")
                            .children(tmpl.category),
                        ),
                      h.p
                        .class("text-xs text-zinc-400")
                        .children(
                          `${tmpl.weeks}w × ${tmpl.daysPerWeek}d/wk • ${tmpl.frequency} • ${tmpl.gender}`,
                        ),
                    ),
                ),
          ),
      );
    },
  })
  .pipe(Component.provide(CatalogQuery.layer), Component.provide(CreateTemplateCmd.layer));
