import * as runtime from "react/jsx-runtime";
import { inPanelLanguage } from "./text";

export type { JSX } from "react/jsx-runtime";
export const Fragment = runtime.Fragment;
export const jsx: typeof runtime.jsx = (type, props, key) => runtime.jsx(type, inPanelLanguage(type, props as Record<string, unknown>), key);
export const jsxs: typeof runtime.jsxs = (type, props, key) => runtime.jsxs(type, inPanelLanguage(type, props as Record<string, unknown>), key);
