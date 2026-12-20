export type BgLayerKey = "aurora" | "blueprint" | "contour" | "gol";

export interface BgSettings {
  aurora: boolean;
  blueprint: boolean;
  contour: boolean;
  gol: boolean;
  centerFade: boolean;
  live2d: boolean;
}

export const BG_SETTINGS_KEY = "yzk-bg-settings-v1";
export const BG_SETTINGS_EVENT = "bg-settings-change";

export const DEFAULT_BG_SETTINGS: BgSettings = {
  aurora: false,
  blueprint: false,
  contour: false,
  gol: true,
  centerFade: true,
  live2d: true,
};

export function loadBgSettings(): BgSettings {
  try {
    const raw = localStorage.getItem(BG_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_BG_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<BgSettings>;
    return {
      aurora:
        typeof parsed.aurora === "boolean"
          ? parsed.aurora
          : DEFAULT_BG_SETTINGS.aurora,
      blueprint:
        typeof parsed.blueprint === "boolean"
          ? parsed.blueprint
          : DEFAULT_BG_SETTINGS.blueprint,
      contour:
        typeof parsed.contour === "boolean"
          ? parsed.contour
          : DEFAULT_BG_SETTINGS.contour,
      gol:
        typeof parsed.gol === "boolean" ? parsed.gol : DEFAULT_BG_SETTINGS.gol,
      centerFade:
        typeof parsed.centerFade === "boolean"
          ? parsed.centerFade
          : DEFAULT_BG_SETTINGS.centerFade,
      live2d:
        typeof parsed.live2d === "boolean"
          ? parsed.live2d
          : DEFAULT_BG_SETTINGS.live2d,
    };
  } catch {
    return { ...DEFAULT_BG_SETTINGS };
  }
}

export function saveBgSettings(next: BgSettings): void {
  try {
    localStorage.setItem(BG_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // 隐私模式等受限环境下跳过持久化，但仍允许当次会话实时生效
  }
  document.dispatchEvent(
    new CustomEvent<BgSettings>(BG_SETTINGS_EVENT, { detail: next })
  );
}
