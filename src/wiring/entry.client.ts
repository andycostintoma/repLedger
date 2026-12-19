import { Router } from "@effect/ui";
import { BrowserRouter, HtmlHydrate } from "@effect/ui/html";
import { Effect, Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { App } from "../adapters/inbound/ui/App.ts";
import { AppRoute } from "../adapters/inbound/ui/routes.ts";
import { TrainingService } from "../contracts/TrainingService.ts";

const Main = Layer.effectDiscard(
  Effect.gen(function* () {
    const root = yield* HtmlHydrate.hydrateEffect(
      App,
      Router.props(AppRoute),
      document.getElementById("app")!,
      JSON.parse(document.getElementById("state")!.textContent!),
    );
    yield* root.adopted;
  }),
).pipe(
  Layer.provide([
    BrowserRouter.layer({ routes: AppRoute }),
    TrainingService.layerHttp.pipe(Layer.provide(FetchHttpClient.layer)),
  ]),
);

Layer.launch(Main).pipe(Effect.runFork);
