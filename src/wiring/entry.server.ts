/// <reference types="@effect/ui/html/HtmlServerViteDocument" />
import { layerHttp } from "@effect/ui/html/HtmlServerHttp";
import { Layer } from "effect";
import { document } from "virtual:@effect/ui/document";
import { TrainingApiLive } from "../adapters/inbound/http/TrainingApiLive.ts";
import { App } from "../adapters/inbound/ui/App.ts";
import { AppRoute } from "../adapters/inbound/ui/routes.ts";
import { ServerBackendLive } from "./ServerLive.ts";

export default Layer.mergeAll(
  TrainingApiLive,
  layerHttp(App, {
    routes: AppRoute,
    budget: "300 millis",
    document,
  }),
).pipe(Layer.provide(ServerBackendLive));

export const prerender = [AppRoute.Workout.href()];
