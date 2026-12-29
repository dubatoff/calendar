import "./style.css";
import "./dear-darling.css";
import { mountNewYear } from "./new-year.mjs";
import { mountDearDarling } from "./dear-darling.mjs";

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = '<main id="dear-darling" aria-label="Dear Darling"></main>';

const scene = await mountDearDarling(
  document.querySelector<HTMLElement>("#dear-darling")!,
  { title: "Dear...", newYearLayout: true },
);

(scene as unknown as { setPreviewSeason(season: "spring" | "summer" | "autumn" | "winter" | null): void })
  .setPreviewSeason(null);

const holiday = mountNewYear({ onDateChange: () => scene.refreshDate() });
if (import.meta.hot) import.meta.hot.dispose(() => { holiday.destroy(); scene.destroy(); });
