// Guess whether a question is French, German or English so the small AI is told
// explicitly which language to answer in (tiny models often drift to English).
const HINTS = {
  fr: "le la les un une des est et que qui quoi comment pourquoi quel quelle quels explique expliquer résous calcule c'est je tu nous vous dans pour avec sur du au aux ce cette ne pas qu'est-ce".split(" "),
  de: "der die das ein eine ist und nicht wie was warum wer welche erkläre erklär löse berechne ich du wir ihr mit für auf von zu dem den des im ist's bitte schritt".split(" "),
  en: "the a an is are and what why how which who explain solve calculate i you we with for on of to in this that does do please step".split(" "),
};
export const LANG_NAMES = { fr: "French", de: "German", en: "English" };

/** fr / de / en. With no language clue at all ("2x+3=11") returns `fallback` (English by default). */
export function detectLanguage(text, fallback = "en") {
  const words = String(text ?? "").toLowerCase().match(/[\p{L}']+/gu) || [];
  const score = { fr: 0, de: 0, en: 0 };
  for (const w of words) for (const l of Object.keys(HINTS)) if (HINTS[l].includes(w)) score[l] += 1;
  if (/[äöüß]/i.test(text)) score.de += 2;
  if (/[éèêàçùœ]/i.test(text)) score.fr += 2;
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  return best[1] > 0 ? best[0] : fallback;
}
