/** Emoji with their modifiers, joiners and tags. ©, ® and ™ are plain text. */
const EMOJI_RE =
  /(?:(?![©®™])\p{Extended_Pictographic}|\p{Regional_Indicator})[\u{1F3FB}-\u{1F3FF}\u200D\u{E0020}-\u{E007F}]*/gu;

function cleanLabel(text: string): string {
  return text
    .replace(/[\uFE0F\u20E3]/g, "")
    .replace(EMOJI_RE, " ")
    .replace(/https?:\/\//gi, "")
    .replace(/@(?=(?:everyone|here)\b)/g, "＠")
    .replace(/\[/g, "(")
    .replace(/\]/g, ")")
    .replace(/\s+/g, " ")
    .replace(/[\s\\]+$/, "")
    .trim();
}

/**
 * Builds a `[text](url)` link that Discord accepts to render.
 * Discord shows the raw markdown when the text holds an emoji, a URL, a mention
 * or unbalanced brackets, and ignores backslash escapes there, so these are
 * removed or replaced. Put any emoji outside the link.
 */
export function maskedLink(
  text: string,
  url: string,
  maxLength = Infinity,
): string {
  let label = cleanLabel(text);
  if (label.length > maxLength) label = `${label.slice(0, maxLength)}…`;

  let target: URL;
  try {
    target = new URL(url);
  } catch {
    return label || url;
  }

  const href = target.href.replace(/\(/g, "%28").replace(/\)/g, "%29");
  return `[${label || target.hostname}](${href})`;
}
