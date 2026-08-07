/**
 * Renders structured data.
 *
 * The payload is app-authored (never user input), and `<` is escaped so a
 * value can't break out of the script element.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger -- serialised, escaped, app-controlled JSON-LD
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
