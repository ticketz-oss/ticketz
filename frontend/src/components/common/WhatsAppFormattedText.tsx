import React from "react";

interface WhatsAppFormattedTextProps {
  text: string;
  highlight?: string;
}

export const WhatsAppFormattedText: React.FC<WhatsAppFormattedTextProps> = ({ text, highlight }) => {
  if (!text || typeof text !== "string") return null;

  const lines = text.split("\n");

  return (
    <div className="whitespace-pre-wrap break-words leading-relaxed select-text">
      {lines.map((line, lineIndex) => (
        <React.Fragment key={lineIndex}>
          {lineIndex > 0 && <br />}
          {formatLine(line, highlight)}
        </React.Fragment>
      ))}
    </div>
  );
};

function highlightSegment(segment: string, highlight?: string, keyPrefix = ""): React.ReactNode {
  if (!highlight || !highlight.trim() || !segment) return segment;
  const q = highlight.trim();
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const normSeg = normalize(segment);
  const normQ = normalize(q);
  if (!normQ) return segment;

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let matchIdx = normSeg.indexOf(normQ, cursor);

  if (matchIdx === -1) return segment;

  while (matchIdx !== -1) {
    if (matchIdx > cursor) {
      parts.push(segment.slice(cursor, matchIdx));
    }
    const matched = segment.slice(matchIdx, matchIdx + normQ.length);
    parts.push(
      <mark
        key={`${keyPrefix}-hl-${matchIdx}`}
        className="bg-yellow-300/90 dark:bg-yellow-500/50 text-gray-900 dark:text-white rounded-xs px-0.5 font-semibold"
      >
        {matched}
      </mark>
    );
    cursor = matchIdx + normQ.length;
    matchIdx = normSeg.indexOf(normQ, cursor);
  }

  if (cursor < segment.length) {
    parts.push(segment.slice(cursor));
  }
  return parts;
}

function formatLine(line: string, highlight?: string): React.ReactNode[] {
  if (!line) return [];

  // Regex matching:
  // 1. URLs (http:// or https://)
  // 2. Bold: *text* (no whitespace immediately inside asterisks)
  // 3. Italic: _text_
  // 4. Strikethrough: ~text~
  // 5. Monospace: ```text``` or `text`
  const regex =
    /(https?:\/\/[^\s]+)|(\*(?!\s)[^*\n]+(?<!\s)\*)|(_(?!\s)[^_\n]+(?<!\s)_)|(~(?!\s)[^~\n]+(?<!\s)~)|(\x60{1,3}[^\x60\n]+\x60{1,3})/g;

  const elements: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      elements.push(highlightSegment(line.slice(lastIndex, match.index), highlight, `p-${lastIndex}`));
    }

    const token = match[0];
    const key = `${match.index}-${token}`;

    if (token.startsWith("http://") || token.startsWith("https://")) {
      elements.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 dark:text-blue-400 underline hover:opacity-80 break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {highlightSegment(token, highlight, key)}
        </a>
      );
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      elements.push(
        <strong key={key} className="font-bold">
          {highlightSegment(token.slice(1, -1), highlight, key)}
        </strong>
      );
    } else if (token.startsWith("_") && token.endsWith("_") && token.length > 2) {
      elements.push(
        <em key={key} className="italic">
          {highlightSegment(token.slice(1, -1), highlight, key)}
        </em>
      );
    } else if (token.startsWith("~") && token.endsWith("~") && token.length > 2) {
      elements.push(
        <del key={key} className="line-through opacity-75">
          {highlightSegment(token.slice(1, -1), highlight, key)}
        </del>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      const code = token.replace(/^\x60+|\x60+$/g, "");
      elements.push(
        <code
          key={key}
          className="font-mono bg-black/10 dark:bg-black/30 px-1 py-0.5 rounded text-[11px]"
        >
          {highlightSegment(code, highlight, key)}
        </code>
      );
    } else {
      elements.push(highlightSegment(token, highlight, key));
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    elements.push(highlightSegment(line.slice(lastIndex), highlight, `e-${lastIndex}`));
  }

  return elements;
}

export default WhatsAppFormattedText;
