import { resolveMediaUrl } from "@/lib/api";

function looksLikeHtml(value: string): boolean {
  return /<(p|h2|h3|h4|ul|ol|li|strong|em|blockquote|a|img|br)\b/i.test(value);
}

/**
 * Renders sanitized rich HTML (from RichContentEditor) or legacy plain-text paragraphs cleanly.
 */
export default function RichContentRenderer({
  content,
  className = "",
}: {
  content: string;
  className?: string;
}) {
  if (!content) return null;

  if (!looksLikeHtml(content)) {
    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <div
        className={`space-y-5 text-[15px] leading-[1.82] text-slate-700 sm:text-base ${className}`}
      >
        {paragraphs.map((paragraph, idx) => (
          <p key={idx} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>
    );
  }

  // Rewrite relative /uploads/ image URLs inside rich HTML so they resolve against backend origin
  const hydratedHtml = content.replace(
    /(src=["'])(\/uploads\/[^"']+)(["'])/gi,
    (_m, prefix: string, url: string, suffix: string) =>
      `${prefix}${resolveMediaUrl(url)}${suffix}`,
  );

  return (
    <div
      className={`space-y-5 text-[15px] leading-[1.82] text-slate-700 sm:text-base [&_a]:font-semibold [&_a]:text-slate-900 [&_a]:underline [&_a]:decoration-slate-400 [&_a]:underline-offset-4 hover:[&_a]:decoration-slate-900 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-slate-900 [&_blockquote]:bg-slate-50 [&_blockquote]:px-5 [&_blockquote]:py-3.5 [&_blockquote]:text-slate-800 [&_blockquote]:italic [&_h2]:font-display [&_h2]:pt-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-slate-900 [&_h3]:font-display [&_h3]:pt-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-slate-900 [&_img]:my-5 [&_img]:w-full [&_img]:rounded-2xl [&_img]:object-cover [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_strong]:font-bold [&_strong]:text-slate-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 ${className}`}
      dangerouslySetInnerHTML={{ __html: hydratedHtml }}
    />
  );
}
