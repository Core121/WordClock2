export {}; // needed to make TypeScript happy

declare global {
  interface Window {
    wallpaperPropertyListener: {
      applyUserProperties: (properties: Record<string, { value?: unknown } | undefined>) => void;
      setPaused: (isPaused: boolean) => void;
    };
  }
}
