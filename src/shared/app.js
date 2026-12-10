// Settings shared by every tool on Print What I Made (kept in this browser only).
const PRINTER = 'makerStudio.printer';
const APP = 'makerStudio.app';

export const sharedPrinter = {
  get: () => localStorage.getItem(PRINTER),
  set: (v) => localStorage.setItem(PRINTER, v),
};

/** Remembers the last tool used, so the home page reopens it. */
export function rememberApp(name) { localStorage.setItem(APP, name); }
