// Citat dana: a night scene of mountain ridges and a pine forest under the moon, with today's quote on the sky.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const MONTHS = ["januar", "februar", "mart", "april", "maj", "jun", "jul", "avgust", "septembar", "oktobar", "novembar", "decembar"];
const sayDate = day => { const p = partsOf(day); return p.n + ". " + MONTHS[p.month - 1]; };

// [quote, author, who they were]
const QUOTES = [
  ["Imaš moć nad svojim umom, ne nad spoljnim događajima.", "Marko Aurelije", "rimski car i filozof"],
  ["Češće patimo u mašti nego u stvarnosti.", "Seneka", "rimski filozof"],
  ["Nije slobodan onaj ko ne vlada sobom.", "Epiktet", "grčki stoik"],
  ["Ko ima zašto da živi, podneće gotovo svako kako.", "Fridrih Niče", "nemački filozof"],
  ["Najmračnije je uvek pred zoru.", "Tomas Fuler", "engleski propovednik"],
  ["Mi smo ono što stalno činimo.", "Vil Djurant", "američki istoričar"],
  ["Uradi šta možeš, sa onim što imaš, tu gde jesi.", "Teodor Ruzvelt", "predsednik SAD"],
  ["Uvek deluje nemoguće dok se ne uradi.", "Nelson Mandela", "predsednik Južne Afrike"],
  ["Svako ima plan dok ne dobije udarac u usta.", "Majk Tajson", "bokser"],
  ["Pati sada, pa živi ostatak života kao šampion.", "Muhamed Ali", "bokser"],
  ["Tama ne može da otera tamu; to može samo svetlost.", "Martin Luter King", "borac za ljudska prava"],
  ["Upij ono što je korisno, odbaci ono što nije.", "Brus Li", "borilački majstor"],
  ["Padao sam iznova i iznova. Zato i uspevam.", "Majkl Džordan", "košarkaš"],
  ["Sadašnjost je njihova; budućnost je moja.", "Nikola Tesla", "pronalazač"],
  ["Ostani gladan. Ostani lud.", "Stiv Džobs", "osnivač Apple-a"],
  ["Teškoće jačaju um kao što rad jača telo.", "Seneka", "rimski filozof"],
  ["Ono što stoji na putu, postaje put.", "Marko Aurelije", "rimski car i filozof"],
  ["Reci sebi ko želiš da budeš, pa radi šta moraš.", "Epiktet", "grčki stoik"],
  ["Drvo raste do neba samo ako koren dopre do pakla.", "Karl Gustav Jung", "psihijatar"],
  ["Put od hiljadu milja počinje jednim korakom.", "Lao Ce", "kineski filozof"],
  ["Karakter je sudbina.", "Heraklit", "grčki filozof"],
  ["Nemoguće je reč iz rečnika budala.", "Napoleon Bonaparta", "francuski car"],
  ["Genijalnost je 1% inspiracije i 99% znoja.", "Tomas Edison", "pronalazač"],
  ["Nije važno da li padneš, već da li ustaneš.", "Vins Lombardi", "američki trener"],
  ["Usred haosa krije se i prilika.", "Sun Cu", "kineski strateg"],
  ["Snaga ne dolazi od pobeda, već iz borbe.", "Arnold Švarceneger", "glumac i bodibilder"],
  ["Usred zime otkrio sam u sebi nepobedivo leto.", "Alber Kami", "francuski pisac"],
  ["Ono što me ne ubije, čini me jačim.", "Fridrih Niče", "nemački filozof"],
  ["Misliš li da možeš ili ne možeš, u pravu si.", "Henri Ford", "industrijalac"],
  ["Niko ne može da te ponizi bez tvog pristanka.", "Elenor Ruzvelt", "prva dama SAD"],
  ["Dok odlažemo, život prolazi.", "Seneka", "rimski filozof"],
  ["Ne raspravljaj kakav je dobar čovek. Budi to.", "Marko Aurelije", "rimski car i filozof"],
  ["Budi kao voda, prijatelju.", "Brus Li", "borilački majstor"],
  ["Ne broj dane, učini da dani vrede.", "Muhamed Ali", "bokser"],
  ["Svet slomi svakoga, a mnogi postanu jači na prelomu.", "Ernest Hemingvej", "američki pisac"],
  ["Veruj da možeš i već si na pola puta.", "Teodor Ruzvelt", "predsednik SAD"],
  ["Nikad ne odustaj. Nikad, nikad, nikad.", "Vinston Čerčil", "britanski premijer"],
  ["Za srećan život potrebno je vrlo malo.", "Marko Aurelije", "rimski car i filozof"],
  ["Nije važno šta ti se desi, već kako reaguješ.", "Epiktet", "grčki stoik"],
  ["Promašiš 100% šuteva koje ne uputiš.", "Vejn Grecki", "hokejaš"],
  ["Pokušaj ponovo. Ne uspi ponovo. Ne uspi bolje.", "Semjuel Beket", "irski pisac"],
  ["Ko se bori sa čudovištima, neka pazi da ne postane jedno.", "Fridrih Niče", "nemački filozof"],
  ["Hrabrost nije odsustvo straha, već pobeda nad njim.", "Nelson Mandela", "predsednik Južne Afrike"],
];
const N = QUOTES.length;
const quoteOn = day => QUOTES[((day * 7) % N + N) % N];

const SKY_TOP = "#000000", SKY_LOW = "#0E0E10", INK = "#F2F2F2", GRAY = "#F2F2F2B3", MUTED = "#F2F2F299", MOON = "#D8D8DB", GOLD = "#CDCDD2";
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// The night landscape, black and white: 2 rocky peaks on a black sky, moonlit snow on their faces, a dark slope in front.
const P = pts => [["M", pts[0][0], pts[0][1]], ...pts.slice(1).map(([x, y]) => ["L", x, y]), ["Z"]];
const BACK = P([[0.3, 1], [0.36, 0.7], [0.42, 0.64], [0.47, 0.6], [0.52, 0.55], [0.57, 0.56], [0.62, 0.6], [0.68, 0.64], [0.74, 0.66], [0.8, 0.65], [0.88, 0.7], [1, 0.74], [1, 1]]);
const FRONT = P([[0, 0.74], [0.05, 0.69], [0.1, 0.63], [0.15, 0.58], [0.19, 0.55], [0.23, 0.57], [0.28, 0.63], [0.35, 0.69], [0.42, 0.74], [0.5, 0.72], [0.57, 0.79], [0.66, 0.85], [0.8, 0.88], [1, 0.93], [1, 1], [0, 1]]);
const SNOW = [
  P([[0.19, 0.55], [0.15, 0.58], [0.09, 0.66], [0.02, 0.73], [0, 0.77], [0, 0.8], [0.07, 0.75], [0.13, 0.68], [0.17, 0.62]]),
  P([[0.19, 0.55], [0.22, 0.6], [0.2, 0.67], [0.25, 0.65], [0.27, 0.61], [0.23, 0.57]]),
  P([[0.08, 0.78], [0.16, 0.73], [0.22, 0.75], [0.14, 0.8], [0.06, 0.83]]),
  P([[0.52, 0.55], [0.57, 0.56], [0.63, 0.61], [0.67, 0.66], [0.63, 0.67], [0.59, 0.62], [0.55, 0.59]]),
  P([[0.74, 0.66], [0.8, 0.65], [0.86, 0.69], [0.82, 0.71], [0.77, 0.69]]),
];
const SLOPE = P([[0, 0.9], [0.25, 0.86], [0.5, 0.9], [0.75, 0.87], [1, 0.9], [1, 1], [0, 1]]);
const scene = (w, full, h = full) => VStack({ spacing: 0, width: w, height: full }, Spacer({ minLength: 0 }), ZStack({ width: w, height: h },
  Path({ d: BACK, fill: "#18181B", width: w, height: h }),
  Path({ d: FRONT, fill: "#202023", width: w, height: h }),
  SNOW.map((d, i) => Path({ d, fill: i % 2 ? "#3C3C41" : "#4B4B51", width: w, height: h })),
  Path({ d: SLOPE, fill: "#0B0B0C", width: w, height: h })));

// The moon, with the quote mark cut into it.
const moon = d => ZStack({ width: d, height: d }, Circle({ fill: MOON }), Icon("quotes", { font: d >= 56 ? 28 : 17, style: "fill", color: SKY_LOW, label: "Citat dana" }));

const quoteText = (q, font, lines, o = {}) => t(q[0], font, "semibold", { lineLimit: lines, ...LEFT, accentable: true, ...o });

const earlier = (day, from, k) => VStack({ align: "leading", spacing: 16, ...LEFT },
  Array.from({ length: k }, (_, i) => quoteOn(day - from - i - 1)).map(q => VStack({ align: "leading", spacing: 4, ...LEFT },
    t(q[0], 13, "regular", { lineLimit: 4, ...LEFT }), t(q[1], 13, "regular", { color: MUTED, ...LEFT }))));

// Moon at the left, today's quote at the right, the days before under it.
const bigColumn = (day, q, h, k) => HStack({ spacing: 16, align: "top", maxWidth: "infinity", height: h },
  moon(56),
  VStack({ align: "leading", spacing: 0, maxWidth: "infinity", height: h },
    t("Citat dana · " + sayDate(day), 15, "regular", { color: GRAY, ...LEFT }),
    Spacer({ minLength: 6 }),
    quoteText(q, q[0].length > 36 ? 20 : 28, 5),
    t(q[1], 17, "semibold", { color: GOLD, padding: { top: 12 }, ...LEFT }),
    t(q[2], 15, "regular", { color: GRAY, padding: { top: 10 }, ...LEFT }),
    Spacer({ minLength: 16 }),
    k ? t(k === 1 ? "Juče" : "Prethodnih dana", 15, "semibold", { color: GRAY, padding: { bottom: 8 }, ...LEFT }) : null,
    k ? earlier(day, 0, k) : null));

// The person's own photo of the peaks at night, with a black veil so the words read over the snow.
const PHOTO = "https://raw.githubusercontent.com/Andrej0709/lando/1cda8ab0cd5a1a78ab9590c1e252a5a69d5600ae/quote-widget-forest/bg-mountains.jpg";
const frame = (ctx, content) => ZStack({ containerBackground: { linear: [SKY_TOP, SKY_LOW], from: "top", to: "bottom" }, fullBleed: true, padding: 0, tint: GOLD, color: INK, lineGap: 3, ...FULL },
  Image(PHOTO, { mode: "fill", width: ctx.width, height: ctx.height, label: "Planinski vrhovi noću" }),
  Rectangle({ fill: { linear: ["#00000059", "#000000A6"], from: "top", to: "bottom" }, width: ctx.width, height: ctx.height }),
  VStack({ padding: 20, ...FULL }, content));

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, day = dayOf(ctx.now, ctx.timeZone), q = quoteOn(day), h = ctx.height - 40;
    if (f === "small") return frame(ctx, VStack({ align: "leading", spacing: 0, ...FULL },
      quoteText(q, 13, 5),
      Spacer({ minLength: 6 }),
      HStack({ spacing: 6, ...LEFT }, Circle({ fill: MOON, width: 8, height: 8 }), t(q[1], 13, "regular", { color: GOLD, minScale: 0.7, maxWidth: "infinity", frameAlign: "leading" }))));
    if (f === "medium") return frame(ctx, HStack({ spacing: 16, align: "top", ...FULL },
      moon(40),
      VStack({ align: "leading", spacing: 0, ...FULL },
        quoteText(q, 20, 4, { minScale: 0.75 }),
        Spacer({ minLength: 8 }),
        t(q[1] + " · " + q[2], 13, "regular", { color: GOLD, minScale: 0.8, ...LEFT }))));
    if (f === "extraWide") {
      const col = (ctx.width - 40 - 32) / 2;
      return frame(ctx, HStack({ spacing: 32, align: "top", ...FULL },
        VStack({ spacing: 0, width: col, height: h }, bigColumn(day, q, h, 0)),
        VStack({ align: "leading", spacing: 0, width: col, height: h },
          t("Prethodnih dana", 15, "semibold", { color: GRAY, ...LEFT, padding: { bottom: 8 } }), earlier(day, 0, 3), Spacer({ minLength: 0 }))));
    }
    return frame(ctx, bigColumn(day, q, h, f === "extraLarge" ? 2 : 1));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon("quotes", { font: 20, style: "fill", label: "Citat dana" }), Text("Citat", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const q = quoteOn(dayOf(ctx.now, ctx.timeZone)); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(q[0], { font: 15, weight: "semibold", lineLimit: 3, minScale: 0.6 })); },
    inline: ctx => Text("Citat: " + quoteOn(dayOf(ctx.now, ctx.timeZone))[1], { lineLimit: 1, minScale: 0.6 }),
  },
};
