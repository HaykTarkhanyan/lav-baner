import type { Lang } from "./taxonomy";

export const SITE = {
  url: "https://hayktarkhanyan.github.io",
  base: "/lav-baner",
  // Suggestions go to this Google Form (the same one the old "random" site used).
  suggestForm: "https://forms.gle/t7vc8Q75BiNV7NNj6",
  repo: "https://github.com/HaykTarkhanyan/lav-baner",
};

export const UI = {
  en: {
    title: "Լավ բաներ (lav baner): good things worth your time",
    metaDescription:
      "A hand-picked list of channels, films, music, communities and tools worth your time, Armenian and international.",
    gloss: "lav baner, Armenian for “good things”",
    intro:
      "A hand-picked list of channels, films, music, communities and tools that are worth your time. Some are Armenian, some are not.",
    suggest: "Suggest a good thing",
    suggestShort: "Suggest",
    suggestRest: " a good thing",
    origin: { all: "Everything", armenian: "Armenian", international: "International" },
    allSections: "All",
    searchLabel: "Search",
    searchPlaceholder: (n: number) => `Search ${n} things`,
    topicsLabel: "Topics",
    showing: "{shown} of {total}",
    skipToList: "Skip to the list",
    showAll: "Show all {n}",
    showFewer: "Show fewer",
    moreTopics: "+{n} more",
    fewerTopics: "fewer",
    startHere: "Start here",
    surprise: "Surprise me",
    another: "Another one",
    close: "Close",
    emptyTitle: "Nothing matches these filters.",
    clearFilters: "Clear filters",
    emptyWords: "No words here yet. Know one that is a pleasure to say?",
    meanwhile: "In the meantime:",
    inCollections: "In collections",
    sayIt: "Say it",
    breadcrumbs: "You are here",
    moreFrom: (section: string) => `More from ${section}`,
    previous: "Previous",
    next: "Next",
    holidays: {
      newyear: "A New Year tree",
      trndez: "The bonfire of Trndez",
      easter: "Red eggs for Easter",
      april24: "Forget-me-nots for 24 April",
      vardavar: "Vardavar: today everyone gets wet",
      flag: "The flag of Armenia",
      wiesn: "The big wheel of the Oktoberfest",
    },
    play: "Guess the saying",
    playTitle: "Armenian proverbs quiz: guess the saying from the picture",
    playText: "Ten pictures. Each one is an Armenian saying, drawn word for word. Which one is it?",
    playYes: "Yes, that's the one.",
    playNo: "No, it was this one:",
    playAgain: "Play again",
    playCopy: "Copy the result",
    playCopied: "Copied",
    playAll: "All the sayings",
    playNoScript: "The game needs JavaScript. All the pictures and sayings are here:",
    name: "Your name in Armenian",
    nameTitle: "Your name in Armenian letters, in beads",
    nameText: "Type a name and see it in Armenian letters. It is spelled by ear, so correct the Armenian if you know better.",
    nameLatin: "Name",
    nameArmenian: "In Armenian",
    nameSave: "Save as a picture",
    nameExample: "Ani",
    stitch: "Stitch it yourself",
    stitchText: (w: number, h: number, cm: string) => `One bead is one cross. ${w} x ${h} crosses, about ${cm} cm on 14-count Aida.`,
    stitchColor: "Color",
    stitchThread: "DMC thread",
    stitchCount: "Crosses",
    stitchPrint: "Print the pattern",
    notFoundTitle: "This page isn't here",
    notFoundText: "The link is old or has a typo in it. But while you are here: the donkey is stuck in the mud.",
    notFoundMaybe: "Were you looking for one of these?",
    pull: "Pull",
    pulledOut: "It's out! Here is something good for your trouble:",
    armenianMark: "Armenian",
    meaningLabel: "Meaning",
    siteName: "lav baner",
    siteNav: "Site",
    toNight: "Switch to night",
    toDay: "Switch to day",
    donkey: "Say hello to the donkey",
    ararat: "Mount Ararat, as seen from Yerevan",
    frauenkirche: "The Frauenkirche in Munich",
    madeIn: ["Made in Yerevan", " and Munich", "."],
    footerAsk: "Know something that belongs here?",
    source: "Source on GitHub",
    switchTo: "Հայերեն",
    topicTitle: (topic: string) => `#${topic} on lav baner`,
    topicDescription: (topic: string, n: number) =>
      `${n} hand-picked good things tagged ${topic}: channels, films, communities and tools worth your time.`,
    topicCount: (n: number) => (n === 1 ? "1 thing" : `${n} things`),
    backHome: "All good things",
    seeAlso: "See also",
    collections: "Collections",
    collection: "Collection",
    otherCollections: "Other collections",
    collectionsTitle: "Collections on lav baner",
    collectionsDescription: "Hand-made groups of good things, each with a short note: Armenian dances, the Kargin universe and more.",
    collectionsIntro: "Hand-made groups of good things, each with a short note.",
    sectionTitle: (section: string) => `${section} on lav baner`,
    sectionDescription: (section: string, n: number) =>
      `${n} hand-picked good things in ${section}: channels, films, communities and tools worth your time.`,
    openSection: (section: string) => `All of ${section} on one page`,
    viewsLabel: "View",
    viewCards: "Cards",
    viewGraph: "Graph",
    seeInGraph: "See it in the graph",
    graphTitle: "The graph of lav baner",
    graphDescription: "Every good thing on lav baner, joined to its topics, collections and related entries.",
    graphHeading: "Graph",
    graphIntro: "Logos are entries, the labels are topics and collections. Drag to move, scroll or pinch to zoom, tap one to see what it is.",
    graphSearch: "Find in the graph",
    graphShow: "Show",
    graphTopics: "Topics",
    graphCollections: "Collections",
    graphOrphans: "Unlinked",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit to screen",
    open: "Open",
    showInList: "Show in the list",
    openCollection: "Open the collection",
    openTopic: "Open the topic page",
    connected: "Connected to",
    noscriptGraph: "The graph needs JavaScript.",
    details: "Details",
    detailsOf: (name: string) => `Details: ${name}`,
    share: "Share",
    shareOf: (name: string) => `Share ${name}`,
    linkCopied: "Link copied",
    copyFailed: "Could not copy the link",
    added: (date: string) => `Added ${date}`,
    recentlyAdded: "Recently added",
    sayingOfTheDay: "Saying of the day",
    entryTitle: (name: string) => `${name} | lav baner`,
    rssTitle: "lav baner: new good things",
    rssDescription: "New entries on lav baner, a hand-picked list of good things, Armenian and international.",
  },
  hy: {
    title: "Լավ բաներ, որոնց վրա արժե ժամանակ ծախսել",
    metaDescription:
      "Խնամքով ընտրված ալիքներ, ֆիլմեր, երաժշտություն, համայնքներ և գործիքներ, որոնց վրա արժե ժամանակ ծախսել՝ հայկական ու միջազգային։",
    gloss: "",
    intro:
      "Խնամքով ընտրված ալիքներ, ֆիլմեր, երաժշտություն, համայնքներ ու գործիքներ, որոնց վրա արժե ժամանակ ծախսել։ Մի մասը հայկական է, մի մասը՝ ոչ։",
    suggest: "Առաջարկել լավ բան",
    suggestShort: "Առաջարկել",
    suggestRest: " լավ բան",
    origin: { all: "Բոլորը", armenian: "Հայկական", international: "Միջազգային" },
    allSections: "Բոլորը",
    searchLabel: "Որոնում",
    searchPlaceholder: (n: number) => `Որոնել ${n} բանի մեջ`,
    topicsLabel: "Թեմաներ",
    showing: "{shown}՝ {total}-ից",
    skipToList: "Անցնել ցանկին",
    showAll: "Ցույց տալ բոլոր {n}-ը",
    showFewer: "Ցույց տալ ավելի քիչ",
    moreTopics: "ևս {n}",
    fewerTopics: "ավելի քիչ",
    startHere: "Սկսել այստեղից",
    surprise: "Զարմացրեք ինձ",
    another: "Մեկ ուրիշը",
    close: "Փակել",
    emptyTitle: "Այս ֆիլտրերով ոչինչ չգտնվեց։",
    clearFilters: "Մաքրել ֆիլտրերը",
    emptyWords: "Այստեղ դեռ բառ չկա։ Գիտե՞ք մեկը, որը հաճելի է ասել։",
    meanwhile: "Իսկ մինչ այդ՝",
    inCollections: "Հավաքածուներում",
    sayIt: "",
    breadcrumbs: "Դուք այստեղ եք",
    moreFrom: (section: string) => `Էլի «${section}» բաժնից`,
    previous: "Նախորդը",
    next: "Հաջորդը",
    holidays: {
      newyear: "Տոնածառ",
      trndez: "Տրնդեզի խարույկը",
      easter: "Զատիկի կարմիր ձվեր",
      april24: "Անմոռուկներ, ապրիլի 24",
      vardavar: "Վարդավառ է. այսօր բոլորը թրջվում են",
      flag: "Հայաստանի դրոշը",
      wiesn: "Օկտոբերֆեստի մեծ անիվը",
    },
    play: "Գուշակեք ասացվածքը",
    playTitle: "Գուշակեք հայկական ասացվածքը նկարից",
    playText: "Տասը նկար։ Ամեն մեկը մի ասացվածք է՝ նկարված բառացի։ Ո՞րն է։",
    playYes: "Այո, հենց դա է։",
    playNo: "Ոչ, սա էր՝",
    playAgain: "Խաղալ նորից",
    playCopy: "Պատճենել արդյունքը",
    playCopied: "Պատճենվեց",
    playAll: "Բոլոր ասացվածքները",
    playNoScript: "Խաղի համար պետք է JavaScript։ Բոլոր նկարներն ու ասացվածքներն այստեղ են՝",
    name: "Ձեր անունն ուլունքներով",
    nameTitle: "Ձեր անունն ուլունքներով",
    nameText: "Գրեք անունը հայերեն կամ լատինատառ, և այն կշարվի ուլունքներով։",
    nameLatin: "Անուն",
    nameArmenian: "Հայերեն",
    nameSave: "Պահել որպես նկար",
    nameExample: "Անի",
    stitch: "Ասեղնագործեք ինքներդ",
    stitchText: (w: number, h: number, cm: string) => `Մեկ ուլունքը մեկ կար է։ ${w} x ${h} կար, մոտ ${cm} սմ՝ Aida 14 կտավի վրա։`,
    stitchColor: "Գույն",
    stitchThread: "DMC թել",
    stitchCount: "Կարեր",
    stitchPrint: "Տպել նախշը",
    notFoundTitle: "Այս էջը չկա",
    notFoundText: "Հղումը հին է, կամ մեջը վրիպակ կա։ Իսկ քանի դեռ այստեղ եք, էշը մնացել է ցեխի մեջ։",
    notFoundMaybe: "Գուցե սրանցից մե՞կն էիք փնտրում։",
    pull: "Քաշել",
    pulledOut: "Հանեցիք։ Ահա մի լավ բան՝ ձեր ջանքերի դիմաց.",
    armenianMark: "Հայկական",
    meaningLabel: "Իմաստը",
    siteName: "Լավ բաներ",
    siteNav: "Կայք",
    toNight: "Միացնել գիշերային տեսքը",
    toDay: "Միացնել ցերեկային տեսքը",
    donkey: "Բարևել էշին",
    ararat: "Արարատը՝ Երևանից",
    frauenkirche: "Մյունխենի Ֆրաուենկիրխեն",
    madeIn: ["Պատրաստված է Երևանում", " և Մյունխենում", "։"],
    footerAsk: "Գիտե՞ք մի բան, որ պետք է այստեղ լինի։",
    source: "Կոդը GitHub-ում",
    switchTo: "English",
    topicTitle: (topic: string) => `#${topic} | Լավ բաներ`,
    topicDescription: (topic: string, n: number) =>
      `${n} խնամքով ընտրված լավ բան «${topic}» թեմայով՝ ալիքներ, ֆիլմեր, համայնքներ և գործիքներ։`,
    topicCount: (n: number) => `${n} բան`,
    backHome: "Բոլոր լավ բաները",
    seeAlso: "Տե՛ս նաև",
    collections: "Հավաքածուներ",
    collection: "Հավաքածու",
    otherCollections: "Այլ հավաքածուներ",
    collectionsTitle: "Հավաքածուներ | Լավ բաներ",
    collectionsDescription: "Լավ բաների խնամքով կազմված խմբեր՝ ամեն մեկը կարճ նկարագրով. հայկական պարեր, Կարգինի աշխարհը և այլն։",
    collectionsIntro: "Լավ բաների խնամքով կազմված խմբեր՝ ամեն մեկը կարճ նկարագրով։",
    sectionTitle: (section: string) => `${section} | Լավ բաներ`,
    sectionDescription: (section: string, n: number) =>
      `${n} խնամքով ընտրված լավ բան «${section}» բաժնում՝ ալիքներ, ֆիլմեր, համայնքներ և գործիքներ։`,
    openSection: (section: string) => `«${section}» բաժինն ամբողջությամբ`,
    viewsLabel: "Տեսք",
    viewCards: "Քարտեր",
    viewGraph: "Գրաֆ",
    seeInGraph: "Տեսնել գրաֆում",
    graphTitle: "Լավ բաների գրաֆը",
    graphDescription: "Կայքի բոլոր լավ բաները՝ կապված իրենց թեմաներին, հավաքածուներին և իրար։",
    graphHeading: "Գրաֆ",
    graphIntro: "Լոգոները լավ բաներն են, պիտակները՝ թեմաներն ու հավաքածուները։ Քաշեք՝ տեղաշարժելու համար, անիվով կամ երկու մատով՝ մեծացնելու, սեղմեք որևէ մեկի վրա՝ տեսնելու, թե ինչ է այն։",
    graphSearch: "Գտնել գրաֆում",
    graphShow: "Ցույց տալ",
    graphTopics: "Թեմաներ",
    graphCollections: "Հավաքածուներ",
    graphOrphans: "Առանց կապի",
    zoomIn: "Մեծացնել",
    zoomOut: "Փոքրացնել",
    fit: "Տեղավորել էկրանին",
    open: "Բացել",
    showInList: "Ցույց տալ ցանկում",
    openCollection: "Բացել հավաքածուն",
    openTopic: "Բացել թեմայի էջը",
    connected: "Կապված է",
    noscriptGraph: "Գրաֆի համար պետք է JavaScript։",
    details: "Մանրամասներ",
    detailsOf: (name: string) => `Մանրամասներ (${name})`,
    share: "Կիսվել",
    shareOf: (name: string) => `Կիսվել (${name})`,
    linkCopied: "Հղումը պատճենվեց",
    copyFailed: "Չհաջողվեց պատճենել հղումը",
    added: (date: string) => `Ավելացվել է ${date}`,
    recentlyAdded: "Վերջերս ավելացված",
    sayingOfTheDay: "Օրվա ասացվածքը",
    entryTitle: (name: string) => `${name} | Լավ բաներ`,
    rssTitle: "Լավ բաներ | նոր ավելացվածներ",
    rssDescription: "Նոր ավելացված բաներ «Լավ բաներ» ցանկում՝ խնամքով ընտրված հայկական ու միջազգային լավ բաներ։",
  },
} satisfies Record<Lang, unknown>;

export function pathFor(lang: Lang, topic?: string): string {
  const root = lang === "en" ? `${SITE.base}/` : `${SITE.base}/hy/`;
  return topic ? `${root}topics/${topic}/` : root;
}

export function sectionPath(lang: Lang, section: string): string {
  return `${pathFor(lang)}sections/${section}/`;
}

// The collections index without an id, one collection's page with it.
export function collectionPath(lang: Lang, id?: string): string {
  return id ? `${pathFor(lang)}collections/${id}/` : `${pathFor(lang)}collections/`;
}

export function graphPath(lang: Lang, focus?: string): string {
  return `${pathFor(lang)}graph/${focus ? `?focus=${encodeURIComponent(focus)}` : ""}`;
}

// An entry's card on the home page. The home page script opens its section and highlights it.
export function itemPath(lang: Lang, id: string): string {
  return `${pathFor(lang)}#item-${id}`;
}

// An entry's own page.
export function entryPath(lang: Lang, id: string): string {
  return `${pathFor(lang)}entries/${id}/`;
}

// The game and the name page.
export const playPath = (lang: Lang) => `${pathFor(lang)}play/`;
export const namePath = (lang: Lang) => `${pathFor(lang)}name/`;

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  // Genitive, as Armenian dates are written: 19 նոյեմբերի 2026 թ.
  hy: ["հունվարի", "փետրվարի", "մարտի", "ապրիլի", "մայիսի", "հունիսի", "հուլիսի", "օգոստոսի", "սեպտեմբերի", "հոկտեմբերի", "նոյեմբերի", "դեկտեմբերի"],
};

// "2026-11-19" -> "19 Nov 2026" / "19 նոյեմբերի 2026 թ."
export function formatDate(lang: Lang, iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const text = `${d} ${MONTHS[lang][m - 1]} ${y}`;
  return lang === "hy" ? `${text} թ.` : text;
}

export function absoluteUrl(path: string): string {
  return `${SITE.url}${path}`;
}
