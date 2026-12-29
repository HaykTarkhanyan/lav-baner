// Armenian in Latin letters for people who can't read the script: "Esh mi satki, garun a galis".
// For reading aloud, not for search (src/search.ts folds spellings together for that).
const LETTERS: Record<string, string> = {
  ա: "a", բ: "b", գ: "g", դ: "d", ե: "e", զ: "z", է: "e", ը: "y", թ: "t", ժ: "zh", ի: "i", լ: "l", խ: "kh",
  ծ: "ts", կ: "k", հ: "h", ձ: "dz", ղ: "gh", ճ: "ch", մ: "m", յ: "y", ն: "n", շ: "sh", ո: "o", չ: "ch", պ: "p",
  ջ: "j", ռ: "r", ս: "s", վ: "v", տ: "t", ր: "r", ց: "ts", ւ: "v", փ: "p", ք: "k", օ: "o", ֆ: "f", և: "ev",
};
const MARKS: Record<string, string> = { "՝": ",", "։": ".", "«": "“", "»": "”", "՞": "", "՛": "", "՜": "" };

// Whether a saying is short enough to be worth spelling out (jokes with whole dialogues are not).
export const isSayable = (armenian: string) => armenian.length <= 72 && !/\d/.test(armenian);

export function romanize(armenian: string): string {
  const question = armenian.includes("՞");
  const latin = armenian.replace(/[\p{L}՞՛՜]+/gu, (word) => {
    const w = word.replace(/[՞՛՜]/g, "");
    const lower = w.toLowerCase();
    let out = lower
      // At the start of a word ե sounds like "ye", ո like "vo", and և like "yev".
      // The auxiliaries եմ, ենք, եք, են keep a plain "e".
      .replace(/^և/, "yեվ")
      .replace(/^ե(?!(?:վ|մ|նք|ք|ն)$)/, "yե")
      .replace(/^ո(?!ւ|վ)/, "vո")
      .replace(/ու/g, "u")
      .replace(/[\u0561-\u0587]/g, (ch) => LETTERS[ch] ?? ch);
    if (w[0] !== lower[0]) out = out[0].toUpperCase() + out.slice(1);
    return out;
  });
  const text = [...latin].map((ch) => MARKS[ch] ?? ch).join("");
  return question && !/[?.!]$/.test(text) ? `${text}?` : text;
}
