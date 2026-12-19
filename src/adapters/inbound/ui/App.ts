import { Head, Router, UiSchema } from "@effect/ui";
import { NavigationLinks } from "@effect/ui-kit";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { ExercisesPage } from "./pages/ExercisesPage.ts";
import { MesosPage } from "./pages/MesosPage.ts";
import { TemplatesPage } from "./pages/TemplatesPage.ts";
import { WorkoutPage } from "./pages/WorkoutPage.ts";
import { AppRoute } from "./routes.ts";

export const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
});

const routeTitle = (route: AppRoute): string =>
  AppRoute.match(route, {
    Workout: () => "Workout | repLedger",
    Mesos: () => "Mesos | repLedger",
    Templates: () => "Templates | repLedger",
    Exercises: () => "Exercises | repLedger",
    NotFound: () => "Not Found | repLedger",
  });

const navLinks = (route: AppRoute) => [
  { label: "Workout", href: AppRoute.Workout.href(), active: route._tag === "Workout" },
  { label: "Mesos", href: AppRoute.Mesos.href(), active: route._tag === "Mesos" },
  { label: "Templates", href: AppRoute.Templates.href(), active: route._tag === "Templates" },
  { label: "Exercises", href: AppRoute.Exercises.href(), active: route._tag === "Exercises" },
];

export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: AppMessage,
}).make({
  init: ($) => ({ route: $.props.route }),
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route })),
  ],
  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route }),
  },
  head: ({ model }) => [Head.title(routeTitle(model.route))],
  view: (h, model) =>
    h.div.class("min-h-dvh flex flex-col max-w-md mx-auto bg-zinc-950 text-zinc-100").children(
      h.header
        .class("px-4 py-3 border-b border-zinc-800 flex items-center justify-between")
        .children(
          h.h1.class("text-base font-semibold tracking-tight").children("repLedger"),
          h.span.class("text-xs text-zinc-500").children("Effect + Vite+"),
        ),
      h.main.class("flex-1 p-4").children(
        AppRoute.match(model.route, {
          Workout: () => WorkoutPage(h, {}),
          Mesos: () => MesosPage(h, {}),
          Templates: () => TemplatesPage(h, {}),
          Exercises: () => ExercisesPage(h, {}),
          NotFound: () => h.p.class("text-sm text-red-400").children("Page not found"),
        }),
      ),
      NavigationLinks(h, {
        view: (navigationLinks) =>
          navigationLinks
            .root(h.nav.class("border-t border-zinc-800 px-2 py-2").attr("aria-label", "Main"))
            .children(
              navigationLinks.list(h.ul.class("grid grid-cols-4 gap-1 list-none")).children(
                navLinks(model.route).map(({ active, href, label }) =>
                  navigationLinks.item(h.li.key(label)).children(
                    navigationLinks
                      .link({
                        element: h.a
                          .attr("href", href)
                          .class(
                            "block text-center text-xs font-medium py-2 rounded-md text-zinc-400 hover:text-zinc-100 data-active:bg-zinc-800 data-active:text-zinc-100",
                          ),
                        active,
                      })
                      .children(label),
                  ),
                ),
              ),
            ),
      }),
    ),
});
