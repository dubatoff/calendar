import "./style.css";
import "./dear-darling.css";
import { mountDearDarling } from "./dear-darling.mjs";

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = '<main id="dear-darling" aria-label="Dear Darling"></main>';

const scene = await mountDearDarling(
  document.querySelector<HTMLElement>("#dear-darling")!,
  { title: "Dear..." },
);

(scene as unknown as { setPreviewSeason(season: "spring" | "summer" | "autumn" | "winter" | null): void })
  .setPreviewSeason(null);

if (import.meta.hot) import.meta.hot.dispose(() => scene.destroy());
