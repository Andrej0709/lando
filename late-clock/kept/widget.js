// Late clock: a scrambled-numeral dial with a crown and "Who cares, I'm already late". The hands show the real time.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const INK = "#FFFFFF", GRAY = "#FFFFFFB3", GROUND = "#000000";
// Scrambled on purpose: [label, tilt in degrees, nudge of the radius, size step]
const FOUR = [["2", -12, 3, 1], ["9", 14, -3, 0], ["5", -8, 4, 1], ["10", 10, -2, 0]];
const SIX = [["2", -12, 3, 1], ["4", 10, -4, 0], ["12", -16, 2, 1], ["8", 12, -3, 0], ["1", -6, 4, 1], ["11", 8, -2, 0]];

const clockOf = ctx => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: ctx.timeZone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(ctx.now))) p[type] = +value; return { h: p.hour % 24, m: p.minute }; };
const sayTime = ctx => formatOf(ctx.locale, { timeZone: ctx.timeZone, hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12 }).format(new Date(ctx.now));
const sayDate = ctx => formatOf(ctx.locale, { timeZone: ctx.timeZone, weekday: "long", month: "long", day: "numeric" }).format(new Date(ctx.now));

// A text centered on a point
const at = (s, x, y, w, h, o = {}) => Text(s, { width: w, height: h, textAlign: "center", lineLimit: 1, color: INK, offset: { x: x - w / 2, y: y - h / 2 }, ...o });

// 1 hand as 1 Path in a square of side 2r around the hub. The hour hand also draws the hub.
const hand = (cx, cy, r, deg, len, tail, lineWidth, hub, label) => { const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), u = 1 / (2 * r);
  const d = [["M", 0.5 - s * tail * u, 0.5 + c * tail * u], ["L", 0.5 + s * len * u, 0.5 - c * len * u]];
  if (hub) d.push(["M", 0.5 + hub * u, 0.5], ["A", 0.5, 0.5, hub * u, 0, 360]);
  return Path({ d, width: 2 * r, height: 2 * r, offset: { x: cx - r, y: cy - r }, stroke: INK, lineWidth, lineCap: "round", ...(label ? { label } : {}) }); };

// Numerals on a ring of radius R, then the hands over them
const dial = (ctx, cx, cy, R, set, sizes) => {
  const { h, m } = clockOf(ctx), inner = R - sizes[1] * 0.9, k = Math.max(1, R / 60), step = 360 / set.length;
  const nums = set.map(([n, tilt, nudge, big], i) => { const a = i * step * Math.PI / 180, r = R + nudge, f = sizes[big];
    return at(n, cx + Math.sin(a) * r, cy - Math.cos(a) * r, f * 1.6, f * 1.3, { font: f, weight: "bold", rotation: tilt, color: big ? INK : GRAY }); });
  return [nums,
    hand(cx, cy, inner, (h % 12) * 30 + m * 0.5, inner * 0.6, 8 * k, 6 * k, 3 * k, "Time " + sayTime(ctx)),
    hand(cx, cy, inner, m * 6, inner * 0.95, 10 * k, 4 * k, 0)];
};

const crown = (x, y, size) => Icon("crown", { font: size, style: "fill", color: INK, width: size * 1.4, height: size * 1.2, offset: { x: x - size * 0.7, y: y - size * 0.6 }, label: "Crown" });

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 15,
  timeline(ctx) { const first = Math.floor(ctx.now / 60000) * 60000 + 60000;
    return Array.from({ length: 61 }, (_, i) => ({ at: first + i * 60000, state: {} })); },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, fullBleed: true, padding: 0, color: INK, tint: INK, design: "rounded", lineGap: 3, ...FULL };
    const pin = (...kids) => ZStack({ ...root, align: "topLeading", frameAlign: "topLeading" }, kids);
    const words = (x, y, w, font, h, o = {}) => at("Who cares,\nI'm already late", x, y, w, h, { font, weight: "bold", lineLimit: 2, accentable: true, ...o });
    const left = (s, x, y, w, h, o) => Text(s, { width: w, height: h, lineLimit: 1, color: INK, offset: { x, y }, ...o });
    if (f === "small") { const { h, m } = clockOf(ctx), cx = W / 2, cy = 98;   // like the picture: crown, words, hands, numerals tossed below
      const low = [["10", 38, 134, -14], ["2", 66, 138, 8], ["5", 96, 132, -6], ["12", 124, 136, 12]];
      return pin(crown(cx, 30, 17), at("Who cares,\nI'm already late", cx, 55, 122, 38, { font: 13, weight: "bold", lineLimit: 2, accentable: true }),
        low.map(([n, x, y, tilt]) => at(n, x, y, 28, 20, { font: 17, weight: "bold", rotation: tilt })),
        hand(cx, cy, 30, (h % 12) * 30 + m * 0.5, 17, 5, 5, 3, "Time " + sayTime(ctx)),
        hand(cx, cy, 30, m * 6, 26, 6, 3.5, 0)); }
    if (f === "medium") { const R = 48, cx = W - 20 - 10 - R, lw = cx - R - 32 - 20;
      return pin(crown(20 + 24, 20 + 20, 34), left("Who cares,\nI'm already\nlate", 20, 64, lw, 78, { font: 20, weight: "bold", lineLimit: 3, accentable: true }),
        dial(ctx, cx, H / 2, R, FOUR, [13, 17])); }
    if (f === "extraWide") { const R = 124, cx = 20 + 10 + R + 16, rx = cx + R + 56, rw = W - rx - 20;
      return pin(dial(ctx, cx, H / 2, R, SIX, [17, 20]), crown(rx + 34, 20 + 29, 48),
        left("Who cares,\nI'm already late", rx, 96, rw, 90, { font: 34, weight: "bold", lineLimit: 2, accentable: true }),
        left(sayDate(ctx), rx, 200, rw, 22, { font: 17, color: GRAY }),
        left(sayTime(ctx), rx, 228, rw, 22, { font: 17, weight: "semibold", monospacedDigit: true })); }
    const xl = f === "extraLarge", top = xl ? 168 : 108, R = Math.min((H - top - 20 - 24) / 2, (W - 40 - 24) / 2), cy = top + 12 + R;
    return pin(crown(20 + 24, 20 + 20, 34), left("Who cares,\nI'm already late", xl ? 20 : 76, xl ? 66 : 20, xl ? W - 40 : W - 96, xl ? 72 : 52, { font: xl ? 28 : 20, weight: "bold", lineLimit: 2, accentable: true }),
      left(sayDate(ctx), 20, xl ? 142 : 80, W - 40, 22, { font: 17, color: GRAY }),
      xl ? left(sayTime(ctx), 20, H - 42, W - 40, 22, { font: 17, weight: "semibold", monospacedDigit: true, textAlign: "center" }) : null,
      dial(ctx, W / 2, xl ? cy + 10 : cy, R, SIX, [15, 20]));
  },
};
