// Lojban syllable parser and canonical page sentences for the theor script (Frames).

/** Every Lojban consonant, and "" for a vowel on its own. */
const LETTERS = new Set(["", ..."bcdfgjklmnprstvxz'"]);

export const VOWELS = ["a", "e", "i", "o", "u", "y"];

/**
 * Lojban text as words of syllables: [[{ consonant, vowel }]]. A consonant
 * takes the vowel after it; a vowel with none before it, or a second vowel,
 * starts a glyph of its own. Pauses (".") and spaces split words; a comma
 * splits syllables. Anything else is an error, so a typo cannot quietly drop
 * out of the hidden text.
 */
export function syllables(text) {
  const words = [];
  let word = [];
  const close = () => {
    if (word.length) words.push(word);
    word = [];
  };
  let split = false;
  for (const ch of text.toLowerCase()) {
    if (ch === " " || ch === ".") {
      close();
    } else if (ch === ",") {
      split = true;
      continue;
    } else if (ch !== "" && LETTERS.has(ch)) {
      word.push({ consonant: ch, vowel: "" });
    } else if (VOWELS.includes(ch)) {
      const last = word[word.length - 1];
      if (last && !split && last.consonant && !last.vowel) last.vowel = ch;
      else word.push({ consonant: "", vowel: ch });
    } else {
      throw new Error(`lojban: "${ch}" is not a Lojban letter (in "${text}")`);
    }
    split = false;
  }
  close();
  return words;
}

/** What the pages say, by place. All of it is meant to be read. */
export const TEXTS = {
  // hello everyone. I'm Theo. the garden grows.
  banner: "coi ro do .i mi'e .te,os. .i lo purdi cu banro",
  // I build. I find out.
  cv: "mi zbasu .i mi facki",
  // the garden grows.
  rule: "lo purdi cu banro",
  // this is a garden.
  home: "ti purdi",
};
