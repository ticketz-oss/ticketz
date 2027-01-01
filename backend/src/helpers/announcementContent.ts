import MarkdownIt from "markdown-it";
import AppError from "../errors/AppError";

export interface ActionButton {
  label: string;
  url: string;
}

function httpsLink(value: unknown): boolean {
  if (
    typeof value !== "string" ||
    value.length > 2048 ||
    !/^https:\/\/[^/?#\\\s]+/i.test(value) ||
    /[\s\\]/.test(value)
  )
    return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateButtons(value: unknown): void {
  if (value == null) return;
  if (
    !Array.isArray(value) ||
    value.length > 3 ||
    value.some(
      b =>
        !b ||
        Object.keys(b).length !== 2 ||
        typeof b.label !== "string" ||
        !b.label.trim() ||
        b.label.length > 25 ||
        !httpsLink(b.url)
    )
  ) {
    throw new AppError("ERR_ANNOUNCEMENT_BUTTONS");
  }
}

// Recognize HTML and unsafe links as tokens so we can reject them. Never render HTML.
const parser = new MarkdownIt("commonmark", { html: true });
parser.validateLink = () => true;
const allowed = new Set([
  "p",
  "strong",
  "em",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a"
]);

export function plainText(content: string): string {
  if (typeof content !== "string" || Buffer.byteLength(content) > 20480)
    throw new AppError("ERR_ANNOUNCEMENT_CONTENT");
  const lines: string[] = [];
  parser.parse(content, {}).forEach(block => {
    if (block.type !== "inline") {
      if (!allowed.has(block.tag))
        throw new AppError("ERR_ANNOUNCEMENT_CONTENT");
      return;
    }
    let line = "";
    block.children.forEach(token => {
      if (token.type === "text") line += token.content;
      else if (token.type === "softbreak" || token.type === "hardbreak")
        line += "\n";
      else if (token.type === "link_open") {
        const url = token.attrGet("href");
        if (!httpsLink(url)) throw new AppError("ERR_ANNOUNCEMENT_CONTENT");
      } else if (!allowed.has(token.tag))
        throw new AppError("ERR_ANNOUNCEMENT_CONTENT");
    });
    lines.push(line);
  });
  return lines.join("\n");
}
