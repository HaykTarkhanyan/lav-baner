// A name in Latin letters, spelled in Armenian by ear. Common names come from a list, because their
// spelling is settled (Դավիթ, not «Դավիտ»); the rest follows the sounds. The page lets people correct it.
const NAMES: Record<string, string> = Object.fromEntries(
  `anahit Անահիտ|ani Անի|anna Աննա|anush Անուշ|ara Արա|aram Արամ|areg Արեգ|arman Արման|armen Արմեն|armine Արմինե|arpi Արփի|arsen Արսեն|artak Արտակ|artur Արթուր|arthur Արթուր|artyom Արտյոմ|ashot Աշոտ|astghik Աստղիկ|avetik Ավետիք
  davit Դավիթ|david Դավիթ|diana Դիանա|edgar Էդգար|eduard Էդուարդ|elen Էլեն|emma Էմմա|gagik Գագիկ|garik Գարիկ|gayane Գայանե|gevorg Գևորգ|gor Գոռ|grigor Գրիգոր|hakob Հակոբ|harutyun Հարություն|hasmik Հասմիկ|hayk Հայկ|heghine Հեղինե|hovhannes Հովհաննես|hrant Հրանտ|hripsime Հռիփսիմե
  karen Կարեն|karine Կարինե|khachatur Խաչատուր|kristine Քրիստինե|levon Լևոն|lilit Լիլիթ|lusine Լուսինե|mane Մանե|mariam Մարիամ|meri Մերի|mher Մհեր|mikayel Միքայել|milena Միլենա|nane Նանե|nare Նարե|narek Նարեկ|narine Նարինե|nune Նունե|robert Ռոբերտ|ruben Ռուբեն
  samvel Սամվել|sargis Սարգիս|shushan Շուշան|sona Սոնա|suren Սուրեն|susanna Սուսաննա|tatev Տաթև|tigran Տիգրան|vahagn Վահագն|vahan Վահան|vahe Վահե|vardan Վարդան|varduhi Վարդուհի|vazgen Վազգեն|yervand Երվանդ|yeva Եվա|eva Եվա|zara Զարա|zaven Զավեն|zhanna Ժաննա
  alex Ալեքս|alexander Ալեքսանդր|andrew Էնդրյու|anton Անտոն|ben Բեն|charles Չարլզ|chris Քրիս|christian Քրիստիան|christina Քրիստինա|daniel Դանիել|emily Էմիլի|eric Էրիկ|erik Էրիկ|george Ջորջ|giuseppe Ջուզեպպե|hannah Հաննա|jack Ջեք|james Ջեյմս|jane Ջեյն|john Ջոն|julia Ջուլիա
  kate Քեյթ|katya Կատյա|laura Լաուրա|lena Լենա|leo Լեո|lucas Լուկաս|lukas Լուկաս|maria Մարիա|mark Մարկ|martin Մարտին|mary Մերի|max Մաքս|michael Մայքլ|nicole Նիկոլ|nina Նինա|olga Օլգա|paul Փոլ|peter Փիթեր|sam Սեմ|sarah Սառա|sophia Սոֆիա|sofia Սոֆիա|sophie Սոֆի|thomas Թոմաս|tom Թոմ|william Ուիլյամ`
    .split(/[|\n]/)
    .map((pair) => pair.trim().split(" ")),
);

// Longer spellings first: "sh" before "s".
const SOUNDS: [RegExp, string][] = [
  [/^ye/, "ե"], [/^yo/, "յո"], [/^e/, "է"], [/^o/, "օ"], [/^r+/, "ռ"],
  [/^x/, "քս"], [/^sch/, "շ"], [/^sh/, "շ"], [/^tch/, "չ"], [/^ch/, "չ"], [/^kh/, "խ"], [/^gh/, "ղ"], [/^zh/, "ժ"], [/^ts/, "ց"], [/^tz/, "ց"], [/^dz/, "ձ"],
  [/^th/, "թ"], [/^ph/, "ֆ"], [/^ck/, "կ"], [/^qu/, "քվ"], [/^oo/, "ու"], [/^ou/, "ու"], [/^ee/, "ի"],
  [/^a/, "ա"], [/^b/, "բ"], [/^c(?=[eiy])/, "ս"], [/^c/, "կ"], [/^d/, "դ"], [/^e/, "ե"], [/^f/, "ֆ"], [/^g/, "գ"], [/^h/, "հ"], [/^i/, "ի"], [/^j/, "ջ"], [/^k/, "կ"],
  [/^l/, "լ"], [/^m/, "մ"], [/^n/, "ն"], [/^o/, "ո"], [/^p/, "պ"], [/^q/, "ք"], [/^s/, "ս"], [/^t/, "տ"], [/^u/, "ու"], [/^v/, "վ"], [/^w/, "վ"], [/^y/, "յ"], [/^z/, "զ"],
];
const AT_START = 5; // the first rules above only hold at the start of a word (a double r anywhere)

const capital = (word: string) => (word.startsWith("ու") ? `Ու${word.slice(2)}` : word.charAt(0).toUpperCase() + word.slice(1));

function spell(word: string): string {
  if (NAMES[word]) return NAMES[word];
  let rest = word;
  let out = "";
  while (rest) {
    const start = out === "";
    const rule = SOUNDS.find(([sound], i) => (start || i >= AT_START || (i === 4 && /^rr/.test(rest))) && sound.test(rest));
    if (rule) {
      const took = rest.match(rule[0])![0];
      // y after a consonant is a vowel: Harry, Sylvia
      out += took === "y" && !start && !/[աեէիոօւ]$/.test(out) && !/^y[aeou]/.test(rest) ? "ի" : rule[1];
      rest = rest.slice(took.length);
      // a doubled consonant is one sound, except the long n and m
      if (/^[bcdfgklpstvz]$/.test(took) && rest.startsWith(took)) rest = rest.slice(1);
    } else if (rest[0] === "r") {
      out += "ր";
      rest = rest.slice(1);
    } else {
      out += rest[0]; // Armenian letters, hyphens and whatever else stay as they are
      rest = rest.slice(1);
    }
  }
  return capital(out.replace(/եվ(?=$|[^աեէըիոօւ])/g, "և"));
}

export function armenize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // é, ü, ñ: the letter without its mark
    .toLowerCase()
    .split(/([\s-]+)/)
    .map((part) => (/^[\s-]*$/.test(part) ? part : spell(part)))
    .join("");
}
