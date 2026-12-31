import * as runtime from "react/jsx-dev-runtime";
import { inPanelLanguage } from "./text";

export type { JSX } from "react/jsx-dev-runtime";
export const Fragment = runtime.Fragment;
export const jsxDEV: typeof runtime.jsxDEV = (type, props, ...rest) => runtime.jsxDEV(type, inPanelLanguage(type, props as Record<string, unknown>), ...rest);
