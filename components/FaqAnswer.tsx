/**
 * Renders a FAQ answer with its opening paragraph emphasised as the
 * direct answer (an AEO-friendly "one-sentence answer + supporting
 * detail" structure), without touching the underlying copy.
 *
 * The first paragraph is split off on blank lines and rendered in
 * white/medium weight; anything after it (numbered steps, lists,
 * caveats) keeps the previous styling and preserves line breaks via
 * `whitespace-pre-line`. Answers that consist of a single paragraph
 * are rendered exactly as before.
 *
 * The full text is still what goes into the `FAQPage` JSON-LD
 * (`acceptedAnswer.text`), so the visible lead and the schema always
 * agree.
 */
export function FaqAnswer({ text }: { text: string }) {
  const [lead, ...rest] = text.split(/\n{2,}/);
  const body = rest.join('\n\n');

  if (!body) {
    return (
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
        {text}
      </p>
    );
  }

  return (
    <div className="mt-3 text-sm leading-relaxed text-slate-300">
      <p className="font-medium text-white">{lead}</p>
      <p className="mt-2 whitespace-pre-line">{body}</p>
    </div>
  );
}
