// sRGB <-> OKLCH
const л = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }, г = c => { c = c <= .0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - .055; return c * 255; };
exports.към = (r, g, b) => { r = л(r); g = л(g); b = л(b); const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
const сур = (L, C, h) => { const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180); const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
exports.от = (L, C, h) => { L = Math.min(L, 1); for (let i = 0; i < 40; i++) { const x = сур(L, C, h); if (x.every(v => v > -.0005 && v < 1.0005)) return x.map(v => Math.max(0, Math.min(255, Math.round(г(v))))); C *= .95; } return сур(L, 0, h).map(v => Math.round(г(Math.min(1, Math.max(0, v))))); };
exports.ярк = ([r, g, b]) => .2126 * л(r) + .7152 * л(g) + .0722 * л(b); exports.контр = (a, b) => { const x = exports.ярк(a), y = exports.ярк(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
exports.хекс = x => '#' + x.map(v => v.toString(16).padStart(2, '0')).join('');
