/** HTML is trusted static clinic copy, never visitor input or a server error. */
export function LegalText({ text, html }: { text?: string; html?: string }) {
  const styles = "legal-text min-w-0 break-words text-base leading-relaxed sm:text-[1.0625rem] [&_p]:my-4 [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-cobalt [&_h3]:mt-7 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-cobalt [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-2 [&_table]:my-6 [&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_table]:text-[0.8125rem] sm:[&_table]:text-[0.9375rem] [&_th]:border [&_th]:border-border [&_th]:bg-muted [&_th]:p-2 [&_th]:text-left [&_th]:align-top [&_td]:border [&_td]:border-border [&_td]:p-2 [&_td]:align-top";
  if (html) return <div className={styles} dangerouslySetInnerHTML={{ __html: html }} />;
  return <div className={styles}>{text?.split(/\n(?=(?:\d+\. |Part [A-Z]\. |Last updated:))/).map((part, i) => <p key={i} className="whitespace-pre-line">{part}</p>)}</div>;
}
