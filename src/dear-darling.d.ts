declare module "*.mjs" {
  export type DearDarlingScene = {
    refreshDate(): void;
    diagnostics(): Record<string, unknown>;
    destroy(): void;
  };
  export function mountNewYear(options?: { onDateChange?: () => void }): { refresh(): void; destroy(): void };
  export function mountDearDarling(root: HTMLElement, options?: Record<string, unknown>): Promise<DearDarlingScene>;
}
