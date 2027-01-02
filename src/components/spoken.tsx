import { crossing } from "@/lib/use-voice";

/**
 * A line whose words are marked one after another as the voice reaches them. In a translation, which has
 * other words than the recording, the marker crosses the line in step with it.
 */
export function Spoken({ text, times, word }: { text: string; times: readonly number[]; word: number }) {
  const words = text.split(" ");
  const said = Math.round(((word + 1) / times.length) * words.length);
  return words.map((w, i) => (
    <span key={i} className="said" data-on={i < said || undefined} style={i < said ? { transitionDuration: `${crossing(times, Math.max(0, word))}s` } : undefined}>
      {w}
      {i < words.length - 1 && " "}
    </span>
  ));
}
