// Press a saying's picture on its page and it acts the saying out. One short scene each, and the scene
// has to be the saying: the red cow can't be repainted, the thief takes the word "egg" and then the word
// "horse", and hop said too early ends in the river. Loaded only on pages of sayings that have a scene.
//
// A scene gets a Stage: the picture's own moving parts, more parts from src/beads/acts.txt, a line of text
// and buttons under the picture. For visitors who asked for less motion every wait is over at once, so a
// scene jumps to its end.
import { addDays, daysBetween, longDate, today, weekday } from "./today";
import { cutCells } from "./paper/cut";
import { given, isRipe, plant, planted, ripeOn, stageOf } from "./walnut";

export type Strings = Record<string, string>;
type Cell = { x: number; y: number };

const NS = "http://www.w3.org/2000/svg";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, calm ? 0 : ms));
const between = (a: number, b: number) => a + Math.random() * (b - a);
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k) => String(values[k]));

// The beads a piece was cut from (Beads.astro writes them down on pages with a scene), and back to paper.
const cellsOf = (path: SVGPathElement): Cell[] => {
  if (!path.dataset.cells) throw new Error("This piece does not know its beads: <Beads cells> is missing");
  return path.dataset.cells.split(" ").map((c) => ({ x: Number(c.split(",")[0]), y: Number(c.split(",")[1]) }));
};
const beads = cutCells;
// Shows only what is left of `x`, like a sheet pulled over the picture.
let windows = 0;
function uncover(on: Element[], from: number) {
  const clip = document.createElementNS(NS, "clipPath");
  clip.id = `window-${windows++}`;
  const rect = document.createElementNS(NS, "rect");
  for (const [k, v] of Object.entries({ x: -20, y: -40, height: 120, width: Math.max(0, from + 20) })) rect.setAttribute(k, String(v));
  clip.append(rect);
  on[0].closest("svg")!.append(clip);
  on.forEach((el) => el.setAttribute("clip-path", `url(#${clip.id})`));
  return { to: (x: number) => rect.setAttribute("width", String(Math.max(0, x + 20))), remove: () => clip.remove() };
}
const pathIn = (parent: Element, color: string, cells: Cell[]) => {
  const p = document.createElementNS(NS, "path");
  p.setAttribute("class", `c-${color}`);
  p.setAttribute("d", beads(cells));
  parent.append(p);
  return p;
};
const move = (el: Element, x: number, y: number) => el.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`);
const show = (el: Element, on = true) => el.toggleAttribute("data-off", !on);

class Stage {
  svg: SVGSVGElement;
  lang: string;
  constructor(public art: HTMLElement, public box: HTMLElement, public t: Strings) {
    this.svg = art.querySelector("svg")!;
    this.lang = document.documentElement.lang;
  }
  // The picture's own parts with these motions; a scene that uses them stops their loop first.
  own(...motions: string[]) {
    return motions.flatMap((m) => [...this.svg.querySelectorAll<SVGGElement>(`:scope > .m-${m}`)]);
  }
  still() {
    this.art.classList.add("is-acting");
  }
  loose() {
    this.art.classList.remove("is-acting");
  }
  part(name: string, behind = false): SVGGElement {
    const from = this.box.querySelector<HTMLTemplateElement>(`template[data-part="${name}"]`)!.content.querySelector("svg")!;
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "part");
    g.append(...[...from.children].map((c) => c.cloneNode(true)));
    if (behind) this.svg.prepend(g);
    else this.svg.append(g);
    return g;
  }
  line = (text: string) => {
    this.box.querySelector("[data-line]")!.textContent = text;
  };
  button(text: string, onPress: (b: HTMLButtonElement) => void) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = text;
    b.addEventListener("click", () => onPress(b));
    this.box.querySelector("[data-buttons]")!.append(b);
    return b;
  }
  // The picture itself is the button. A press during a scene does nothing.
  onPress(scene: () => void | Promise<void>) {
    this.art.classList.add("can-act");
    this.art.setAttribute("role", "button");
    this.art.setAttribute("aria-label", this.t.press);
    this.art.tabIndex = 0;
    this.art.title = this.t.press;
    let busy = false;
    const go = async () => {
      if (busy) return;
      busy = true;
      try {
        await scene();
      } finally {
        busy = false;
      }
    };
    this.art.addEventListener("click", go);
    this.art.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      go();
    });
  }
  // Whether somebody can see the picture: loops wait for this.
  seen = false;
  watch() {
    new IntersectionObserver(([row]) => (this.seen = row.isIntersecting)).observe(this.art);
  }
  async whenSeen() {
    while (!this.seen || document.hidden) await new Promise((r) => setTimeout(r, 400));
  }
}

const title = () => document.querySelector<HTMLElement>(".ep-saying")!;

// Words of the page as single elements, so one can be taken away. Screen readers keep the whole sentence.
function split(el: HTMLElement): HTMLElement[] {
  el.setAttribute("aria-label", el.textContent!.trim());
  const words = el.textContent!.trim().split(/(\s+)/);
  el.replaceChildren(
    ...words.map((w) => {
      if (!w.trim()) return document.createTextNode(w);
      const s = document.createElement("span");
      s.className = "act-word";
      s.textContent = w;
      return s;
    }),
  );
  return [...el.querySelectorAll<HTMLElement>(".act-word")];
}

const SCENES: Record<string, (s: Stage) => void> = {
  // «Կարմիր կովը կաշին չի փոխում»: paint it. It doesn't take.
  "karmir-kovy"(s) {
    const reds = [...s.svg.querySelectorAll<SVGPathElement>(".c-red, .c-red-dark")];
    const coats = ["green", "blue", "apricot", "pink"];
    let n = 0;
    s.onPress(async () => {
      s.still();
      const coat = coats[n++ % coats.length];
      // A second skin over every red piece, uncovered from the tail to the head.
      const skins = reds.map((red) => {
        const skin = red.cloneNode() as SVGPathElement;
        skin.setAttribute("class", `c-${coat}${red.classList.contains("whole") ? " whole" : ""}`);
        if (red.classList.contains("c-red-dark")) skin.style.filter = "brightness(0.78)";
        red.after(skin);
        return skin;
      });
      const paint = uncover(skins, -2);
      for (let x = -2; x <= 32; x++) {
        paint.to(x);
        await wait(24);
      }
      await wait(900);
      // The color runs off again, from the head to the tail.
      for (let x = 32; x >= -2; x--) {
        paint.to(x);
        await wait(20);
      }
      skins.forEach((x) => x.remove());
      paint.remove();
      s.loose();
    });
  },

  // «Գետը չթռած հոպ մի ասա»: he jumps when he is ready. Say hop before that and he falls in.
  "gety-chtrac-hop"(s) {
    s.still();
    s.own("g1", "g2", "g3").forEach((g) => g.remove());
    const pose = {
      stand: s.part("hop-stand"),
      crouch: s.part("hop-crouch"),
      fly: s.part("hop-fly"),
      glad: s.part("hop-glad"),
      wet: s.part("hop-wet", true), // behind the river
      splash: s.part("hop-splash"),
    };
    const strike = (name: keyof typeof pose, x = 0, y = 0) => {
      Object.entries(pose).forEach(([k, g]) => show(g, k === name));
      move(pose[name], x, y);
    };
    let phase: "bank" | "air" | "across" | "over" = "bank";
    let turn = 0;
    let at = { x: 0, y: 0 };

    const early = async () => {
      const mine = ++turn;
      phase = "over";
      for (let x = Math.max(at.x, 1), y = at.y; y < 6; y++, x += x < 9 ? 3 : 0) {
        strike("fly", x, y);
        await wait(45);
      }
      strike("wet");
      show(pose.splash);
      pose.splash.classList.add("alive");
      pose.wet.classList.add("alive");
      s.line(s.t.hopEarly);
      await wait(700);
      show(pose.splash, false);
      await wait(2600);
      if (mine === turn) begin();
    };
    const right = async () => {
      const mine = ++turn;
      phase = "over";
      pose.glad.classList.add("alive");
      s.line(s.t.hopRight);
      await wait(3000);
      if (mine === turn) begin();
    };
    async function begin() {
      const mine = ++turn;
      const on = () => mine === turn;
      phase = "bank";
      at = { x: 0, y: 0 };
      strike("stand");
      s.line(s.t.hopIntro);
      if (calm) {
        // Without motion there is nothing to wait for: the first hop is early, the next one is right.
        await new Promise((r) => setTimeout(r, 0));
        return;
      }
      await s.whenSeen();
      // He makes up his mind, sometimes more than once.
      for (let feints = Math.floor(between(1, 4)); feints > 0; feints--) {
        await wait(between(700, 1700));
        if (!on()) return;
        strike("crouch");
        await wait(between(220, 420));
        if (!on()) return;
        if (feints > 1) strike("stand");
      }
      phase = "air";
      for (let i = 0; i <= 10; i++) {
        at = { x: 1 + i * 2, y: Math.round(-7 * Math.sin((i / 10) * Math.PI)) + 3 };
        strike("fly", at.x, at.y);
        await wait(62);
        if (!on()) return;
      }
      phase = "across";
      pose.glad.classList.remove("alive");
      strike("glad");
      await wait(4200);
      if (on()) begin();
    }
    let calmTurn = 0;
    s.button(s.t.hopCall, () => {
      if (calm) {
        if (calmTurn++ % 2) {
          strike("glad");
          s.line(s.t.hopRight);
        } else {
          strike("wet");
          s.line(s.t.hopEarly);
        }
      } else if (phase === "across") right();
      else if (phase !== "over") early();
    });
    s.watch();
    begin();
  },

  // «Էշը ցեխից հանել»: pull, and don't stop pulling.
  "esh-cexic-hanel"(s) {
    const [donkey, man] = [s.own("bob")[0], s.own("sway")[0]];
    const mud = s.svg.querySelector(":scope > g:not([class])")!;
    const DEEP = 2;
    const OUT = -4;
    let began = false;
    let depth = 0;
    let slip = 0;
    let parts: Record<"donkey" | "pull" | "hard" | "down", SVGGElement>;
    const ground = document.createElementNS(NS, "g"); // cuts off what is under the ground
    const place = () => move(parts.donkey, 0, depth);
    const strike = (name: "pull" | "hard" | "down") => (["pull", "hard", "down"] as const).forEach((k) => show(parts[k], k === name));

    s.onPress(async () => {
      if (!began) {
        began = true;
        s.still();
        donkey.remove();
        man.remove();
        const clip = document.createElementNS(NS, "clipPath");
        clip.id = "ground";
        clip.innerHTML = '<rect x="-5" y="-30" width="80" height="46.5"/>';
        s.svg.prepend(clip, ground);
        ground.setAttribute("clip-path", "url(#ground)");
        parts = { donkey: s.part("donkey"), pull: s.part("pull-man"), hard: s.part("pull-man-hard"), down: s.part("pull-man-down") };
        ground.append(parts.donkey);
      } else if (depth <= OUT) {
        // Again: back into the mud.
        depth = 0;
        move(mud, 0, 0);
        strike("pull");
        place();
        return;
      }
      clearInterval(slip);
      strike("hard");
      depth = began && depth === 0 && !slip ? DEEP : depth - 1; // the first pull only makes it worse
      place();
      await wait(130);
      if (depth > OUT) {
        strike("pull");
        slip = window.setInterval(() => {
          if (depth < DEEP) depth++;
          place();
        }, 1500);
        return;
      }
      slip = 0;
      strike("down");
      move(mud, 0, 1);
      for (let i = 0; i < 6; i++) {
        move(parts.donkey, 0, OUT - (i % 2 ? 0 : 1));
        await wait(130);
      }
    });
  },

  // «Սրտի կառոլը միակ կառոլն ա, որ բեղեր չունի»: and he intends to stay that way.
  "srti-karol"(s) {
    s.onPress(async () => {
      s.still();
      const stages = ["king-mustache-1", "king-mustache-2", "king-mustache-3"].map((n) => s.part(n));
      stages.forEach((g) => show(g, false));
      for (const g of stages) {
        stages.forEach((x) => show(x, x === g));
        await wait(170);
      }
      await wait(1100);
      const mustache = stages[2];
      const razor = s.part("king-razor");
      const falling = document.createElementNS(NS, "g");
      s.svg.append(falling);
      const box = mustache.getBBox();
      const left = uncover([mustache], 60);
      let scraps: { el: SVGPathElement; x: number; y: number; turn: number }[] = [];
      // The razor goes from right to left; what it has passed falls down in scraps.
      for (let x = 2; x >= -13 || scraps.length; x--) {
        move(razor, Math.max(x, -13), 0);
        show(razor, x >= -13);
        if (x >= -13) left.to(x + 14.5);
        if (x >= -13 && x + 15 >= box.x && x + 15 <= box.x + box.width) {
          const el = document.createElementNS(NS, "path");
          el.setAttribute("class", "c-ink");
          el.setAttribute("d", "M-.7 -.3L.5 -.6L.8 .4L-.2 .7Z");
          falling.append(el);
          scraps.push({ el, x: x + 15, y: box.y + box.height * Math.random(), turn: Math.random() * 90 });
        }
        for (const p of scraps) {
          p.y += 1.1;
          p.turn += 25;
          p.el.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${Math.round(p.turn)})`);
        }
        scraps.filter((p) => p.y >= 24).forEach((p) => p.el.remove());
        scraps = scraps.filter((p) => p.y < 24);
        await wait(55);
      }
      left.remove();
      [razor, falling, ...stages].forEach((g) => g.remove());
      s.loose();
    });
  },

  // «Նվեր տված ձիու ատամներին չեն նայում»: come closer to look and it shuts its mouth.
  "nver-dziu-atamner"(s) {
    s.still();
    const jaws = s.own("f1", "f2");
    const shut = s.part("horse-shut");
    show(shut, false);
    const look = (on: boolean) => {
      show(shut, on);
      jaws.forEach((g) => show(g, !on));
    };
    s.art.addEventListener("pointerenter", () => look(true));
    s.art.addEventListener("pointerleave", () => look(false));
  },

  // «Մի ծաղկով գարուն չի գա»: so plant more of them.
  "mi-caghkov-garun"(s) {
    const NEED = 9; // the one in the picture and eight more
    const snow = [...s.svg.querySelectorAll<SVGPathElement>(":scope > g:not([class]) .c-faint")];
    const all = snow.map((p) => cellsOf(p));
    const whole = snow.map((p) => p.getAttribute("d")!);
    const lay = (p: SVGPathElement, d: string) => [p, p.previousElementSibling!].forEach((x) => x.setAttribute("d", d)); // and its shadow
    const order = all.flat().sort((a, b) => ((a.x * 7 + a.y * 13) % 29) - ((b.x * 7 + b.y * 13) % 29));
    const spots = [2, 21, 6, 25, 9, 18, 0, 23];
    const added: Element[] = [];
    let flowers = 1;
    s.onPress(async () => {
      s.still();
      if (flowers === NEED) {
        added.splice(0).forEach((g) => g.remove());
        snow.forEach((p, i) => lay(p, whole[i]));
        s.own("fall").forEach((g) => show(g));
        flowers = 1;
        s.line("");
        s.loose();
        return;
      }
      const small = flowers % 3 === 0;
      const g = s.part(small ? "flower-small-2" : "flower-small");
      const x = spots[flowers - 1];
      added.push(g);
      for (let y = 17; y >= (small ? 12 : 13); y--) {
        move(g, x, y);
        await wait(45);
      }
      flowers++;
      const gone = new Set(order.slice(0, Math.round((order.length * (flowers - 1)) / (NEED - 1))));
      snow.forEach((p, i) => lay(p, beads(all[i].filter((c) => !gone.has(c)))));
      s.own("fall").forEach((f, i) => show(f, i >= Math.floor((flowers * 3) / NEED)));
      if (flowers === NEED) {
        const sun = s.part("flower-sun");
        sun.classList.add("alive");
        added.push(sun);
        s.line(s.t.flowersEnough);
      } else s.loose();
    });
  },

  // «Բոլոր պրոբլեմները, որ իզոլենտով չեն լուծվում, լուծվում են շատ իզոլենտով»
  izolent(s) {
    const h1 = title();
    h1.classList.add("act-loose");
    const LEAN = [5, 3.6, 2.4, 1.2, 0.5, 0];
    const strips: Element[] = [];
    let step = -1;
    s.onPress(async () => {
      if (step === LEAN.length - 1) {
        // Fixed. One more press takes it all off again.
        strips.splice(0).forEach((x) => x.remove());
        step = -1;
        h1.style.rotate = "0deg";
        return;
      }
      step++;
      if (step > 0) {
        // Across the edges of the words, where tape would hold them to the page.
        const range = document.createRange();
        range.selectNodeContents(h1.firstChild!);
        const lines = [...range.getClientRects()];
        const last = lines[lines.length - 1].width;
        const [x, y, lean] = [
          [lines[0].width - 6, 6, 38],
          [6, 4, -38],
          [lines[0].width / 2, 0, 86],
          [last - 10, h1.offsetHeight - 4, -42],
          [14, h1.offsetHeight - 2, 40],
        ][step - 1];
        const long = 11;
        const strip = document.createElementNS(NS, "svg");
        strip.setAttribute("class", "beads act-tape");
        strip.setAttribute("viewBox", `-.5 -.5 ${long + 1} 4`);
        strip.setAttribute("aria-hidden", "true");
        strip.style.cssText = `--bead-teal:#3f63b5;--w:${long + 1};--h:4;left:${x}px;top:${y}px;rotate:${lean}deg`;
        // Torn ends: every second row starts a bead later.
        pathIn(strip, "blue", Array.from({ length: 4 * long }, (_, i) => ({ x: (i % long) + (Math.floor(i / long) % 2), y: Math.floor(i / long) })));
        strips.push(strip);
        h1.append(strip);
      }
      h1.style.rotate = `${LEAN[step]}deg`;
      await wait(120);
    });
  },

  // The difference between the 10th floor and the 1st.
  "tasnerord-hark"(s) {
    const man = s.own("drip")[0];
    const cry = document.createElement("p");
    cry.className = "act-cry";
    cry.setAttribute("aria-live", "polite");
    s.art.append(cry);
    const { cry: scream, thud } = s.t;
    let high = true;
    s.onPress(async () => {
      s.still();
      s.own("wink").forEach((g) => show(g, false));
      cry.textContent = "";
      const grow = async (each: number) => {
        for (let i = 1; i <= scream.length; i++) {
          cry.textContent = `${cry.dataset.before ?? ""}${scream.slice(0, i)}`;
          await wait(each);
        }
      };
      const land = async () => {
        s.art.classList.add("act-thud");
        await wait(260);
        s.art.classList.remove("act-thud");
      };
      cry.dataset.before = "";
      if (high) {
        const down = (async () => {
          for (let y = 0; y <= 13; y++) {
            move(man, 0, y);
            await wait(70);
          }
        })();
        await grow(120);
        await down;
        cry.textContent += ` ${thud}`;
        await land();
      } else {
        move(man, 0, 11);
        await wait(500);
        move(man, 0, 13);
        cry.dataset.before = `${thud} `;
        cry.textContent = thud;
        await land();
        await grow(120);
      }
      high = !high;
      await wait(1500);
      move(man, 0, high ? 0 : 11);
    });
  },

  // «Ձու գողացողը ձի էլ կգողանա»: first the word "egg", then the word "horse", then everything.
  "dzu-goghacoghy"(s) {
    s.still();
    const [egg, horse] = [s.own("f1")[0], s.own("f2")[0]];
    show(egg, false);
    horse.classList.add("part-on"); // drawn as the second frame, which is invisible at rest
    show(horse, false);
    const words = split(title());
    const literal = document.querySelector<HTMLElement>(".ep-literal");
    const english = literal ? split(literal) : [];
    const loot = [
      [words[0], ...english.filter((w) => /^egg/.test(w.textContent!))],
      [words[2], ...english.filter((w) => /^horse/.test(w.textContent!))],
    ];
    loot.push([...words, ...english].filter((w) => !loot.flat().includes(w)));
    const flights = new Map<HTMLElement, Animation>();
    const take = (list: HTMLElement[]) =>
      Promise.all(
        list.map((w, i) => {
          const hand = s.svg.getBoundingClientRect();
          const r = w.getBoundingClientRect();
          const to = `translate(${hand.left + hand.width * 0.45 - r.left - r.width / 2}px, ${hand.top + hand.height * 0.45 - r.top - r.height / 2}px) scale(0.1)`;
          const a = w.animate([{ transform: "none", opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: to, opacity: 0 }], {
            duration: calm ? 1 : 480,
            delay: calm ? 0 : i * 40,
            easing: "cubic-bezier(.5,0,.8,.6)",
            fill: "both",
          });
          flights.set(w, a);
          return a.finished;
        }),
      );
    let n = 0;
    s.onPress(async () => {
      await take(loot[n]);
      show(egg, n === 0);
      show(horse, n >= 1);
      if (++n < loot.length) return;
      // Off with everything. After a while his conscience wakes up.
      for (let x = 0; x < 60; x += 2) {
        for (const g of s.svg.children) move(g, x, 0);
        await wait(26);
      }
      await wait(1600);
      for (let x = 60; x >= 0; x -= 2) {
        for (const g of s.svg.children) move(g, x, 0);
        await wait(26);
      }
      show(egg, false);
      show(horse, false);
      flights.forEach((a) => a.reverse());
      await Promise.all([...flights.values()].map((a) => a.finished));
      flights.forEach((a) => a.cancel());
      flights.clear();
      n = 0;
    });
  },

  // «Քյաչալին ինչ ա պետք, մի հատ սանր»: one hair, for a moment.
  "kyachalin-sanr"(s) {
    const comb = s.own("slide")[0];
    s.onPress(async () => {
      s.still();
      move(comb, -9, 0);
      const hair = document.createElementNS(NS, "g");
      s.svg.append(hair);
      const curl = [[11, -1], [11, -2], [12, -3], [13, -3], [13, -2]].map(([x, y]) => ({ x, y }));
      const path = pathIn(hair, "ink", []);
      for (let i = 1; i <= curl.length; i++) {
        path.setAttribute("d", beads(curl.slice(0, i)));
        await wait(150);
      }
      await wait(700);
      for (let x = -9; x <= 16; x++) {
        move(comb, x, 0);
        if (x > 2) move(hair, x - 2, -1); // it goes with the comb
        await wait(45);
      }
      await wait(500);
      hair.remove();
      move(comb, 0, 0);
      s.loose();
    });
  },

  // «Էշի ականջին քնած»: nothing wakes him. Try.
  "eshi-akanjin-qnac"(s) {
    const sleeper = s.own("bob")[0];
    let tries = 0;
    s.onPress(async () => {
      s.still();
      tries++;
      for (const x of [1, -1, 1, 0]) {
        move(sleeper, x, 0);
        await wait(80);
      }
      // He turns over and sleeps on, a little deeper.
      const big = document.createElementNS(NS, "g");
      s.svg.append(big);
      const size = 3 + Math.min(tries, 5);
      const z = Array.from({ length: size }, (_, i) => [
        { x: i, y: 0 },
        { x: size - 1 - i, y: i },
        { x: i, y: size - 1 },
      ]).flat();
      pathIn(big, "ink", z);
      for (let i = 0; i < 9; i++) {
        move(big, 12 + i * 1.5, 0 - size - i);
        await wait(110);
      }
      big.remove();
    });
  },

  // «Շնից մազ պոկելն էլ ա քյար»: one hair at a time. The browser keeps count.
  "shnic-maz-pokel"(s) {
    const tweezers = s.own("bob")[0];
    let hairs = 0;
    try {
      hairs = Number(localStorage.getItem("hairs")) || 0;
    } catch (err) {
      console.warn("The browser blocks storage, so the hairs are counted for this visit only.", err);
    }
    const tell = () => s.line(hairs ? fill(hairs === 1 ? s.t.hairOne : s.t.hairMany, { n: hairs }) : "");
    tell();
    s.onPress(async () => {
      s.still();
      for (let y = 0; y > -5; y--) {
        move(tweezers, 0, y);
        await wait(45);
      }
      hairs++;
      try {
        localStorage.setItem("hairs", String(hairs));
      } catch {
        // Said once above.
      }
      tell();
      await wait(260);
      for (let y = -5; y <= 0; y++) {
        move(tweezers, 0, y);
        await wait(45);
      }
      s.loose();
    });
  },

  // «Էշ մի սատկի, գարուն ա գալիս»: how long it still has to hold on. In Armenia spring begins on 1 March.
  "esh-mi-satki"(s) {
    const [y, m] = today.split("-").map(Number);
    if (m >= 3 && m <= 5) {
      s.still();
      for (const g of [...s.svg.children]) if (!g.matches(".m-g1")) g.remove(); // the flower stays
      move(s.part("donkey"), -2, -9);
      s.line(s.t.springHere);
      return;
    }
    const next = `${m > 5 ? y + 1 : y}-03-01`;
    const days = daysBetween(today, next);
    s.line(fill(days === 1 ? s.t.springOne : s.t.springMany, { n: days }));
  },

  // «Վաղը չէ մյուս օրը»: which day that is.
  "vaghy-che-myus-ory"(s) {
    const day = addDays(today, 2);
    s.line(fill(s.t.otherDay, { weekday: weekday(s.lang, day), date: longDate(s.lang, day) }));
  },

  // «Պոպոկ տնկողը պոպոկ չի ուտում»: see src/walnut.ts.
  "popok-tnkoghy"(s) {
    const pot = document.createElement("span");
    pot.className = "act-walnut";
    s.art.append(pot);
    const drawTree = (day: string) => {
      const svg = s.box.querySelector<HTMLTemplateElement>(`template[data-part="walnut-${stageOf(day)}"]`)!.content.querySelector("svg")!.cloneNode(true) as SVGSVGElement;
      if (isRipe(day)) {
        const nuts = document.createElementNS(NS, "g");
        nuts.setAttribute("class", "part alive act-nuts");
        nuts.append(...[...s.box.querySelector<HTMLTemplateElement>('template[data-part="walnut-nuts"]')!.content.querySelector("svg")!.children].map((c) => c.cloneNode(true)));
        svg.append(nuts);
      }
      pot.replaceChildren(svg);
    };
    const on = (iso: string) => longDate(s.lang, iso, true);
    const link = (day: string) => `${location.origin}${location.pathname}?from=${day}`;

    const mine = () => {
      const day = planted();
      if (!day) {
        s.line("");
        const b = s.button(s.t.walnutPlant, () => {
          try {
            plant();
          } catch (err) {
            console.error("Planting failed:", err);
            s.line(s.t.walnutBlocked);
            return;
          }
          b.remove();
          mine();
          pot.classList.add("act-planted");
        });
        return;
      }
      drawTree(day);
      s.line(isRipe(day) ? s.t.walnutRipe : fill(s.t.walnutGrows, { day: on(day), ripe: on(ripeOn(day)) }));
      s.button(s.t.walnutGive, async (b) => {
        const url = link(day);
        if (navigator.share && matchMedia("(pointer: coarse)").matches) {
          try {
            await navigator.share({ url });
          } catch (err) {
            if ((err as Error).name !== "AbortError") throw err;
          }
          return;
        }
        try {
          await navigator.clipboard.writeText(url);
          b.textContent = s.t.walnutCopied;
        } catch (err) {
          console.error("Copying the link failed:", err);
          b.textContent = url; // then it can be copied by hand
        }
        setTimeout(() => (b.textContent = s.t.walnutGive), 2400);
      });
    };

    const day = given();
    if (!day) return mine();
    // Somebody was given this tree. On such a visit the saying is written by hand (Tumanyan's).
    title().classList.add("hand");
    drawTree(day);
    if (!isRipe(day)) {
      s.line(fill(s.t.walnutGiftSoon, { day: on(day), ripe: on(ripeOn(day)) }));
      return;
    }
    s.line(fill(s.t.walnutGift, { day: on(day) }));
    let eaten = false;
    s.onPress(async () => {
      if (eaten) return;
      if (planted() === day) return s.line(s.t.walnutOwn);
      eaten = true;
      const template = (n: string) => s.box.querySelector<HTMLTemplateElement>(`template[data-part="${n}"]`)!.content.querySelector("svg")!.cloneNode(true) as SVGSVGElement;
      pot.querySelector(".act-nuts .m")?.remove();
      const nut = document.createElement("span");
      nut.className = "act-nut";
      nut.append(template("nut"));
      s.art.append(nut);
      await wait(900);
      nut.replaceChildren(template("nut-open"));
      await wait(500);
      s.line(s.t.walnutEaten);
      if (!planted()) {
        const b = s.button(s.t.walnutPlant, () => {
          plant();
          b.remove();
          history.replaceState(null, "", location.pathname);
          title().classList.remove("hand");
          nut.remove();
          mine();
        });
      }
    });
  },
};

export function perform() {
  const box = document.querySelector<HTMLElement>("[data-act-box]");
  const art = document.querySelector<HTMLElement>("[data-act]");
  if (!box || !art) return;
  const scene = SCENES[art.dataset.act!];
  if (!scene) throw new Error(`No scene for "${art.dataset.act}" in src/acts.ts`);
  scene(new Stage(art, box, JSON.parse(box.querySelector("[data-strings]")!.textContent!) as Strings));
}
