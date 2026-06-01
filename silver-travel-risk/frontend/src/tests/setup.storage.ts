// Pre-setup: localStorage must exist before MSW imports CookieStore
const store: Record<string, string> = {};
const storage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; },
  clear: () => { for (const k of Object.keys(store)) delete store[k]; },
  get length() { return Object.keys(store).length; },
  key: (i: number) => Object.keys(store)[i] ?? null,
};
Object.defineProperty(globalThis, "localStorage", { value: storage, writable: true });
Object.defineProperty(globalThis, "sessionStorage", { value: storage, writable: true });
