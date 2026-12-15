// Quote of the day: a night scene of mountain ridges and a pine forest under the moon, with today's quote on the sky.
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

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const sayDate = day => { const p = partsOf(day); return MONTHS[p.month - 1] + " " + p.n; };

// [quote, author, who they were]
const QUOTES = [
  ["You have power over your mind, not outside events.", "Marcus Aurelius", "Roman emperor and philosopher"],
  ["We suffer more often in imagination than in reality.", "Seneca", "Roman philosopher"],
  ["No man is free who is not master of himself.", "Epictetus", "Greek Stoic philosopher"],
  ["He who has a why to live can bear almost any how.", "Friedrich Nietzsche", "German philosopher"],
  ["The darkest hour is just before the dawn.", "Thomas Fuller", "English churchman"],
  ["We are what we repeatedly do.", "Will Durant", "American historian"],
  ["Do what you can, with what you have, where you are.", "Theodore Roosevelt", "US president"],
  ["It always seems impossible until it's done.", "Nelson Mandela", "South African president"],
  ["Everybody has a plan until they get punched in the mouth.", "Mike Tyson", "boxer"],
  ["Suffer now and live the rest of your life as a champion.", "Muhammad Ali", "boxer"],
  ["Darkness cannot drive out darkness; only light can do that.", "Martin Luther King Jr.", "civil rights leader"],
  ["Absorb what is useful, discard what is not.", "Bruce Lee", "martial artist"],
  ["I've failed over and over. That is why I succeed.", "Michael Jordan", "basketball player"],
  ["The present is theirs; the future is mine.", "Nikola Tesla", "inventor"],
  ["Stay hungry. Stay foolish.", "Steve Jobs", "Apple co-founder"],
  ["Difficulties strengthen the mind, as labor does the body.", "Seneca", "Roman philosopher"],
  ["What stands in the way becomes the way.", "Marcus Aurelius", "Roman emperor and philosopher"],
  ["Only the educated are free.", "Epictetus", "Greek Stoic philosopher"],
  ["The best revenge is not to be like your enemy.", "Marcus Aurelius", "Roman emperor and philosopher"],
  ["The journey of a thousand miles begins with one step.", "Lao Tzu", "Chinese philosopher"],
  ["Character is destiny.", "Heraclitus", "Greek philosopher"],
  ["Impossible is a word found only in the dictionary of fools.", "Napoleon Bonaparte", "French emperor"],
  ["Genius is 1% inspiration and 99% perspiration.", "Thomas Edison", "inventor"],
  ["In the midst of chaos, there is also opportunity.", "Sun Tzu", "Chinese strategist"],
  ["Strength does not come from winning.", "Arnold Schwarzenegger", "actor and bodybuilder"],
  ["What does not kill me makes me stronger.", "Friedrich Nietzsche", "German philosopher"],
  ["No one can make you feel inferior without your consent.", "Eleanor Roosevelt", "US first lady"],
  ["While we are postponing, life speeds by.", "Seneca", "Roman philosopher"],
  ["Be water, my friend.", "Bruce Lee", "martial artist"],
  ["Don't count the days, make the days count.", "Muhammad Ali", "boxer"],
  ["Believe you can and you're halfway there.", "Theodore Roosevelt", "US president"],
  ["Never give in, never, never, never.", "Winston Churchill", "British prime minister"],
  ["Very little is needed to make a happy life.", "Marcus Aurelius", "Roman emperor and philosopher"],
  ["It's not what happens to you, but how you react to it.", "Epictetus", "Greek Stoic philosopher"],
  ["You miss 100% of the shots you don't take.", "Wayne Gretzky", "hockey player"],
  ["Ever tried. Ever failed. Try again. Fail better.", "Samuel Beckett", "Irish writer"],
  ["Courage is not the absence of fear, but the triumph over it.", "Nelson Mandela", "South African president"],
  ["Fall seven times, stand up eight.", "Japanese proverb", "folk wisdom"],
  ["Well done is better than well said.", "Benjamin Franklin", "American founding father"],
  ["Act as if what you do makes a difference. It does.", "William James", "American philosopher"],
  ["He who is brave is free.", "Seneca", "Roman philosopher"],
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
const moon = d => ZStack({ width: d, height: d }, Circle({ fill: MOON }), Icon("quotes", { font: d >= 56 ? 28 : 17, style: "fill", color: SKY_LOW, label: "Quote of the day" }));

const quoteText = (q, font, lines, o = {}) => t(q[0], font, "semibold", { lineLimit: lines, ...LEFT, accentable: true, ...o });

const earlier = (day, from, k) => VStack({ align: "leading", spacing: 16, ...LEFT },
  Array.from({ length: k }, (_, i) => quoteOn(day - from - i - 1)).map(q => VStack({ align: "leading", spacing: 4, ...LEFT },
    t(q[0], 13, "regular", { lineLimit: 4, ...LEFT }), t(q[1], 13, "regular", { color: MUTED, ...LEFT }))));

// Moon at the left, today's quote at the right, the days before under it.
const bigColumn = (day, q, h, k) => HStack({ spacing: 16, align: "top", maxWidth: "infinity", height: h },
  moon(56),
  VStack({ align: "leading", spacing: 0, maxWidth: "infinity", height: h },
    t("Quote of the day · " + sayDate(day), 15, "regular", { color: GRAY, ...LEFT }),
    Spacer({ minLength: 6 }),
    quoteText(q, q[0].length > 36 ? 20 : 28, 5),
    t(q[1], 17, "semibold", { color: GOLD, padding: { top: 12 }, ...LEFT }),
    t(q[2], 15, "regular", { color: GRAY, padding: { top: 10 }, ...LEFT }),
    Spacer({ minLength: 16 }),
    k ? t(k === 1 ? "Yesterday" : "Previous days", 15, "semibold", { color: GRAY, padding: { bottom: 8 }, ...LEFT }) : null,
    k ? earlier(day, 0, k) : null));

// The person's own photo of the peaks at night, with a black veil so the words read over the snow.
const PHOTO = "https://raw.githubusercontent.com/Andrej0709/lando/1cda8ab0cd5a1a78ab9590c1e252a5a69d5600ae/quote-widget-forest/bg-mountains.jpg";
const frame = (ctx, content) => ZStack({ containerBackground: { linear: [SKY_TOP, SKY_LOW], from: "top", to: "bottom" }, fullBleed: true, padding: 0, tint: GOLD, color: INK, lineGap: 3, ...FULL },
  Image(PHOTO, { mode: "fill", width: ctx.width, height: ctx.height, label: "Mountain peaks at night" }),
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
          t("Previous days", 15, "semibold", { color: GRAY, ...LEFT, padding: { bottom: 8 } }), earlier(day, 0, 3), Spacer({ minLength: 0 }))));
    }
    return frame(ctx, bigColumn(day, q, h, f === "extraLarge" ? 2 : 1));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon("quotes", { font: 20, style: "fill", label: "Quote of the day" }), Text("Quote", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const q = quoteOn(dayOf(ctx.now, ctx.timeZone)); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(q[0], { font: 15, weight: "semibold", lineLimit: 3, minScale: 0.6 })); },
    inline: ctx => Text("Quote: " + quoteOn(dayOf(ctx.now, ctx.timeZone))[1], { lineLimit: 1, minScale: 0.6 }),
  },
};
