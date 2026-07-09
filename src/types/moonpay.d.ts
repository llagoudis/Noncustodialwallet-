declare global {
  interface Window {
    MoonPayWebSdk?: {
      init: (config: unknown) => { show: () => void; close: () => void };
    };
  }
}

export {};
