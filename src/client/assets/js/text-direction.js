const RTL_LETTER =
  /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u;
const LETTER = /\p{L}/u;
const CODE_FENCE = /^\s*```/;

const dominantDirection = (text) => {
  let rtl = 0;
  let ltr = 0;

  for (const word of text.split(/\s+/)) {
    const letter = word.match(LETTER)?.[0];
    if (!letter) continue;
    if (RTL_LETTER.test(letter)) rtl += 1;
    else ltr += 1;
  }

  if (!rtl && !ltr) return "";
  return rtl >= ltr ? "rtl" : "ltr";
};

/**
 * Direction of the language most words are written in: "rtl", "ltr", or "" when there are no
 * letters. Words count once each, so a long Latin name or URL cannot outweigh a Persian sentence.
 * Inline code is ignored unless the text is nothing but code. A tie is RTL.
 */
export const textDirection = (text) =>
  dominantDirection(text.replace(/`[^`\n]+`/g, " ")) || dominantDirection(text);

/**
 * Split a message into lines, each with its own base direction. Lines without letters follow the
 * whole message, and fenced code is always LTR. Joining the texts with "\n" restores the input.
 */
export const splitByDirection = (text) => {
  const messageDirection = textDirection(text);
  let inCode = false;

  return text.split("\n").map((line) => {
    const isFence = CODE_FENCE.test(line);
    const dir = isFence || inCode ? "ltr" : textDirection(line) || messageDirection;
    if (isFence) inCode = !inCode;
    return { text: line, dir };
  });
};
