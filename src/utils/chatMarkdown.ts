export type InlineToken =
  | { type: "text"; value: string }
  | { type: "bold"; children: InlineToken[] }
  | { type: "italic"; children: InlineToken[] }
  | { type: "code"; value: string }
  | { type: "link"; label: string; href: string }
  | { type: "citation"; n: number };

export type BlockToken =
  | { type: "heading"; level: 1 | 2 | 3; children: InlineToken[] }
  | { type: "paragraph"; lines: InlineToken[][] }
  | { type: "ul"; items: InlineToken[][] }
  | { type: "ol"; items: InlineToken[][] }
  | { type: "blockquote"; lines: InlineToken[][] }
  | { type: "codeblock"; lang: string; code: string };

/** Allows only safe URL schemes (http, https, mailto) or root-relative paths. */
export function isSafeHref(raw: string): boolean {
  const href = raw.trim();
  if (!href) return false;
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:" || url.protocol === "mailto:";
  } catch {
    return false;
  }
}

const INLINE_PATTERN =
  /(`[^`\n]+`)|(\[([^\]]+)\]\(((?:\([^)\s]*\)|[^)\s])+)\))|(\[(\d+)\])|(\*\*([^*]+)\*\*)|(__([^_]+)__)|(\*([^*\n]+)\*)/g;

export function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ type: "text", value: text.slice(lastIndex, idx) });
    }

    if (match[1]) {
      // Inline code: `code`
      tokens.push({ type: "code", value: match[1].slice(1, -1) });
    } else if (match[2]) {
      // Markdown link: [label](href)
      const label = match[3];
      const href = match[4];
      if (isSafeHref(href)) {
        tokens.push({ type: "link", label, href: href.trim() });
      } else {
        tokens.push({ type: "text", value: label });
      }
    } else if (match[5]) {
      // Citation: [n]
      tokens.push({ type: "citation", n: Number(match[6]) });
    } else if (match[7]) {
      // Bold: **text**
      tokens.push({ type: "bold", children: parseInline(match[8]) });
    } else if (match[9]) {
      // Bold: __text__
      tokens.push({ type: "bold", children: parseInline(match[10]) });
    } else if (match[11]) {
      // Italic: *text*
      tokens.push({ type: "italic", children: parseInline(match[12]) });
    }

    lastIndex = idx + match[0].length;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: "text", value: text.slice(lastIndex) });
  }

  return tokens;
}

const HEADING_RE = /^(#{1,3})\s+(.+)$/;
const UL_RE = /^[-*•]\s+(.+)$/;
const OL_RE = /^\d+\.\s+(.+)$/;
const QUOTE_RE = /^>\s?(.*)$/;
const FENCE_RE = /^```([a-zA-Z0-9_-]*)\s*$/;

export function parseMarkdown(input: string): BlockToken[] {
  const lines = input.replace(/\r\n?/g, "\n").split("\n");
  const blocks: BlockToken[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip blank lines
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Fenced code block
    const fenceMatch = line.match(FENCE_RE);
    if (fenceMatch) {
      const lang = fenceMatch[1] ?? "";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].startsWith("```")) i++;
      blocks.push({ type: "codeblock", lang, code: codeLines.join("\n") });
      continue;
    }

    // Heading
    const headingMatch = line.match(HEADING_RE);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({ type: "heading", level, children: parseInline(headingMatch[2].trim()) });
      i++;
      continue;
    }

    // Blockquote
    if (QUOTE_RE.test(line)) {
      const quoteLines: InlineToken[][] = [];
      while (i < lines.length && QUOTE_RE.test(lines[i])) {
        const m = lines[i].match(QUOTE_RE);
        quoteLines.push(parseInline((m?.[1] ?? "").trim()));
        i++;
      }
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    // Unordered list
    if (UL_RE.test(line)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && UL_RE.test(lines[i])) {
        const m = lines[i].match(UL_RE);
        items.push(parseInline((m?.[1] ?? "").trim()));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Ordered list
    if (OL_RE.test(line)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && OL_RE.test(lines[i])) {
        const m = lines[i].match(OL_RE);
        items.push(parseInline((m?.[1] ?? "").trim()));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: InlineToken[][] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !FENCE_RE.test(lines[i]) &&
      !HEADING_RE.test(lines[i]) &&
      !QUOTE_RE.test(lines[i]) &&
      !UL_RE.test(lines[i]) &&
      !OL_RE.test(lines[i])
    ) {
      paraLines.push(parseInline(lines[i]));
      i++;
    }
    blocks.push({ type: "paragraph", lines: paraLines });
  }

  return blocks;
}
