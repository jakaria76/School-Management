import type { ElementType } from "react";
import { tr, isEnglish } from "../lang";

// Turns the text of every element into the panel's language as React makes the element, so the
// panels can be written in plain Bangla. In Bangla it does nothing.

const ATTRIBUTES = ["title", "aria-label", "placeholder", "alt", "label", "data-label", "aria-roledescription"];
const isText = (v: unknown): v is string | number => typeof v === "string" || typeof v === "number";
const isNothing = (v: unknown) => v === null || v === undefined || typeof v === "boolean";

/** Texts side by side are one sentence: "৫" + " জন" is looked up as "৫ জন". */
function inside(children: unknown): unknown {
  if (typeof children === "string") return tr(children);
  if (!Array.isArray(children)) return children;
  const out = [...children];
  for (let i = 0; i < out.length; i++) {
    if (Array.isArray(out[i])) { out[i] = inside(out[i]); continue; }
    if (!isText(out[i])) continue;
    let end = i, joined = "";
    for (let j = i; j < out.length && (isText(out[j]) || isNothing(out[j])); j++) if (isText(out[j])) { joined += out[j]; end = j; }
    const text = tr(joined);
    // The places stay as they were: React knows the elements after them by position.
    if (text !== joined) { out[i] = text; out.fill(null, i + 1, end + 1); }
    i = end;
  }
  return out;
}

type Props = Record<string, unknown>;
export function inPanelLanguage(type: ElementType | symbol, props: Props): Props {
  // Links pass their text on to code that does not come through here.
  if (!isEnglish() || (typeof type === "function" && !("href" in props))) return props;
  const out: Props = { ...props };
  if ("children" in props) out.children = inside(props.children);
  // An option without a value sends its text; that must stay the Bangla of the records.
  if (type === "option" && props.value === undefined && typeof props.children !== "object") out.value = props.children;
  for (const name of ATTRIBUTES) if (typeof props[name] === "string") out[name] = tr(props[name]);
  return out;
}
