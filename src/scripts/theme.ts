const THEME_KEY = "theme";
const LIGHT = "light";
const DARK = "dark";

function getPreferredTheme(): string {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored) return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? DARK
    : LIGHT;
}

// Reuse the value already set by the inline FOUC-prevention script if available.
let themeValue: string =
  (window as unknown as { __theme?: { value: string } }).__theme?.value ??
  getPreferredTheme();

function persist(): void {
  localStorage.setItem(THEME_KEY, themeValue);
  reflect();
}

function reflect(): void {
  const root = document.documentElement;
  root.setAttribute("data-theme", themeValue);
  root.classList.toggle("dark", themeValue === DARK);
  document.querySelector("#theme-btn")?.setAttribute("aria-label", themeValue);

  // Fill <meta name="theme-color"> with the target background colour so
  // Android's browser chrome matches the page background immediately.
  const bg =
    window.getComputedStyle(root).getPropertyValue("--background").trim() ||
    window.getComputedStyle(document.body).backgroundColor;
  document
    .querySelector("meta[name='theme-color']")
    ?.setAttribute("content", bg);

  // 通知需要跟随主题的第三方组件（目前是 giscus 评论区）。
  // 它们拿不到这里的内部状态，只能靠事件。
  document.dispatchEvent(
    new CustomEvent("theme-change", { detail: { theme: themeValue } })
  );
}

let fallbackTimer: number | undefined;

function applyThemeWithFallback(nextTheme: string): void {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!reducedMotion) {
    window.clearTimeout(fallbackTimer);
    root.classList.add("theme-transitioning");
    fallbackTimer = window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
    }, 350);
  }

  themeValue = nextTheme;
  persist();
}

function toggleTheme(event?: MouseEvent): void {
  const nextTheme = themeValue === LIGHT ? DARK : LIGHT;
  const root = document.documentElement;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => {
      ready: Promise<void>;
      finished: Promise<void>;
    };
  };

  if (reducedMotion || typeof doc.startViewTransition !== "function") {
    applyThemeWithFallback(nextTheme);
    return;
  }

  const btn = document.querySelector<HTMLElement>("#theme-btn");
  const rect = btn?.getBoundingClientRect();
  const hasPointer = Boolean(event && (event.clientX || event.clientY));
  const x = hasPointer
    ? event!.clientX
    : rect
      ? rect.left + rect.width / 2
      : window.innerWidth / 2;
  const y = hasPointer
    ? event!.clientY
    : rect
      ? rect.top + rect.height / 2
      : 0;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  root.setAttribute("data-theme-transition", "");
  const transition = doc.startViewTransition(() => {
    themeValue = nextTheme;
    persist();
  });

  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 420,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {
      // View Transition 被中断或跳过时静默忽略，主题已切换完成
    });

  transition.finished.finally(() => {
    root.removeAttribute("data-theme-transition");
  });
}

function setup(): void {
  reflect();
  const btn = document.querySelector<HTMLButtonElement>("#theme-btn");
  if (btn && btn.dataset.themeBound !== "1") {
    btn.dataset.themeBound = "1";
    btn.addEventListener("click", event => {
      toggleTheme(event);
    });
  }
}

setup();

// Re-run after View Transitions navigation.
document.addEventListener("astro:after-swap", setup);

// Carry the theme-color value across View Transitions to prevent the
// Android navigation bar from flashing during page transitions.
document.addEventListener("astro:before-swap", event => {
  const color = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");
  if (color) {
    (event as { newDocument: Document }).newDocument
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", color);
  }
});

// Sync with OS-level dark/light preference changes.
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", ({ matches }) => {
    applyThemeWithFallback(matches ? DARK : LIGHT);
  });
