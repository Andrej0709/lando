// Citat dana: a dark night sky, a searchlight throws today's quote onto the clouds.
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

const GROUND = "#07080B", WELL = "#14161C", INK = "#F2F2EE", GRAY = "#F2F2EEB3", MUTED = "#F2F2EE8C", ACCENT = "#F2C94C";
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, lineGap: 3, padding: 4, ...FULL };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// The searchlight: a beam from a lamp at the bottom to a lit disc in the sky that holds a quote mark.
const beam = (w, h) => {
  const d = Math.round(Math.min(w * 0.8, h * 0.58)), cy = d / 2 / h, half = d * 0.42 / w;
  return ZStack({ align: "top", width: w, height: h },
    Path({ d: [["M", 0.5 - half, cy], ["L", 0.5 + half, cy], ["L", 0.56, 0.94], ["L", 0.44, 0.94], ["Z"]], fill: { linear: ["#F2C94C3D", "#F2C94C0F"], from: "top", to: "bottom" }, width: w, height: h }),
    VStack({ spacing: 0, width: w, height: h },
      ZStack({ width: d, height: d }, Circle({ fill: ACCENT }), Icon("quotes", { font: d >= 60 ? 28 : 17, style: "fill", color: GROUND, label: "Citat dana" })),
      Spacer(),
      Capsule({ fill: "#3A3E48", width: Math.max(14, w * 0.18), height: 8 })));
};

const quoteText = (q, font, lines, o = {}) => t(q[0], font, "semibold", { lineLimit: lines, ...LEFT, accentable: true, ...o });
const author = (q, font = 15) => t(q[1], font, "semibold", { color: ACCENT, ...LEFT });
const role = (q, font = 13) => t(q[2], font, "regular", { color: GRAY, ...LEFT });

// Quotes of the days before: day - from - 1, and k of them.
const earlier = (day, from, k) => VStack({ align: "leading", spacing: 16, ...LEFT },
  Array.from({ length: k }, (_, i) => quoteOn(day - from - i - 1)).map(q => VStack({ align: "leading", spacing: 4, ...LEFT },
    t(q[0], 13, "regular", { lineLimit: 4, ...LEFT }), t(q[1], 13, "regular", { color: MUTED, ...LEFT }))));

// Beam column at the left, today's quote at the right, the days before under it.
const bigColumn = (day, q, h, k) => HStack({ spacing: 16, align: "top", maxWidth: "infinity", height: h },
  beam(64, h),
  VStack({ align: "leading", spacing: 0, maxWidth: "infinity", height: h },
    t("Citat dana · " + sayDate(day), 15, "regular", { color: GRAY, ...LEFT }),
    Spacer({ minLength: 6 }),
    quoteText(q, q[0].length > 36 ? 20 : 28, 5),
    t(q[1], 17, "semibold", { color: ACCENT, padding: { top: 12 }, ...LEFT }),
    t(q[2], 15, "regular", { color: GRAY, padding: { top: 10 }, ...LEFT }),
    Spacer({ minLength: 16 }),
    k ? t(k === 1 ? "Juče" : "Prethodnih dana", 15, "semibold", { color: GRAY, padding: { bottom: 8 }, ...LEFT }) : null,
    k ? earlier(day, 0, k) : null));

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, day = dayOf(ctx.now, ctx.timeZone), q = quoteOn(day);
    if (f === "small") return VStack({ ...root, align: "leading", spacing: 0 },
      quoteText(q, 13, 5),
      Spacer({ minLength: 6 }),
      HStack({ spacing: 6, ...LEFT }, Circle({ fill: ACCENT, width: 8, height: 8 }), t(q[1], 13, "regular", { color: ACCENT, minScale: 0.7, maxWidth: "infinity", frameAlign: "leading" })));
    if (f === "medium") return HStack({ ...root, spacing: 16, align: "center" },
      beam(52, 122),
      VStack({ align: "leading", spacing: 0, ...FULL },
        quoteText(q, 20, 4, { minScale: 0.75 }),
        Spacer({ minLength: 8 }),
        t(q[1] + " · " + q[2], 13, "regular", { color: ACCENT, minScale: 0.8, ...LEFT })));
    const h = ctx.height - 40;
    if (f === "extraWide") {
      const col = (ctx.width - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ spacing: 0, width: col, height: h }, bigColumn(day, q, h, 1)),
        VStack({ align: "leading", spacing: 0, width: col, height: h },
          t("Ranije", 15, "semibold", { color: GRAY, ...LEFT, padding: { bottom: 8 } }), earlier(day, 1, 3), Spacer({ minLength: 0 })));
    }
    return VStack({ ...root, align: "leading", spacing: 0 }, bigColumn(day, q, h, f === "extraLarge" ? 2 : 1));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon("quotes", { font: 20, style: "fill", label: "Citat dana" }), Text("Citat", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const q = quoteOn(dayOf(ctx.now, ctx.timeZone)); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(q[0], { font: 15, weight: "semibold", lineLimit: 3, minScale: 0.6 })); },
    inline: ctx => Text("Citat: " + quoteOn(dayOf(ctx.now, ctx.timeZone))[1], { lineLimit: 1, minScale: 0.6 }),
  },
};
