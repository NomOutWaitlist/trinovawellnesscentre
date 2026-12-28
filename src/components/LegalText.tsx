/** Text extracted from the supplied PDF; the linked PDF retains original tables and signature fields. */
export function LegalText({ text }: { text: string }) {
  return <div className="whitespace-pre-line break-words text-[1.0625rem] leading-relaxed">{text}</div>;
}
