import { Component } from "@effect/ui";
import { Button, Input } from "@effect/ui-kit";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { CreateMesocycleCmd, MesosPageMessage } from "../commands/MesosCommands.ts";
import { CatalogQuery } from "../queries/TrainingQueries.ts";

export const MesosPage = Html.component({
  name: "MesosPage",
  model: Schema.Struct({
    name: Schema.String,
    weeks: Schema.String,
    daysPerWeek: Schema.String,
    status: Schema.Literals(["current", "planned"]),
    busy: Schema.Boolean,
    error: Schema.NullOr(Schema.String),
  }),
  message: MesosPageMessage,
  queries: {
    catalog: { query: CatalogQuery, args: () => ({}) },
  },
})
  .make({
    init: () => ({
      name: "",
      weeks: "4",
      daysPerWeek: "4",
      status: "current" as const,
      busy: false,
      error: null,
    }),
    update: {
      UpdatedField: ($, { field, value }) => $.evolve({ [field]: value, error: null }),
      UpdatedStatus: ($, { status }) => $.evolve({ status, error: null }),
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
          CreateMesocycleCmd.make({
            name: $.model.name.trim(),
            weeks,
            daysPerWeek,
            status: $.model.status,
            templateMesoId: null,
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
          .on("submit", MesosPageMessage.SubmittedCreate())
          .class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2.5")
          .children(
            h.h2.class("text-sm font-semibold").children("New Mesocycle"),
            Input(h, {
              props: { value: model.name },
              onUpdate: ({ value }) => MesosPageMessage.UpdatedField({ field: "name", value }),
            })
              .attr("placeholder", "Mesocycle name")
              .class("w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
            h.div.class("grid grid-cols-2 gap-2").children(
              Input(h, {
                props: { value: model.weeks },
                onUpdate: ({ value }) => MesosPageMessage.UpdatedField({ field: "weeks", value }),
              })
                .attr("type", "number")
                .attr("placeholder", "Weeks")
                .class("px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
              Input(h, {
                props: { value: model.daysPerWeek },
                onUpdate: ({ value }) =>
                  MesosPageMessage.UpdatedField({ field: "daysPerWeek", value }),
              })
                .attr("type", "number")
                .attr("placeholder", "Days / week")
                .class("px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs"),
            ),
            h.div.class("flex items-center justify-between gap-2").children(
              h.div.class("flex gap-1.5").children(
                (["current", "planned"] as const).map((status) =>
                  Button(h, {})
                    .on("click", MesosPageMessage.UpdatedStatus({ status }))
                    .class(
                      model.status === status
                        ? "px-2.5 py-1 rounded bg-blue-600 text-white text-xs cursor-pointer"
                        : "px-2.5 py-1 rounded bg-zinc-800 text-zinc-300 text-xs cursor-pointer",
                    )
                    .children(status),
                ),
              ),
              Button(h, { props: { type: "submit", disabled: model.busy } })
                .class(
                  "px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white cursor-pointer",
                )
                .children("Create Meso"),
            ),
          ),
        AsyncResult.isFailure(result) &&
          h.p.class("text-xs text-red-400").children("Failed to load mesocycles."),
        AsyncResult.isSuccess(result) &&
          h.div.class("space-y-3").children(
            result.value.mesocycles.length === 0
              ? h.p.class("text-xs text-zinc-400").children("No mesocycles yet.")
              : result.value.mesocycles.map((meso) =>
                  h.section
                    .key(meso.id)
                    .class("p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2")
                    .children(
                      h.div
                        .class("flex items-center justify-between")
                        .children(
                          h.h3.class("text-sm font-semibold").children(meso.name),
                          h.span
                            .class("px-2 py-0.5 rounded text-[11px] bg-zinc-800 text-zinc-300")
                            .children(meso.status),
                        ),
                      h.p
                        .class("text-xs text-zinc-400")
                        .children(
                          `${meso.weeks}w × ${meso.daysPerWeek}d/wk • ${meso.sessionCount} sessions`,
                        ),
                      meso.sessions.length > 0 &&
                        h.div.class("space-y-1 pt-1").children(
                          meso.sessions.slice(0, 8).map((s) =>
                            h.div
                              .key(s.id)
                              .class(
                                "flex items-center justify-between text-xs px-2.5 py-1.5 rounded bg-zinc-950/70 border border-zinc-800/70",
                              )
                              .children(
                                h.span
                                  .class("text-zinc-200")
                                  .children(
                                    `${s.weekNumber ? `W${s.weekNumber}` : ""}${s.dayNumber ? `D${s.dayNumber} ` : ""}${s.name}`,
                                  ),
                                h.span
                                  .class("text-zinc-400 font-mono")
                                  .children(`${s.status} • ${s.totalSets} sets`),
                              ),
                          ),
                        ),
                    ),
                ),
          ),
      );
    },
  })
  .pipe(Component.provide(CatalogQuery.layer), Component.provide(CreateMesocycleCmd.layer));
