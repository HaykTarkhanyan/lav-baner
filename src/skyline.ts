// What happens over the footer's skyline (browser only): what the day and the hour do to it, and the
// legends of its two ends, for whoever presses them. The ark came to rest on Ararat. The master who built
// Tatev asked for wings when the dome was done, "ta tev", and flew away; that is one story of its name.
import { hourInYerevan, whereabouts, WAY } from "./journey";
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
  new IntersectionObserver(([row]) => {
    seen = row.isIntersecting;
    if (seen) box.classList.add("is-up"); // the first time somebody turns to this page of the pop-up book
  }, { threshold: 0.35 }).observe(box);

  // ---- where the donkey is today, in words
  const way = whereabouts();
  const line = document.querySelector<HTMLElement>("[data-way-line]")!;
  const km = way.heading === "tatev" ? way.km : WAY - way.km;
  line.textContent =
    fill(way.resting ? (way.heading === "tatev" ? texts.restTatev : texts.restYerevan) : way.heading === "tatev" ? texts.toTatev : texts.toYerevan, {
      from: way.from[armenian],
      to: way.to[armenian],
      km: km.toLocaleString("en").replace(",", armenian ? " " : ","),
      left: (WAY - km).toLocaleString("en").replace(",", armenian ? " " : ","),
    }) + (way.asleep ? ` ${texts.asleep}` : "");
  line.hidden = false;

  // ---- the hour and the day
  const hour = hourInYerevan();
  box.classList.toggle("has-lights", hour >= 17 || hour < 7);
  // About one day in five the mountain is in the haze.
  if (luckOfTheDay(5) === 0) {
    box.classList.add("is-hazy");
    $("[data-ararat]").title = texts.hazy;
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

  // ---- press Tatev: its master builder stands on the dome he has finished, and gets what he asks for
  let flown = false;
  $("[data-tatev]").addEventListener("click", async () => {
    if (flown) return;
    flown = true;
    const [b, church] = [box.getBoundingClientRect(), $("[data-tatev] svg").getBoundingClientRect()];
    const master = put("master", "master");
    const [x, y] = [church.left - b.left + church.width * 0.513, church.top - b.top];
    const at = (dx: number, dy: number) => (master.style.transform = `translate(${Math.round(x + dx)}px, ${Math.round(y + dy)}px) translate(-50%, -100%)`);
    at(0, 0);
    await wait(1100);
    master.replaceChildren(copy("master-flies"));
    await wait(1300); // trying them out
    for (let i = 0; i <= 70 && !calm; i++) {
      at(-6 * i, -i * 0.9 + 5 * Math.sin(i / 3)); // over the way the donkey came, and out of the picture
      await wait(70);
    }
    master.remove();
    $("[data-tatev]").title = texts.wings;
  });

  // ---- midnight of the new year, by the clock in Yerevan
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
  const midnight = () => {
    const [d, h] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Yerevan", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
      .format(now())
      .split(", ");
    return d === "01-01" && h.startsWith("00");
  };
  setInterval(() => {
    if (!seen || document.hidden) return;
    if (midnight()) rocket(0.04, 0.96); // all over the country
  }, 650);
  // For everybody who sleeps through midnight: the New Year tree sets one off when pressed.
  if (today.endsWith("12-31") || today.endsWith("01-01")) {
    const tree = $<SVGElement>(".holiday--newyear");
    tree.classList.add("can-press");
    tree.addEventListener("click", () => rocket(0.4, 0.62));
  }
}
