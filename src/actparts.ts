// Which sayings have a scene, the bead parts it needs (src/beads/acts.txt, scenes.txt) and the texts it
// says (UI.acts in i18n.ts). The scenes themselves are in src/acts.ts.
export const ACTS: Record<string, { parts?: string[]; strings?: string[] }> = {
  "karmir-kovy": {},
  "gety-chtrac-hop": {
    parts: ["hop-stand", "hop-crouch", "hop-fly", "hop-glad", "hop-wet", "hop-splash"],
    strings: ["hopIntro", "hopCall", "hopEarly", "hopRight"],
  },
  "esh-cexic-hanel": { parts: ["donkey", "pull-man", "pull-man-hard", "pull-man-down"] },
  "srti-karol": { parts: ["king-mustache-1", "king-mustache-2", "king-mustache-3", "king-razor"] },
  "nver-dziu-atamner": { parts: ["horse-shut"] },
  "mi-caghkov-garun": { parts: ["flower-small", "flower-small-2", "flower-sun"], strings: ["flowersEnough"] },
  izolent: {},
  "tasnerord-hark": { strings: ["cry", "thud"] },
  "dzu-goghacoghy": {},
  "kyachalin-sanr": {},
  "eshi-akanjin-qnac": {},
  "shnic-maz-pokel": { strings: ["hairOne", "hairMany"] },
  "esh-mi-satki": { parts: ["donkey"], strings: ["springOne", "springMany", "springHere"] },
  "vaghy-che-myus-ory": { strings: ["otherDay"] },
  "popok-tnkoghy": {
    parts: ["walnut-0", "walnut-1", "walnut-2", "walnut-3", "walnut-4", "walnut-nuts", "nut", "nut-open"],
    strings: ["walnutPlant", "walnutBlocked", "walnutGrows", "walnutRipe", "walnutGive", "walnutCopied", "walnutGiftSoon", "walnutGift", "walnutOwn", "walnutEaten"],
  },
};
