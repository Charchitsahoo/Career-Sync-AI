// Checks the AI's claims against the source text.

const SHORT_WORD = /^\p{L}{1,3}$/u;

function tidy(text) {
  return text
    .normalize('NFKC')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

export const normalize = (text) => tidy(text).toLowerCase();

// True if the quote appears in the text, ignoring case and line breaks.
export function containsQuote(text, quote) {
  const wanted = normalize(quote);
  return wanted.length > 1 && normalize(text).includes(wanted);
}

// True if the term appears as a whole word, so "Java" does not match
// "JavaScript" and "C" does not match "C++". Short words such as "Go" or "R"
// must match case too, or everyday words would count.
export function containsTerm(text, term) {
  const wanted = tidy(term);
  if (!wanted) return false;

  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const flags = SHORT_WORD.test(wanted) ? 'u' : 'iu';
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}+#])`, flags).test(tidy(text));
}
