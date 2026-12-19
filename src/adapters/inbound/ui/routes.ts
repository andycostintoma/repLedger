import { Route } from "@effect/ui";

export const AppRoute = Route.union({
  Workout: Route.make("/"),
  Mesos: Route.make("/mesos"),
  Templates: Route.make("/templates"),
  Exercises: Route.make("/exercises"),
  NotFound: Route.make("/*"),
});
export type AppRoute = typeof AppRoute.Type;
