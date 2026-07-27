export const storage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (e) {
      // fallback to memory
    }
    return window.__memoryStorage ? window.__memoryStorage.get(key) || null : null;
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch (e) {
      // fallback to memory
    }
    if (typeof window !== 'undefined') {
      if (!window.__memoryStorage) window.__memoryStorage = new Map<string, string>();
      window.__memoryStorage.set(key, value);
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
    } catch (e) {
      // fallback to memory
    }
    if (typeof window !== 'undefined' && window.__memoryStorage) {
      window.__memoryStorage.delete(key);
    }
  }
};

declare global {
  interface Window {
    __memoryStorage?: Map<string, string>;
  }
}
