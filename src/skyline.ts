// What happens over the footer's skyline (browser only): what the day and the hour do to it, and the
// legends of its two cities, for whoever presses them. The ark came to rest on Ararat. In Munich the devil
// lost a bet about the windows of the Frauenkirche and stamped his foot; the print is still at the entrance.
import { hourIn, whereabouts, WAY } from "./journey";
import { holiday, luckOfTheDay, now, today } from "./today";

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, calm ? 0 : ms));
const fill = (text: string, v: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));

export function skyline(box: HTMLElement) {
  const texts = JSON.parse(box.querySelector("[data-texts]")!.textContent!) as Record<string, string>;
  const armenian = document.documentElement.lang === "hy" ? 1 : 0;
  const $ = <T extends Element = HTMLElement>(s: string) => box.querySelector<T>(s)!;
  const copy = (name: string) => box.querySelector<HTMLTemplateElement>(`template[data-part="${name}"]`)!.content.firstElementChild!.cloneNode(true) as SVGSVGElement;
  // Something that stands or flies on the skyline by itself.
  const put = (name: string, cls: string) => {
    const el = document.createElement("span");
    el.className = `on-sky ${cls} alive`;
    el.setAttribute("aria-hidden", "true");
    el.append(copy(name));
    box.append(el);
    return el;
  };
  let seen = false;
  new IntersectionObserver(([row]) => (seen = row.isIntersecting)).observe(box);

  // ---- where the donkey is today, in words
  const way = whereabouts();
  const line = document.querySelector<HTMLElement>("[data-way-line]")!;
  const km = way.heading === "munich" ? way.km : WAY - way.km;
  line.textContent =
    fill(way.resting ? (way.heading === "munich" ? texts.restMunich : texts.restYerevan) : way.heading === "munich" ? texts.toMunich : texts.toYerevan, {
      from: way.from[armenian],
      to: way.to[armenian],
      km: km.toLocaleString("en").replace(",", armenian ? " " : ","),
      left: (WAY - km).toLocaleString("en").replace(",", armenian ? " " : ","),
    }) + (way.asleep ? ` ${texts.asleep}` : "");
  line.hidden = false;

  // ---- the hour and the day
  const munich = hourIn("Europe/Berlin");
  box.classList.toggle("has-lights", munich >= 17 || munich < 7);
  // One city loses its mountains for a day, on another day the other one finds some.
  if (luckOfTheDay(5) === 0) {
    box.classList.add("is-hazy");
    $("[data-ararat]").title = texts.hazy;
  }
  if (luckOfTheDay(6, 1) === 0) {
    box.classList.add("has-alps");
    $("[data-munich]").title = texts.alps;
  }
  if (holiday === "april24") return; // a quiet day

  // ---- press Ararat: the ark, and the dove that goes to look for land
  let ark: Element | undefined;
  $("[data-ararat]").addEventListener("click", async () => {
    if (ark) return;
    const mountain = $("[data-ararat] svg");
    ark = copy("ark");
    ark.classList.add("beads-over", "ark", "alive");
    mountain.after(ark);
    box.classList.remove("is-hazy");
    await wait(1500);
    const dove = put("dove", "dove");
    const donkey = $("[data-donkey]");
    const [b, from] = [box.getBoundingClientRect(), ark.getBoundingClientRect()];
    // It flies to the first animal it sees, sits down on its head, and stays.
    const land = () => {
      const d = donkey.getBoundingClientRect();
      const left = donkey.classList.contains("faces-left");
      return { x: d.left - b.left + d.width * (left ? 0.02 : 0.72), y: d.top - b.top - 12 };
    };
    const [sx, sy] = [from.left - b.left + from.width / 2, from.top - b.top - 6];
    const steps = calm ? 0 : 46;
    for (let i = 0; i <= steps; i++) {
      const to = land();
      const t = i / (steps || 1);
      dove.style.transform = `translate(${Math.round(sx + (to.x - sx) * t)}px, ${Math.round(sy + (to.y - sy) * t - 26 * Math.sin(Math.PI * t) + 3 * Math.sin(i))}px)`;
      await wait(75);
    }
    dove.classList.remove("alive");
    dove.style.transform = "";
    donkey.append(dove);
    dove.classList.add("dove--home");
  });

  // ---- press the Frauenkirche: the devil finds out about the windows
  let angry = false;
  $("[data-munich]").addEventListener("click", async () => {
    if (angry) return;
    angry = true;
    const devil = put("devil", "devil");
    const away = calm ? 0 : 1;
    const go = async (from: number, to: number, ms: number) => {
      const n = Math.abs(to - from);
      for (let i = 0; i <= n; i++) {
        devil.style.setProperty("--out", String(from + Math.sign(to - from) * i));
        await wait(ms);
      }
    };
    await go(0, 16, 50); // out of the door, to the left
    devil.classList.remove("alive");
    await wait(650);
    for (let i = 0; i < 3; i++) {
      devil.classList.add("is-up");
      await wait(150);
      devil.classList.remove("is-up");
      box.classList.add("is-shaken");
      await wait(140);
      box.classList.remove("is-shaken");
      await wait(110);
    }
    const print = put("footprint", "footprint");
    print.classList.remove("alive");
    await wait(700);
    devil.classList.add("alive");
    if (away) await go(16, 75, 20); // and off with the wind
    devil.remove();
    $("[data-munich]").title = texts.footprint;
  });

  // ---- midnight of the new year, first in Yerevan, three hours later in Munich
  if (calm) return;
  const colors = ["red", "blue", "apricot", "pink", "green"];
  const rocket = async (from: number, to: number) => {
    const rocketAt = put("spark", "rocket");
    const color = `var(--bead-${colors[Math.floor(Math.random() * colors.length)]}, var(--flag-apricot))`;
    const x = box.clientWidth * (from + Math.random() * (to - from));
    const top = 34 + Math.random() * 30;
    rocketAt.style.setProperty("--fire", color);
    rocketAt.style.left = `${Math.round(x)}px`;
    for (let i = 0; i <= 12; i++) {
      rocketAt.style.bottom = `${Math.round((top * i * (24 - i)) / 144) + 24}px`;
      await wait(45);
    }
    for (const [name, ms] of [["burst-small", 110], ["burst", 260], ["burst-late", 300]] as const) {
      rocketAt.replaceChildren(copy(name));
      await wait(ms);
    }
    rocketAt.remove();
  };
  const midnight = (zone: string) => {
    const [d, h] = new Intl.DateTimeFormat("en-CA", { timeZone: zone, month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
      .format(now())
      .split(", ");
    return d === "01-01" && h.startsWith("00");
  };
  setInterval(() => {
    if (!seen || document.hidden) return;
    if (midnight("Asia/Yerevan")) rocket(0.04, 0.36);
    if (midnight("Europe/Berlin")) rocket(0.74, 0.96);
  }, 650);
  // For everybody who sleeps through midnight: the New Year tree sets one off when pressed.
  if (today.endsWith("12-31") || today.endsWith("01-01")) {
    const tree = $<SVGElement>(".holiday--newyear");
    tree.classList.add("can-press");
    tree.addEventListener("click", () => rocket(0.4, 0.62));
  }
}
