function firstName(full) {
  const T = /^(dr|mr|mrs|ms|miss|prof|er|sri|shri|smt|thiru|tmt|rev|fr)\.?$/i, I = /^[A-Za-z]\.?$/;
  const parts = String(full || "").trim().split(/\s+/).filter(Boolean); let title = "";
  while (parts.length && T.test(parts[0])) { const t = parts.shift().replace(/\./g, ""); if (/^(dr|prof)$/i.test(t)) title = t[0].toUpperCase() + t.slice(1).toLowerCase() + "."; }
  const rest = parts.filter(p => !I.test(p)); let n = rest[0] || parts[0] || "";
  if (n === n.toUpperCase()) n = n.charAt(0) + n.slice(1).toLowerCase();
  return (title && n ? title + " " : "") + n || "there";
}
"use strict";
/* ============ Utilities ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const fmtDate = s => (typeof s === "string" ? parseISO(s) : s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fmtShort = s => (typeof s === "string" ? parseISO(s) : s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const inr = n => "₹" + Number(n).toLocaleString("en-IN");
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const tone = p => (p >= 85 ? "ok" : p >= 75 ? "warn" : "bad");
let _id = 1000; const nid = () => ++_id;
const NOW = new Date();
const TODAY = iso(NOW);
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"];
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000) + 1;
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };


/* ============ Icons (Lucide-style strokes) ============ */
const IC = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  check: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  mega: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  buoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24"/>',
  star: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/><path d="M19 17v4M17 19h4"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  id: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M13 10h5M13 14h3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  list: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  ok: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  xc: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7"/><circle cx="12" cy="12" r="3"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
};
const icon = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || IC.info}</svg>`;
const LOGO = "data:image/webp;base64,UklGRiwgAABXRUJQVlA4ICAgAAAQawCdASrIAMgAPmEokEWkIiGXOy2MQAYEpu4MAAZZgmJ6PiPN3tL+J4VqpvLb6A85/+l9TfmB/rh55Hqb8wf7T/tP713/D/XL3T/4n1AP6J/xus99Bny7/Zn/s//n9MDr/+kn6Zf3TtB/vH5c/2L0t/F/mn7t+WP9q9r7Hv2B6kHyT7c/qf7b+7nq5/nvtx9Dfyr9x/5/949gL8X/mH+J/uH7n/4f9x/o0+I/wn2n+Lxr/+e/4H9u/aT4BfYz5x/pP8l/jP+Z/kPSs/yPQn7F/7z+5fAB+qn+z8qb/h+Jv92/4X7E/kB9gH8x/rP+y/zP5f/S7/J/9r/K/6f01/m/+L/7/+a+An+Uf1v/k/4D/Qf/L/R///61/Zh+2P/292b9mP/GkVk2oW7mN8PI+Sj45Dv87PKbZELuc5zm8+80R63K7kiGhQ8zfZT3TSLqqyPYwpyOELRJFRAyDj4Mv6MiOesixjF/TOLoQeX1Y0uGAuzxmL3gorvbSQ41eOi3TdnNExTVTVWXf4EfUshbB+UqGgfAJer5CAKlG99Q9ZGdraVckVM/NE0X8F57U4jfVISrLrPVKhJq8f9EFJEp9FHWVoIRTAKI1+s/9xLf3i2SAH2EdD7nqSIs8krOxP4z4RsFkELv6KNBpuqR4agjZH02N0Rtq5pELmgsr8ra6WPX9iHuP0peXv9HQZv7PRq4234TSPacjk6noyW1rRwHlSlBdDqBuMJbjnlr12kQa9JDLgufgsKADseqlYe9siSrapRrEnTUCn/MnJzUy2L859E9Uh10kWpITftiquu4cakFSk/75CWgrkWbSkAoPzMqfpElZlWeQ1fAQ0ptbgyzI1Kq0lDZvveJdIgTCtukbfNPhZSCLN2cvU9NTlgqvr8oTw9eBvoEajc94ZD+htT/7Bas5H3Vo1kn55M/+iYhIDThBcfFjRWfbyJeG+LJbZAcd82hzvuvpL6sedBpvXlCrlSar4qkxRCMeoWINULkbJi1MvnK0GHhHYqzUgCIKTO/xN7lo6pfmR9n9TG4XTe7x7ewnGKdr88P6jUq0rNcoxDpDz1cptOoKO8dMs7AfqQfpZEW//ITBpKGo558o8V8GiKWDvL+3RKo6q3RV3nwF2J4bCb1D2f59x573y/e974TlDOAAP7cngp8W2k2S67YXED2bHpS/6ZERTxv7VXn6WJa+tAx3Ixomtzj3/f/bgCEnujP8V1yE1HIn8Unkn7rJs4A/fEuoM61yGrn/4hmiwKNLNtcWwqrnR/8uV1Na4+AUSZZxXm+R6vSkMrem6D3GySZ97Xi7A1S9HU1lNvcgB3mYX8nPOtQG2YIohGOG+FwGrs4OkX9Q2IqzfEv+l2neK/hwjq2ovnGeL2/8QFFDZPEWmMJ0iNkyCOjqFZ9H1YbBozVjkvsW5+bJGFDCAhixnWzWnZckqEmt4t79mouuznPMrmuB0sXm7ko9tm8rJsdeCjECZ8jCRxqaSFFxFSWiy4nG/UDfc7RcV+Ha9IYd5/kGAuUwpPe13GY1vxGYva8UrGwasrjDhq+s3Z+KT+l9ulgipYPzs0BfnADgBkKT2zLSHwtqtmSXY2Rr2YNnJ08scWRdg9s69kbd2Rq+dtPCV4Ae2/iGeFTLFbGcQ1FYw6sni8JperyMdKfZyx4N4Bf+u+Lf3mvrbvBEW43zmAa5LB0xk2qoc0U8+t73ur4HQwKe+AEl+vIr8CNiPTbB1+Myv0SnAuAbiz0ABwqIJPKW68DZGt1zD5iI8OjnMBauCuB8Tdx5c0HkEmmsnbR4q7AZLNzYkMwhdAj7oRN3LMGnqBDLTxhfteFLy/+GDeqAtJSQeudtjKuhZduoCcE6uTK/DpaLs1y96OZKdFdEvtKG1rg9H1fdY+CVeYKCpH06zwMcb+Xm/EhiMoYJ84nhMFecNc9TYzNhrT04QJZ2GWWVDVdt3pY9ZYQfXYKTC8Y1v9X6rpKMCcAbhfmsrXi+z8xS7TPy3E+bt/z6ams8G8/UBoFyzCfs2HmT1lm8bjj8NnFZx2lW6W1B+97dyfwVfNf8/nGZvopmZcTJt2Rt6s3klUD+aNjPDb7EYRzLlkPOSWE7+3OaT1fGiVFv8H7AnuoXF8XIw2kig8/pWDOZttVkLsfoVmeZ4JjUASeo4TMJTyHtRhBuhuB6aoCcneSjKGx4Os0mpopBSqMu0QbUeagd4pj2BPi5D7uLPPc0v7WzaQBTKSR9FEFuDcy0Pwmthr1biEJzvvlAB/7+dSUybk6/UUAvuVWEKv8eCngtwmqZG6YK5hwA/o3bIbY7vV0GYUq6/ppR+mse6gDv2OOslsVrnl0IC6hxYux1tch8PuhE+kfytWqpUlBwj0gTiJjgj2MW4jD+HT/aKCtVmWnBR1ktGz2SLXVvytYMk/CDi5aVGFh8OFvllykvVAtsjl66BaDFFp667YyPaVlmoIe7YLVuhYojoBqTRGZ6ycujlW4B2YAmo3vjVxatFW092kzZ0Sy9LO/eVFcAOiiXS8D+kXryx7yrsYItMvrx5Yc/uMUAaBzIOOMAZT38AyQzH0qNo/LKX9aLl7Ro5MtcmMrJebOlpaKeMZxje6FIMfBTxSc0BdLXd6yDN36ZeJ+3ZxRuC0r+qHiYSBZxkIUgNj7s9fWpvpwd9pYSVps/T4gYJcJB4a9DFkNJ+tWjRbWQ15BortHDhogofmmXCgRFrMy79fDnFbKY+qdOEGx6xK7QAWiyHPp4/0jWp+Zr2aIERZY2pIk+grDnCBS4I8MP7kijbjGuEinMDWf4H0Jvl8Nl2tSqA5zv/terFmfbKzPEoQ1MCoZD8iEUZ3gOjvrZijt2Sxy3i1ax5enjPvkjwkGtil96CVZNBGfIWDVDYhhS0wLY2+1qnezSTXbWP8lsukVLopvgly/9gwTeSV1PVR/sNg262fhRMnNghlr8fbMCYqQYXFr/dd9byjkieoGF3+xTmob9wvYIp/LKAM9535QC9fR2Iovn0edQ6Qw7Slue8X/XpR4has6PzxicrWNTyE2RWb+n0rP56xyH+dJML0eIDTzwVW47ESyeprddVQtHCHUbtNA3M/+aOgUg+KueemwKSems7lYb43P+lrxzJTsnl+Un9kLrXITxEBuYDFZ4lFAD0wGYdfxU9OpA536lZfTs2rAqPfJbyt1nBwwXZMM70qYEYWJJgk5eHcvUe8+FLK1YKBuUdaRqBFfm+kW0TgoEtkRWpYEAAAX/5gDTSi2UXQ5279FMM0+Mk4qZXRA7fdXqIvbOy5ZStRMPplJ2raZklvd2ORnoUAT+M2xngSW8aKpZT975og00LfP09u95HH9GWKHf4ZwpIlkQaySUL3wZC4/xTj2dBw4diAoS4OhcEmMMSx4aGfc7JmmZfTRs/PVAs/NC0tXPl9WWNFuaux/KtTuysWqPzTUViUw4tGGd+Mp//3VLq+8VUElsFaBtyQj/TT2t9wtnNj4ByoPkZij1Eew4Nx8nqFudbfyBxJp+7ueiBupOS8auZYCzQn3h8duDESThUIW+iSxF3tEVcDtVaNLKyOYWIjA1UgA7pCqVZY7PLTHViAJRwch5/O++qDPH68Aee1muJqQBkGJpWeOSwK+keo9rPpi4+3P/wke1Bm7v/5RhzZ9lmW6crUa8Z+HX14x53CnOq2dfpqsA2TJtOkw0HeAS+qbtAM+tRUvMq5uNGh3UO8KNq2i28eEj3bxex/MfbevOzhyeyVwCI0xWHlZcmcALTfGHuoekUhMMzbZXi1fgMzirxismjgjGnhhhOcyaF47V8mk8HsUBLoJEy8Iv5JF4DZHkDYu0fT1Er/raX53v65r0Ef3Ea/lTl6rbsAdj3Gaa2EpuU8n0QoWdnD5by3ZXZaFx+g3DZpK+t5ALJS/b6T1dH8hrZr2DQmNPb+5lxidbd+2BQzyocFRd8h8oiRYQRxcCPgIvRIkH4est+8Fg0A4PrEm3Uh7nez9xebFhRNxeTl/leqPYpzIn8tFjpb7ypfpyVHDw7Qzk+fqQ5/z2N1dnpOBpWZ4pzSZyEIgpeWcBUnlL4BFj9ASjEyY+LYO+QgctTve3lfxcw19HA/znZasYbZy9fVWbeDVfULAvabFr1Yj2ATHiTFIaSVXi6/KlVSLX7woUIBO+DILQWp491+ioTsJA8zI81C5GSdDZN6rPh2Ny5eOuEBHsXrlSg2VI4S38TAgNOacxLJINX3P9+4F0HfraYMI/LH/oNIbnhZLWIF4xt//XN4f/osV54jHT69PPlu0y6w9Tv276pBmTcqGYRCu/kCmNIfIvTLZ4I4Kdv87ST3/LQ2FQxcQZLNLte8u2Ds2zOA/kxywVdFtOwBX7trtONWfbPi47yT6SAvm1vvqyCKG9Nm4VEM0rDX+/xMv1JoiAmpFbmF/1pNBpzOgFiffSyqqmGT11FJBI9wqOSCEb5OK6dSCz/YNmqA31Df7otoGfF377JAKPzMbWafmHUPqezV5Lbo5w/0tXEw8M0QDrXwCUjJF2ufAVfXUJr5Wkxwab9zVLW1FraPBdrS1+f14yDfMtnz9/zfR5sKYVsYd04n74X92ZANemSWE6DXRsN75d5RR2u+aqte7GRKXv/mPNZXTXQBer7R9KWHICoI/WtNJNVRkKs8tPCRO7q004zHabgbHQ1IYTKBM2uuSuKGavA8EFGlZTTXCqIr4iUxk/VDu+6/lfVaf/Td/EykL8dhS0g+RdCGJSDYrdR1N4jr1ykbRzcykE61PSsdHkboNVpLs7ln5PebxAnxnpCKuiwJUWlFjsiC2OKdrVwU/2/4ruff9dPuY/M9MTBCUvW2gMZATibBJANHOf1v5Drggj8vXLy90DwbPMTkZK0VKk5DUT+u8QkyqAjMgWckdgVo5X6PF1Ss1bMdTDD0KDNn4vhfbcQ9AZRHh+4pmv3Ne2geU2au6vqEPtf8R3aSfK0ji8/GIHdGvHHGmp1/cbXhokoZiAqyJZsjf4D8frhIaAtnCrKx+D8/jbDEO7Q+S1gAmAOSJ6ywE05IH+ziq4Du12BG9ttPBoTjPB1njcK0sNKgA2Jcz5UW/gEeMh8UyJau1Lfeyb+4XjFrHCRjiCLxkJ+EJ/6V8XYzYcUP01ZQhrmqA9iQpbwkT4oS3RU1VpaGjzDL6/0+LZ65af3KtwlgeyxsCuYBhfXmAs7+kcOXS8auF8JXs9cI+DUhC5CdYvnwpu7haVVH16/UMnyOrnhmuMSW+1XY0IdyNwaE3ufhDupJYmWY7lx2ZTBy8LLrk3nyMGWCGEbdM79ZYuUaYVfBcgxLcKI0i/shqMJrlOawgugMjgbknLchUGyxT9Ge5NVIdl2Z/LSo7M3Ls+NCSL9OSway2V/Bom9hP0R/tkf1aJ7DhTU3MxSWGDaDGgkc7hnJ11tpfhKF+I/WT/r95BPB4Rli4/H3YcjRKN03dBWxhqy+Bo7504RzSEQkDTc8R1S/5O/JRlOWVfP52/9qSKOSE4cjqIofbEP70hpqy+z0XpljPwBUAxJYRO07aOnsUHe5xQbLSciNICe+iT3kK2WJM0wT98+C0MX8pKj3mY1FNBUpzX5l41lEQv0JN5Piado4/ttbFaJTSQXKPUvF5UFLAeAIJmCCT8NAJy17B0gcEbZQ9cKW4scY4Vl45N+6rzAuX2cV57dAHykW04jDasOQoAMmlV/h9XpAEL439iEk6IwLpAGOkk1CFRW4cl7DGehOfAPvUXMBapX17JiuYeE4GW1nmmOW7UxFQM9cC8LuHQptL5VbJkIVJkk0oaEeB+fB32X7CKPXjtgaJ+B5gryxUQ3SNbW1PAQU5T4Qm5Vrb4NADo+gO65oiKMzJBcBAA4Re9t+1X3C+5RXvGlu4el50cxZNwgrdGx5bk04sCqP5ulxCTXCFlXEfjykcs03TS0IACK4fT8IfsAbyWsnleQvLctGpqwlOVHC+z449Un8Hd91pBBVjKScEZsgptrD+z2g337x9CibZmeI7leSU97BcD1VxibAJaYBDTx0h53EnOul3Rgyttoh5Dg1UyTfWxe025E5hOHRIpH1mqSFUVSLxuQrVJMKg7OmTAFCBT3MHU0si37JcDbTYG18VWeMVOFjIadhFfnNbDuY4zILCgwjKXxZkv6uKj02JibyXG0x1uhcSb3bvabuvQDX1LvOESS6LQ4S2Tg8bSPo03eCyWqcGpRrpCpXvAPdpm0D1esRXq/UsQiHwQqLxBc27kb8fVjNjooLANi2D+BT2LhnkushvkMjr6qq6LGvqTRnyhtYMVOCOpCXSkoZ+8OVNu9hvNcFpU84kZEEWCf08isKA+bSS+6YkSsXcjff5+8i4PPPs2r4gYlgBCIqXGJOMu/qGBP3exdK8jHJdCEjbxUg8kvq+/DgwhrM39ytDyUZdeTMiUaPjSQn1lGdLu3lTDUdG5KPToHVQfz21kTPRt+HoZOS2PQGtonEEHjmiD6yNHDzaHNGT0nwPZBmSEGE+3Cqii2Q6y2SRCF5gAIBX0CdzRmrfdtxQidw7CotlgH/78H4U82Ol1U/YRxhwsnGYE6F/23F381zJPQE11NrdETDKsxK4flpxaM3zmQ378UKF703esKJpLBkI5Ty9CnLsWftPPOnUlX3K/fJyiSJ9qicDrIpyqZpzPTEEUBDYPNdxF6u/Py81GYn55+08JN1geayV/rPpLaC2i5SlBiOQ+tOoUHdFl2KLhrq3Bf/Vpe5vTn/qm/S5dOY9CyFs1SEGAoBLV01t3tqWUjiltYW0SCmt6N0E2Zayjbaw+oiasp4js0pSgSSplCnXz/u3972USdzGWL4k8FVb078j5iQNC6C7pyQomWqQIJRzuhLxz7ZWKarDF5ug13dGG0Y87FFUy/tttcTsvP/8jOAX+Q5c9YfbASnIy9S1Wz67ZljeD/0y5kKPfO3k+KGhEPJ8KYqnXvt6Me6a1YRj2wRNK2B4V+1qPMiSaEAKSF/1GkiEmHeDkc3X8kLeQ3VfSPf6NidQNGTRUWAbw2OlydX4pJliZ3QQeJJLkRWY+KuRfuux5ejMmT8YyDDhPuqFWeRd/gIVJhrmCBSgFz9nrPLvUyPpb4EqYrEGWGSGodOAsrU2dOvHZ+EOBsqgrI74qt+vyMW8mW8UolGjpBWIjNfRaCD2DGrIAr50WRI5LiiY3lXvEq228IYYweh2t+EuGwWDBI64CcqGbQ6WUDRV+q3UzjWfHQ0xKGWYK53LJo72CIyLD/7pFF1+SkjiYVb3pFuNrIDZvpS651/4Kc5WeDX163GZe/Jwbd/p14wnhanGl0LfiW6wfsCD3Qo+gu1fjrDOcdwDnFCYrKA20zEiDiUx0I7dOuqnZzmXbUE0jNnRE1uopuVeyY4ahz3yCM98b8Rgrmxmu/WvRINUdNNLypVUfQhx+9BeLIg6hNmzO5+OF9jF/IbU+YtG9tBHF3s1TP5Xgfu1EFwzrPkJbl07a/kR3LgiBfBndQ7yMzEOxz5CwdM4PPuPvMiWgKhM68Q1hYGaRV72x+C3k36l8UoHKjZwHC/oHsZwWr3rVm1VQtl2csCBQ9AsIiheEOO7WIKB9cKSHFYiUhumGId+8WH1J9F/DuZouJ+W9iSzp0SdQFGqjIMsKWVPlYWcm7Wz/B/o366+iduo0dhnwXg7j4Sno04AEB6euVHDIvdzcn6uxHbp/WH2dmb5UMyendV1JS6hQamzgcS9QcY2rIknoBwNQLw6oFAV0/By+iPGkPcIzPYi+5kYSOqJ4/Okd/Jdl0F7faou2S9RGdDoPHEiTSeNF56IZzg4G4Q7u7nAbqqGfenEPbwW3xRXNa7E5iGIZgsfNFlvYaXUGaWEhoBXyMauwk3CR3P452/vvXDktR70xfJdThJaggBAVC9nxnjVn8DbzROW4nMO+4BdoS4Qe+zgJeH7jQI6rPw4vezwX0aPnpizzK7sY1QV3kCQtXOnrx8+JhyVqpSpz3c0bXLa1T7fmW1az18Bsjer5iwrnGFSNfNgNsISC/ui4GtaXlsh8igQs/xzPgnjc+fke+8fubC7KvkjzMQWJkIsYcsJU34ssmDQPONXZaNZCKvds4Gn7Jx3x8MTDWdvjA25OuTUNBJmCHWSge0z4g3D8G0O6LfnsP+e2wR6E/GqPGT7fepRhMWACHVulCvJ3asqQxF//ClywN3oScIiKm2JOeRUd4/S2dvSfsIVnb8i1Yok7FeI4BqYCzmxuE0bnNhcR9qUBnaeN6pujI+1GxP9l8qhbHRm+kFby1NPkvuSLoW7UUz3HxnCYr/OOG7NYYyEkj8pPHh15zAXF5T5py6iRD/ppT+bepXCgp9Sk5/Rb3m1/Bk33iy3XDdjbv8TmtMzj8xDMJDul3PgSkvBYfMYY2zW15gKBki2xvHyucJXcGe3y0k/pl6tv17yNtpEdJxjQftSanOyIm8Bv1fgxk3UBulODltVtADkrf75UoZTWY3QF1M0BH+tJ9PvERxW0st0P4OCa83wCu4GdYBWI3pKu9atRAzBuawQtuFdQdDy3UEh8RUy9ZIMgL3XmsUSekaFBiwsBPYj+35J9V4oOhed7VbBEim4hyDziqqHdaSQ+X0J43VjW6/FdVBOxOXrSTVNVPGV+00lPRjgY0Hz7PC3jSTpb4UGCx7jE1V4BJQn6uO+JjJVb+EGv344YuPXtPVIJHlPq5yEh5Lmwi+EejzniGX+JgF2uCX6eazRoQHjcIl8d6raoPQJg1qAQYTOtZm2DcjZkQm73kw4E6+7R8qxiayWxvQRXihq0s29hbus/iu09Q7tCvWrtV9i/FlEjeUbL14ltHwYgOlsDOQsvRrjUKY9ua5Bdh4XC7+uyEV+rOFLiSpzNS/V6PcVmM4Q1WHOz+VuwRLIAXvagoxjxyjObyStV1mLFIVPbvdVJn1E/G+bgADGpwHVERkSdRcWw7P8KbJ5y4fyf4+RrhixrZiHkBHTx98lwogU7apPL5iQrBDD0de476h1eAu+E6mElhTCzfArDMcJ4AxRIWnfN8DqgMfXujnMsQOYuQRc6oY45ZwyU3uoarMMm6uCxceMnQFVcdYh+ot0P0mtr/VS86TC9W686caIN1xfOGVnqcsTKdn76dbvnKz6FEOZLzFNFPp9R9mVGYtJG7lgUPyQ7M92kU4p20qUuOHxDCTsZltJQe4nqN4dw6X4BVK6VeqEhbBrAyOIWzSOi0jEHl9BgZPA+bs2oBxU1CA5A2h3Yo/hwbc0LyjcuWmRdLevMTa4kqs1rhFVj+cN/ZVA18PfuZrx6/fFkrZyfbuzBPj2zE9/vupjzAB4TnEL5KXF85ilA+y1u5op1WEr++PkQ1npB99SFdl1g6hic8afIzN9Cmukl/a2N47D6LHRdVI/Okr/if+iKSowr5hlHv1eZUWwY2Sas+W/S2h3/tLmxYsZBhz/EvFNZj393uWVJmHtPL/4JRJa7FRLbAKEhDZkGTa/orWzqPiHCSCBtYItd5CnTiw7djhGwIzOEJgY/1svGZqoxW859dFgKsA/xY2LjGxHmAy3D2ry7zvYDT5CCTMnzAaZaEMJwtzaSdLtLHZNRBvCr2vrIFie56hIs2TQg4C8InXOGONKSL5inPIvJnktOtbzuIiHN3uijiQ6n7a6EleJT0JU+mSBrc4mqbs+ObaKpAI00M3IBnr4S2QM0rHmyGkT/vGyNknZmOC6Jc4NzPsfLRYxOlGfOfbNWkrdsIwD/rzgJJ+HdemvQjcNZWlNwH3fMX91qGc6t7M0Xm6QlV0aDT6kM4xiLG/zdNFVAYSX+wrkN4tPUJYiVam++euDx2IOVadEBxnbEMYMTOxKdKT1h9l0zasgOV+UEnneyPHVtJCa36phxDbAoBHaxibYN2EGRX1NU1MQK1j0PA4zEIPMtTIkTsB0W87pLQOnYKpWvF8Zb4BYwpKy/cx695PIz1pXDjx9nLi1tEcNN2q2itotgnELdk8YOPtkTQPoHSjGw3DmTYuqIeF5xiM9oRgRJrwiTi9yhyJl5aOF4OIPhCWsm28QJ2SvE6r7bQ6qHTslcasQoFCskv00di/M9RzxSKLBW9YVVzJTiXxvCIEDK4hgNuXAZoocOjN7hyZyoTTGIBRsdIiIz2VlvznzM2WKcTQd+LIzYs9paNLvjVuRp0eDM71655N/Bx3Emmxa1qckD+L9y22YDZXNcZfmNyAgJ4l0SU1vioTVV6d/P30s2XdQ97GcPmJnbwqAJ75eNE76d0ZvDHQDpnvmn1avq+uGliBvoGPUrT3vNBV5oh3oHkgkJei1X8wJsnK/viEXqU3/sQdTTrphGxaL9PDdiCPYRk1jB2+8pwF5QmKejDmUwO5i9S4NQlYkgEu3jCQdTRy3udmpgaoKbddz7f1yRALk7awtb8/ewwT6/4QEwbOigUsG/C+p0zCKwN3EKQ/j22AJnDuoAo1QaT+iZHgVXyDFcPyxHGhcu1XfZlY72juYLULjkCiuSQTR9n/4aiPnEFL0mXp285hdph3HKhdClo3bqCxP8C3llLqt4pTVQU2vdwCKb2wUMWhH60bi5WoIoFBXHK0DMkWuKN3+MaTlkjZgyyf5c8ZQwBUWSS5UX+DEIw5uRh5lxn42m7QQNH8UDZdnoiZRhhcGziCNt4mldX41MoyupPKnWNDXdjqL8EeyLNbGSX1IITw3DqDYT0VjPbfRY1bmw4pSr6KAB9zUE2El3IhGLhqZeZGRFl/erkBa9qxWWuvzGab8MU8/5ANZpebwFq96DtqVT9PB4hd331Jc8E4/wL74F/1TXusLIu4QmzBZJY3ykTV/zsfIaWlMmx1BsGPViMKmFhfW7BfmQ1rBXhXFfq45o0K2TZr/Z2o0QNXNzOQfn4bDRaw+tOk+9ybt8/gtrVk7IVSszMjFI/XN/zCK8kCi681m5clEMFXsfwR5GxNFa72lZEKlU3v6adjAhNu5KMAVPlDa51RGdsd9VXfw8HyGkIgcF9rUUHAx6V2ESS77oEWwYauQnoAAAAAAAAAA";
const CREST = (cls = "crest-mark") => `<img class="${cls} crest-img" src="${LOGO}" alt="Tagore College of Arts and Science logo" width="52" height="52">`;


/* IST date of a timestamp (so a notice posted at 2 AM IST does not show yesterday's date) */
const istDay = ts => { try { return new Date(ts).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); } catch { return String(ts).slice(0, 10); } };
/* ============ Components ============ */
const badge = (t, tn = "") => `<span class="badge ${tn}">${esc(t)}</span>`;
const STATUS_TONE = { Pending: "warn", Approved: "ok", Rejected: "bad", Submitted: "info", "In Progress": "info", Resolved: "ok", Ready: "ok", Paid: "ok", Due: "warn", Overdue: "bad", Graded: "ok", Active: "ok", Disabled: "bad", Scheduled: "info", Completed: "ok", Open: "warn", Locked: "ok" };
const sbadge = t => badge(t, STATUS_TONE[t] || "");
const card = (title, body, action = "", cls = "") => `<section class="card ${cls}">${title ? `<div class="card-h"><h3>${title}</h3>${action}</div>` : ""}${body}</section>`;
const stat = (label, value, sub, ic, tn = "") => `<div class="card stat"><div class="ic ${tn}">${icon(ic)}</div><div><small>${esc(label)}</small><b>${value}</b>${sub ? `<small>${sub}</small>` : ""}</div></div>`;
const pageHead = (title, sub, actions = "") => `<div class="page-head"><div><h1>${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ""}</div>${actions ? `<div class="row">${actions}</div>` : ""}</div>`;
const empty = (msg, ic = "info") => `<div class="empty"><div class="ic">${icon(ic)}</div><p>${esc(msg)}</p></div>`;
const bar = (p, tn) => `<div class="bar" role="img" aria-label="${p}%"><i class="${tn || tone(p)}" style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const table = (heads, rows, emptyMsg = "No records found.") => rows.length
  ? `<div class="tbl-wrap"><table><thead><tr>${heads.map(h => `<th class="${h.startsWith(">") ? "r" : ""}">${esc(h.replace(/^>/, ""))}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`
  : empty(emptyMsg, "search");
const tabs = (key, items, cur) => `<div class="tabs" role="tablist">${items.map(([v, l]) => `<button role="tab" aria-selected="${v === cur}" data-act="ui" data-k="${key}" data-v="${v}">${esc(l)}</button>`).join("")}</div>`;
const chips = (key, items, cur) => `<div class="chips">${items.map(([v, l]) => `<button class="chip" aria-pressed="${v === cur}" data-act="ui" data-k="${key}" data-v="${v}">${esc(l)}</button>`).join("")}</div>`;
function ring(p, size = 120, label = "Overall") {
  const r = size / 2 - 10, c = 2 * Math.PI * r, off = c * (1 - p / 100);
  const col = p >= 85 ? "var(--ok)" : p >= 75 ? "#EAB308" : "var(--bad)";
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${label} ${p}%">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <text x="50%" y="48%" text-anchor="middle" style="font:800 ${size / 5.2}px var(--f-display);fill:var(--ink)">${p}%</text>
    <text x="50%" y="64%" text-anchor="middle" style="font:500 ${size / 11}px var(--f-body);fill:var(--muted)">${label}</text></svg>`;
}
/* Vertical bar chart (to scale, 0–max) */
function barChart(data, { max = 100, h = 200, threshold = null, unit = "%", cls = "bar-r" } = {}) {
  const w = Math.max(320, data.length * 64), padL = 34, padB = 26, padT = 18, iw = w - padL - 8, ih = h - padB - padT;
  const bw = Math.min(38, (iw / data.length) * 0.55), y = v => padT + ih - (v / max) * ih;
  const ticks = [0, max / 4, max / 2, (3 * max) / 4, max];
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px" role="img">`;
  ticks.forEach(t => { s += `<line class="gl" x1="${padL}" x2="${w - 8}" y1="${y(t)}" y2="${y(t)}"/><text x="${padL - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`; });
  data.forEach(([l, v, c], i) => {
    const cx = padL + (iw / data.length) * (i + 0.5);
    s += `<rect class="${c || cls}" x="${cx - bw / 2}" y="${y(v)}" width="${bw}" height="${Math.max(0, padT + ih - y(v))}" rx="5"/>`;
    s += `<text class="v" x="${cx}" y="${y(v) - 5}" text-anchor="middle">${v}${unit}</text><text x="${cx}" y="${h - 8}" text-anchor="middle">${esc(l)}</text>`;
  });
  if (threshold != null) s += `<line class="th" x1="${padL}" x2="${w - 8}" y1="${y(threshold)}" y2="${y(threshold)}"/><text x="${w - 10}" y="${y(threshold) - 5}" text-anchor="end" style="fill:var(--bad)">${threshold}${unit} minimum</text>`;
  return `<div style="overflow-x:auto">${s}</svg></div>`;
}
function lineChart(data, { min = 70, max = 100, h = 200 } = {}) {
  const w = 520, padL = 34, padB = 26, padT = 16, iw = w - padL - 14, ih = h - padB - padT;
  const x = i => padL + (iw / (data.length - 1)) * i, y = v => padT + ih - ((v - min) / (max - min)) * ih;
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" width="100%" role="img">`;
  for (let t = min; t <= max; t += (max - min) / 3) s += `<line class="gl" x1="${padL}" x2="${w - 14}" y1="${y(t)}" y2="${y(t)}"/><text x="${padL - 6}" y="${y(t) + 4}" text-anchor="end">${Math.round(t)}</text>`;
  const pts = data.map(([, v], i) => `${x(i)},${y(v)}`).join(" ");
  s += `<polygon class="ar" points="${x(0)},${padT + ih} ${pts} ${x(data.length - 1)},${padT + ih}"/><polyline class="ln" points="${pts}"/>`;
  data.forEach(([l, v], i) => { s += `<circle cx="${x(i)}" cy="${y(v)}" r="${i === data.length - 1 ? 5 : 3}" fill="var(--sky)" stroke="var(--card)" stroke-width="2"/><text x="${x(i)}" y="${h - 8}" text-anchor="middle">${esc(l)}</text>`; });
  const [ll, lv] = data[data.length - 1];
  s += `<text class="v" x="${x(data.length - 1) - 8}" y="${y(lv) - 10}" text-anchor="end">${lv}%</text>`;
  return s + "</svg>";
}

/* Form fields */
function fld({ n, l, type = "text", req = false, val = "", ph = "", opts = null, hint = "", attrs = "", full = false, blank = "Select…" }) {
  const id = "f-" + n;
  let input;
  if (opts) input = `<select class="input" id="${id}" name="${n}" ${req ? "required" : ""} ${attrs}><option value="">${esc(blank)}</option>${opts.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(t)}</option>`; }).join("")}</select>`;
  else if (type === "textarea") input = `<textarea class="input" id="${id}" name="${n}" placeholder="${esc(ph)}" ${req ? "required" : ""} ${attrs}>${esc(val)}</textarea>`;
  else input = `<input class="input" id="${id}" name="${n}" type="${type}" value="${esc(val)}" placeholder="${esc(ph)}" ${req ? "required" : ""} ${attrs}>`;
  return `<div class="field ${full ? "full" : ""}" data-f="${n}"><label for="${id}">${esc(l)}${req ? ' <span class="req">*</span>' : ""}</label>${input}${hint ? `<span class="hint">${esc(hint)}</span>` : ""}<span class="msg"></span></div>`;
}
/* Validates using native attributes plus data-* rules; shows inline messages; returns values or null */
function validateForm(form) {
  let ok = true; const vals = {};
  $$(".field", form).forEach(f => { f.classList.remove("err"); const m = $(".msg", f); if (m) m.textContent = ""; });
  const fail = (el, msg) => { ok = false; const f = el.closest(".field"); if (f) { f.classList.add("err"); $(".msg", f).textContent = msg; } };
  $$("input,select,textarea", form).forEach(el => {
    if (!el.name || (el.type === "radio" && !el.checked)) return;
    const v = el.type === "file" ? el.files[0] : el.type === "checkbox" ? el.checked : el.value.trim();
    vals[el.name] = v;
    const label = (el.closest(".field")?.querySelector("label")?.textContent || "This field").replace("*", "").trim();
    if (el.type === "checkbox" && el.required && !v) return fail(el, "Tick this box to continue.");
    if (el.required && (v === "" || v == null || v === false)) return fail(el, `${label} is required.`);
    if (el.type === "file") {
      if (v && el.dataset.maxmb && v.size > el.dataset.maxmb * 1048576) return fail(el, `File is larger than ${el.dataset.maxmb} MB.`);
      if (v && el.accept && !el.accept.split(",").some(a => v.name.toLowerCase().endsWith(a.trim()))) return fail(el, `Use one of: ${el.accept}.`);
      return;
    }
    if (v === "") return;
    if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return fail(el, "Enter a valid email address.");
    if (el.dataset.pattern && !new RegExp(el.dataset.pattern).test(v)) return fail(el, el.dataset.msg || "Invalid format.");
    if (el.minLength > 0 && v.length < el.minLength) return fail(el, `Enter at least ${el.minLength} characters (${v.length} so far).`);
    if (el.type === "number") {
      const n = Number(v);
      if (el.min !== "" && n < Number(el.min)) return fail(el, `Must be ${el.min} or more.`);
      if (el.max !== "" && n > Number(el.max)) return fail(el, `Must be ${el.max} or less.`);
    }
    if (el.type === "date" && el.dataset.minDate && v < el.dataset.minDate) return fail(el, el.dataset.minMsg || `Choose ${fmtDate(el.dataset.minDate)} or later.`);
    if (el.type === "date" && el.dataset.after) { const o = form.elements[el.dataset.after]?.value; if (o && v < o) return fail(el, "End date cannot be before the start date."); }
  });
  if (!ok) $(".field.err .input", form)?.focus();
  return ok ? vals : null;
}

/* Toast, modal, busy */
function toast(msg, kind = "ok") {
  const t = document.createElement("div");
  t.className = "toast " + kind; t.innerHTML = icon(kind === "bad" ? "xc" : kind === "info" ? "info" : "ok") + `<span>${esc(msg)}</span>`;
  $("#toasts").appendChild(t); setTimeout(() => t.remove(), 3600);
}
function openModal({ title, body, foot = "", wide = false }) {
  $("#modal-root").innerHTML = `<div class="overlay" data-act="overlay"><div class="modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="m-title">
    <div class="modal-h"><h2 id="m-title">${title}</h2><button class="icon-btn" data-act="close-modal" aria-label="Close">${icon("x")}</button></div>
    <div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ""}</div></div>`;
  setTimeout(() => $("#modal-root .modal input:not([type=hidden]), #modal-root .modal select, #modal-root .modal textarea")?.focus(), 30);
}
const closeModal = () => { $("#modal-root").innerHTML = ""; };
let _confirmFn = null;
function confirmBox(title, text, yesLabel, fn, danger = true) {
  _confirmFn = fn;
  openModal({ title, body: `<p>${text}</p>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn ${danger ? "btn-bad" : "btn-primary"}" data-act="confirm-yes">${esc(yesLabel)}</button>` });
}
async function busy(btn, ms = 650) {
  if (!btn) { await sleep(ms); return () => {}; }
  const html = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spin"></span> ${btn.dataset.busy || "Saving…"}`;
  await sleep(ms);
  return () => { btn.disabled = false; btn.innerHTML = html; };
}
async function copyText(text, okMsg) {
  try { await navigator.clipboard.writeText(text); toast(okMsg || "Copied to clipboard"); }
  catch { openModal({ title: "Copy the text below", body: `<textarea class="input" style="min-height:220px" readonly id="copy-fallback">${esc(text)}</textarea><p class="muted">Your browser blocked clipboard access. Select the text and copy it.</p>` }); setTimeout(() => $("#copy-fallback")?.select(), 50); }
}
const likeEsc = x => String(x).replace(/[\\%_]/g, m => "\\" + m);
const xlSafe = c => (typeof c === "string" && /^([=@\t\r]|\+(?![\d\s-]+$)|-(?![\d.,]+$))/.test(c)) ? "'" + c : c;
const toCSV = rows => rows.map(r => r.map(c => { c = xlSafe(c); return /[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c; }).join(",")).join("\n");


/* =====================================================================
   CAMPUS CONNECT · app core: Supabase client, lookups, auth, shell
   ===================================================================== */
const CFG = window.CAMPUS_CONFIG || {};
const CONFIGURED = !!(window.supabase && CFG.supabaseUrl && CFG.supabaseAnonKey && !/YOUR-/.test(CFG.supabaseUrl + CFG.supabaseAnonKey));
/* Busy-server protection. When many people sign in at once the backend may answer "too many requests" (429) or a brief 502/503/504.
   Retry a few times with a random, growing delay so the crowd spreads itself out. Only requests that are safe to repeat are retried:
   reads (GET/HEAD) on any of those statuses, anything on 429 (the server refused it before acting), and network drops on reads. */
function makeRetryFetch(base, sleep = ms => new Promise(r => setTimeout(r, ms)), rnd = Math.random) {
  return async function retryFetch(input, init = {}) {
    const method = String(init.method || (input && input.method) || "GET").toUpperCase(), safe = method === "GET" || method === "HEAD";
    for (let n = 0; ; n++) {
      let res = null, err = null;
      try { res = await base(input, init); } catch (e) { err = e; }
      const retryable = err ? safe && err.name !== "AbortError" : (res.status === 429 || (safe && [502, 503, 504].includes(res.status)));
      if (!retryable || n >= 3 || init.signal?.aborted) { if (err) throw err; return res; }
      const ra = res && Number(res.headers.get("retry-after")), cap = Math.min(8000, 500 * 2 ** n);
      await sleep(ra > 0 ? Math.min(ra * 1000, 10000) + rnd() * 400 : rnd() * cap + 150);
    }
  };
}
const sb = CONFIGURED ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }, global: { fetch: makeRetryFetch((...x) => fetch(...x)) } }) : null;

const PERIODS = [["I", "9:00", "9:50"], ["II", "9:50", "10:40"], ["III", "10:55", "11:45"], ["IV", "11:45", "12:35"], ["V", "1:30", "2:20"], ["VI", "2:20", "3:10"]];
const PERIOD_MIN = [[540, 590], [590, 640], [655, 705], [705, 755], [810, 860], [860, 910]];
if (Array.isArray(CFG.periods) && CFG.periods.length === 6) { CFG.periods.forEach((p, i) => { PERIODS[i] = [ROMAN[i + 1], p[0], p[1]]; const m = s => { const [h, mm] = s.split(":").map(Number); return (h < 8 ? h + 12 : h) * 60 + mm; }; PERIOD_MIN[i] = [m(p[0]), m(p[1])]; }); }

const S = { session: null, me: null, sp: null, settings: null, route: "dashboard", ui: {}, loading: false, data: {}, error: null, booted: false, recovery: false };
const L = { departments: [], courses: [], sections: [], subjects: [], staff: [], fprofiles: [], allocations: [] };
Object.assign(STATUS_TONE, { Withdrawn: "plain", Waived: "plain", "On duty": "info", Present: "ok", Absent: "bad" });

/* ---------- Data helpers ---------- */
async function q(p) { const { data, error } = await p; if (error) throw error; return data; }
async function fetchAll(make) { let out = [], from = 0; for (;;) { const rows = await q(make().range(from, from + 999)); out = out.concat(rows); if (rows.length < 1000) return out; from += 1000; } }
function errMsg(e) {
  const m = String(e?.message || e || "");
  if (/CC_NOT_REGISTERED|Database error saving new user/i.test(m)) return "This email is not registered with the college. Ask the college office to add it first.";
  if (e?.code === "23505" || /duplicate key/i.test(m)) return "This value already exists. It must be unique.";
  if (e?.code === "23503" || /foreign key/i.test(m)) return "This record is used elsewhere (for example by classes, subjects or students), so it cannot be removed or changed this way.";
  if (e?.code === "23514" || /check constraint/i.test(m)) return "One of the values is outside the allowed range or format.";
  if (e?.code === "42501" || /row-level security|permission denied/i.test(m)) return "You do not have permission to do this.";
  if (e?.status === 429 || /rate limit|too many requests|over_request_rate_limit|over_email_send_rate_limit/i.test(m)) return "The college server is very busy right now. Please wait about a minute and try again.";
  if (/Invalid login credentials/i.test(m)) return "The email or password is incorrect.";
  if (/Email not confirmed/i.test(m)) return "Confirm your email first. Open the link we sent to your inbox, then sign in.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "Cannot reach the server. Check your internet connection and try again.";
  return m || "Something went wrong. Please try again.";
}
const one = x => (Array.isArray(x) ? x[0] : x) || null;
const stLabel = s => ({ pending: "Pending", approved: "Approved", rejected: "Rejected", withdrawn: "Withdrawn", submitted: "Submitted", in_progress: "In Progress", resolved: "Resolved", ready: "Ready", due: "Due", paid: "Paid", waived: "Waived", present: "Present", absent: "Absent", on_duty: "On duty" }[s] || s);
const safeName = n => n.replace(/[^A-Za-z0-9._-]+/g, "_").slice(-80);
async function uploadFile(bucket, file) {
  const path = `${S.session.user.id}/${Date.now()}-${safeName(file.name)}`;
  const { error } = await sb.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type || undefined });
  if (error) throw error; return path;
}
async function openStored(bucket, path) {
  const w = window.open("", "_blank");
  try { const { data, error } = await sb.storage.from(bucket).createSignedUrl(path, 3600); if (error) throw error; if (w) w.location = data.signedUrl; else location.href = data.signedUrl; }
  catch (e) { if (w) w.close(); toast(errMsg(e), "bad"); }
}
function downloadText(filename, text, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function printHTML(title, inner) {
  const w = window.open("", "_blank"); if (!w) { toast("Allow pop-ups to print.", "bad"); return; }
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Inter,system-ui,sans-serif;color:#0E1B2E;margin:32px}h1{font-size:18px;margin:0}table{border-collapse:collapse;width:100%;font-size:13px}td,th{border:1px solid #CBD6E4;padding:6px 8px;text-align:left}.m{color:#5A6A80;font-size:12px}</style></head><body>${inner}<script>setTimeout(()=>print(),300)<\/script></body></html>`);
  w.document.close();
}

/* ---------- Day order (from college settings) ---------- */
const hdName = d => (L.holidays || []).find(h => h.on_date === d)?.name || ((S.settings?.holidays || []).includes(d) ? "Holiday" : "");
const hdFor = (d, dept, aud) => hdName(d) || (L.deptHol || []).find(h => h.on_date === d && (!h.department_id || h.department_id === dept) && (h.audience === "both" || h.audience === aud))?.name || "";
function isWorking(d) { const s = iso(d); return d.getDay() !== 0 && !hdName(s); }
function dayOrderFor(date) {
  if (!S.settings) return 0;
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (!isWorking(d)) return 0;
  const base = parseISO(S.settings.day_order_start); let n = 0; const step = d >= base ? 1 : -1; const cur = new Date(base); let g = 0;
  while (cur.getTime() !== d.getTime() && g++ < 3000) { cur.setDate(cur.getDate() + step); if (isWorking(cur)) n += step; }
  return (((n % 6) + 6) % 6) + 1;
}
const todayDO = () => dayOrderFor(NOW);
function nextWorkingDO() { const d = new Date(NOW); for (let i = 0; i < 14; i++) { const x = dayOrderFor(d); if (x) return x; d.setDate(d.getDate() + 1); } return 1; }
function currentPeriodIdx(y) { const m = NOW.getHours() * 60 + NOW.getMinutes(); return (y ? periodMinOf(y) : PERIOD_MIN).findIndex(([a, b]) => m >= a && m < b); }
const minAtt = () => S.settings?.min_attendance ?? 75;
const toneAtt = p => (p >= minAtt() + 10 ? "ok" : p >= minAtt() ? "warn" : "bad");

/* ---------- Lookups (small reference tables, loaded once after sign-in) ---------- */
async function loadLookups() {
  const [st, d, c, s, sub, staff, fp, cs, hol, dh, ph, cst] = await Promise.all([
    q(sb.from("settings").select("*").maybeSingle()),
    q(sb.from("departments").select("*").order("name")),
    q(sb.from("courses").select("*").order("name")),
    q(sb.from("class_sections").select("*").order("year").order("section")),
    q(sb.from("subjects").select("*").order("semester").order("code")),
    q(sb.from("people").select(S.me?.role === "student" ? "id,full_name,role,department_id,is_active" : "id,full_name,email,phone,role,department_id,is_active,auth_user_id").neq("role", "student").order("full_name")),
    q(sb.from("faculty_profiles").select("*")),
    q(sb.from("class_subjects").select("*")),
    q(sb.from("holidays").select("*").order("on_date")).catch(() => []),
    q(sb.from("staff_day_hours").select("*").order("on_date")).catch(() => []),
    q(sb.from("staff_person_hours").select("*")).catch(() => []),
    q(sb.from("class_subject_staff").select("*")).catch(() => []),
  ]);
  S.settings = st; Object.assign(L, { departments: d, courses: c, sections: s, subjects: sub, staff, fprofiles: fp.map(x => ({ ...x, id: x.person_id })), allocations: cs.map(a => ({ ...a, co: cst.filter(x => x.class_subject_id === a.id).map(x => x.faculty_id) })), holidays: hol, dayHours: dh, personHours: ph });
}
const byId = (arr, id) => arr.find(x => x.id === id) || null;
const deptName = id => byId(L.departments, id)?.name || "–";
const courseOf = sec => byId(L.courses, sec?.course_id);
function sectionLabel(secOrId) { const s = typeof secOrId === "string" ? byId(L.sections, secOrId) : secOrId; if (!s) return "–"; const c = courseOf(s); return `${ROMAN[s.year] || s.year} ${c ? c.code : "?"}${s.section ? " – " + s.section : ""}`; }
const subjectOf = cs => byId(L.subjects, cs?.subject_id);
const csLabel = cs => { const c = typeof cs === "string" ? byId(L.allocations, cs) : cs; return c ? `${sectionLabel(c.section_id)} · ${subjectOf(c)?.name || "?"}` : "–"; };
const staffName = id => byId(L.staff, id)?.full_name || "Not assigned";
const teachesAlloc = (a, id) => !!a && !!id && (a.faculty_id === id || (a.co || []).includes(id));
const allocStaff = a => [a.faculty_id, ...(a.co || [])].filter(Boolean).map(staffName).join(" + ") || "Not assigned";
const myAllocations = () => S.me?.role === "office" ? L.allocations.filter(a => secInScope(a.section_id)) : L.allocations.filter(a => teachesAlloc(a, S.me?.id));
const myAdvised = () => L.sections.filter(s => s.advisor_id === S.me?.id);
const deptOfSection = sec => courseOf(typeof sec === "string" ? byId(L.sections, sec) : sec)?.department_id;

/* ---------- Data sets fetched per page ---------- */
const FETCH = {
  notices: () => q(sb.from("announcements").select("*").order("published_at", { ascending: false }).limit(300)),
  myAtt: () => q(sb.from("attendance_summary").select("*").eq("student_id", S.me.id)),
  myAttRows: () => q(sb.from("attendance").select("date,period,status,class_subject_id").eq("student_id", S.me.id).order("date", { ascending: false }).limit(600)),
  myTT: () => S.sp?.section_id ? q(sb.from("timetables").select("*").eq("section_id", S.sp.section_id)) : [],
  exams: () => q(sb.from("exams").select("*").order("exam_date")),
  assignments: () => q(sb.from("assignments").select("*").order("due_date", { ascending: false })),
  submissions: () => q(sb.from("assignment_submissions").select("*")),
  materials: () => q(sb.from("study_materials").select("*").order("created_at", { ascending: false })),
  marks: () => q(sb.from("internal_marks").select("*")),
  leaves: () => q(sb.from("leave_requests").select("*, student:people!leave_requests_student_id_fkey(full_name,email,student_profiles(register_no,section_id))").order("created_at", { ascending: false }).limit(500)),
  requests: () => q(sb.from("student_requests").select("*, student:people!student_requests_student_id_fkey(full_name,student_profiles(register_no,section_id))").order("created_at", { ascending: false }).limit(500)),
  events: () => q(sb.from("events").select("*").order("event_date")),
  regs: () => q(sb.from("event_registrations").select("*")),
  seats: async () => { const r = await q(sb.rpc("event_seat_counts")); const m = {}; (r || []).forEach(x => (m[x.event_id] = Number(x.taken))); return m; },
  fees: () => fetchAll(() => sb.from("fee_records").select("*, student:people!fee_records_student_id_fkey(full_name,department_id,student_profiles(register_no,roll_no,section_id))").order("due_date", { ascending: false })),
  facTT: () => { const ids = myAllocations().map(a => a.id); return ids.length ? q(sb.from("timetables").select("*").in("class_subject_id", ids)) : []; },
  allTT: () => fetchAll(() => sb.from("timetables").select("*")),
  classAtt: () => fetchAll(() => sb.from("class_attendance_summary").select("*")),
  attSummary: () => fetchAll(() => sb.from("attendance_summary").select("*")),
  students: () => fetchAll(() => sb.from("student_profiles").select("*, person:people!student_profiles_person_id_fkey(id,full_name,email,phone,department_id,is_active,auth_user_id)").order("register_no")),
  counts: async () => { const c = async r => { const { count, error } = await sb.from("people").select("id", { count: "exact", head: true }).eq("role", r); if (error) throw error; return count || 0; }; const [s, f, h, a, o] = await Promise.all(["student", "faculty", "hod", "admin", "office"].map(c)); const { count: t } = await sb.from("timetables").select("id", { count: "exact", head: true }); return { student: s, faculty: f, hod: h, admin: a, office: o, tt: t || 0 }; },
};
async function roster(sectionId) {
  if (!sectionId) return [];
  const rows = await q(sb.from("student_profiles").select("person_id,register_no,roll_no,status,person:people!student_profiles_person_id_fkey(full_name,email,phone)").eq("section_id", sectionId).eq("status", "Active").order("register_no"));
  return rows.map(r => ({ id: r.person_id, reg: r.register_no, roll: r.roll_no, name: one(r.person)?.full_name || "–" }));
}
async function need(keys) { const vals = await Promise.all(keys.map(k => FETCH[k]())); keys.forEach((k, i) => (S.data[k] = vals[i])); }

/* ---------- Navigation ---------- */
const NAV = {
  student: [["Overview", [["dashboard", "Dashboard", "home"], ["profile", "My Profile", "user"], ["idcard", "Digital ID", "id"]]],
    ["Academics", [["attendance", "Attendance", "check"], ["timetable", "Timetable", "cal"], ["academics", "Academics", "book"], ["notices", "Notices", "bell"]]],
    ["Services", [["leave", "Leave", "file"], ["helpdesk", "Help Desk", "buoy"], ["events", "Events", "star"], ["fees", "Fees", "wallet"]]]],
  faculty: [["Overview", [["dashboard", "Dashboard", "home"], ["classes", "My Classes", "users"], ["timetable", "Timetable", "cal"]]],
    ["Teaching", [["mark", "Mark Attendance", "check"], ["materials", "Study Materials", "upload"], ["assignments", "Assignments", "list"], ["marks", "Internal Marks", "pencil"]]],
    ["Students", [["approvals", "Leave Approvals", "ok"], ["reports", "Attendance Reports", "chart"], ["notices", "Notices", "bell"]]]],
  hod: [["Department", [["dashboard", "Dashboard", "home"], ["students", "Department Students", "users"], ["monitor", "Attendance Monitor", "chart"], ["ftimetable", "Faculty Timetable", "grid"], ["deptnotices", "Department Notices", "mega"]]],
    ["My Teaching", [["classes", "My Classes", "book"], ["timetable", "My Timetable", "cal"], ["mark", "Mark Attendance", "check"], ["materials", "Study Materials", "upload"], ["assignments", "Assignments", "list"], ["marks", "Internal Marks", "pencil"]]],
    ["Students", [["approvals", "Leave Approvals", "ok"], ["reports", "Attendance Reports", "file"], ["notices", "Notices", "bell"]]]],
  admin: [["Overview", [["dashboard", "Dashboard", "chart"], ["settings-page", "College Settings", "building"]]],
    ["Academic setup", [["departments", "Departments", "building"], ["courses", "Courses", "layers"], ["sections", "Classes", "users"], ["subjects", "Subjects", "book"], ["allocations", "Teaching Allocation", "pencil"], ["timetables", "Timetables", "grid"]]],
    ["People", [["staff", "Staff (HOD, Faculty)", "shield"], ["students", "Students", "cap"]]],
    ["Office", [["circulars", "Circulars", "mega"], ["exams", "Examinations", "file"], ["events", "Events", "star"], ["fees", "Fees", "wallet"], ["helpdesk", "Help Desk", "buoy"], ["attendance", "Attendance", "check"]]]],
};
NAV.office = [["Overview", [["dashboard", "Dashboard", "home"]]]];
NAV.security = [["Gate", [["dashboard", "Gate", "shield"], ["visitors", "Visitors", "users"]]]];
const BOTTOM = { security: ["dashboard", "visitors"], office: ["dashboard"], student: ["dashboard", "attendance", "timetable", "notices"], faculty: ["dashboard", "mark", "approvals", "timetable"], hod: ["dashboard", "students", "mark", "approvals"], admin: ["dashboard", "students", "staff", "circulars"] };
const navItems = role => navG(role).flatMap(g => g[1]);
const navLabel = (role, r) => (navItems(role).find(x => x[0] === r) || [r, "Page"])[1];
const VIEWS = { student: {}, faculty: {}, hod: {}, admin: {}, office: {}, security: {} };
const LOAD = { student: {}, faculty: {}, hod: {}, admin: {}, office: {}, security: {} };
const AFTER = [];

/* sidebar: long menus (admin) fold into groups that open and close */
function navHtml(role) {
  const links = its => its.map(([r, l, ic]) => `<a href="#${r}" ${r === S.route ? 'aria-current="page"' : ""}>${icon(ic)}<span>${l}</span></a>`).join("");
  if (navItems(role).length <= 14) return navG(role).map(([g, its]) => `<div class="nav-label">${g}</div>` + links(its)).join("");
  const st = (S.ui.navOpen ||= {});
  return navG(role).map(([g, its]) => { const open = st[g] ?? its.some(x => x[0] === S.route); return `<div class="nav-grp ${open ? "open" : ""}"><button type="button" class="nav-label nav-toggle" data-act="nav-g" data-g="${esc(g)}" aria-expanded="${open}"><span>${g}</span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button><div class="nav-items"><div class="nav-in">${links(its)}</div></div></div>`; }).join("");
}

/* ---------- Render ---------- */
function render() {
  const root = $("#root");
  if (!CONFIGURED) { root.innerHTML = viewNotConfigured(); return; }
  if (!S.booted) { root.innerHTML = `<div class="login-form-wrap" style="min-height:100%"><div class="stack" style="align-items:center">${CREST()}<span class="spin" style="color:var(--sky-ink)"></span></div></div>`; return; }
  if (!S.session || !S.me) { root.innerHTML = viewLogin(); return; }
  const role = S.me.role;
  if (!S.settings) { root.innerHTML = role === "admin" ? viewSetup() : viewNotReady(); return; }
  const items = navItems(role);
  if (!items.some(i => i[0] === S.route)) S.route = "dashboard";
  const view = VIEWS[role][S.route];
  const initials = S.me.full_name.split(/\s+/).filter(w => /^[A-Za-z]/.test(w) && !/^(Dr|Mr|Mrs|Ms|Prof)\.?$/i.test(w)).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "U";
  const roleLabel = { student: "Student", faculty: "Faculty", hod: "Head of Department", admin: S.me.realRole ? ROLE_LABEL[S.me.realRole] : "Admin", office: "Office", security: "Gate Security" }[role]; const roleTitle = role === "office" && S.me.permissions?._title ? S.me.permissions._title : roleLabel;
  const avatar = S.ui.photoUrl ? `<img src="${esc(S.ui.photoUrl)}" alt="">` : esc(initials);
  root.innerHTML = `<div class="app"><div class="drawer-ov" data-act="drawer"></div>
    <aside class="side" aria-label="Main navigation">
      ${sideBrand()}
      <nav class="nav">${navHtml(role)}</nav>
      <div class="side-user"><div class="avatar">${avatar}</div><div style="min-width:0"><b>${esc(S.me.full_name)}</b><span>${esc(roleTitle)}</span></div><button data-act="logout" aria-label="Sign out" title="Sign out">${icon("logout")}</button></div>
    </aside>
    <div class="main">
      ${topHeader(role)}
      <main class="content" id="content">${S.loading ? skeleton() : S.error ? errorState(S.error) : view ? safeView(view) : empty("This page is not available.")}</main>
    </div>
    <nav class="bottom-nav" aria-label="Quick navigation">
      ${BOTTOM[role].map(r => { const it = items.find(x => x[0] === r); return `<a href="#${r}" ${r === S.route ? 'aria-current="page"' : ""}>${icon(it[2])}<span>${it[1].replace("Department ", "").replace("Mark Attendance", "Attendance").replace("Leave Approvals", "Approvals").replace(" (HOD, Faculty)", "")}</span></a>`; }).join("")}
      <button data-act="more" ${BOTTOM[role].includes(S.route) ? "" : 'aria-current="page"'}>${icon("more")}<span>More</span></button>
    </nav></div>`;
  if (!S.loading) { while (AFTER.length) { try { AFTER.shift()(); } catch (e) { console.error(e); } } }
}
function safeView(v) { try { return v(); } catch (e) { console.error(e); return errorState(e); } }
const errorState = e => `<section class="card"><div class="empty"><div class="ic" style="background:var(--bad-soft);color:var(--bad)">${icon("alert")}</div><b>This page could not load</b><p>${esc(errMsg(e))}</p><button class="btn btn-primary btn-sm" data-act="retry">Try again</button></div></section>`;
function skeleton() { return `<div class="skel" style="height:34px;width:40%"></div><div class="grid g4">${'<div class="skel" style="height:96px"></div>'.repeat(4)}</div><div class="grid g-main"><div class="skel" style="height:280px"></div><div class="skel" style="height:280px"></div></div>`; }
let _navSeq = 0;
async function go(route) {
  S.route = route || "dashboard"; S.error = null; S.ui.crudQ = ""; S.ui.sQ = "";
  $("#sheet-root").innerHTML = ""; closeModal();
  if (!S.me || !S.settings) { render(); return; }
  const role = S.me.role; if (!navItems(role).some(i => i[0] === S.route)) S.route = "dashboard";
  const loader = LOAD[role][S.route];
  const seq = ++_navSeq;
  S.loading = !!loader; render(); window.scrollTo(0, 0);
  if (loader) { try { await loader(); } catch (e) { console.error(e); if (seq === _navSeq) S.error = e; } }
  if (seq !== _navSeq) return;
  S.loading = false; render();
}
async function refresh() { const role = S.me.role, loader = LOAD[role][S.route]; try { if (loader) await loader(); S.error = null; } catch (e) { S.error = e; } rerender(); }
function rerender() { const y = window.scrollY; render(); window.scrollTo(0, y); }
window.addEventListener("hashchange", () => { if (S.me && S.settings) go(location.hash.slice(1)); });

/* ---------- Event delegation ---------- */
const ACT = {}; const FORM = {};
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t) return;
  if (t.dataset.act === "overlay" && e.target !== t) return;
  const fn = ACT[t.dataset.act]; if (fn) { e.preventDefault(); fn(t, e); }
});
document.addEventListener("submit", async e => {
  const form = e.target, name = form.dataset.form; if (!name || !FORM[name]) return;
  e.preventDefault();
  const vals = validateForm(form);
  const btn = form.querySelector("[type=submit]") || document.querySelector(`[form="${form.id}"]`);
  if (!vals) { toast("Please fix the highlighted fields.", "bad"); return; }
  try { await FORM[name](vals, btn, form); }
  catch (err) { console.error(err); if (btn) { btn.disabled = false; if (btn.dataset.html) btn.innerHTML = btn.dataset.html; } toast(errMsg(err), "bad"); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeModal(); $("#sheet-root").innerHTML = ""; } });
document.addEventListener("input", e => {
  const el = e.target, f = el.closest?.(".field.err"); if (f) { f.classList.remove("err"); const m = $(".msg", f); if (m) m.textContent = ""; }
  const map = { "n-search": "nQ", "s-search": "sQ", "crud-search": "crudQ" }, k = map[el.id];
  if (k) { S.ui[k] = el.value; const pos = el.selectionStart; rerender(); const n = document.getElementById(el.id); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
});
document.addEventListener("change", e => { const k = e.target.dataset?.ui; if (k) { S.ui[k] = e.target.value; if (e.target.dataset.reload) refresh(); else rerender(); } });
/* busy() that remembers the original label so errors can restore it */
const _busy = busy;
async function busyBtn(btn, ms = 0) { if (btn) btn.dataset.html = btn.innerHTML; return _busy(btn, ms); }
ACT["close-modal"] = closeModal; ACT.overlay = closeModal;
ACT["confirm-yes"] = async t => { const fn = _confirmFn; _confirmFn = null; const done = await busyBtn(t); try { if (fn) await fn(); closeModal(); } catch (e) { toast(errMsg(e), "bad"); } finally { done(); } };
ACT.ui = t => { S.ui[t.dataset.k] = t.dataset.v; rerender(); };
ACT.retry = () => go(S.route);
ACT["ui-go"] = t => { S.ui[t.dataset.k] = t.dataset.v; const r = t.getAttribute("href").slice(1); if (r === S.route) rerender(); else location.hash = r; };
async function signOutNow() {
  S.me = null; S.sp = null; S.session = null; S.data = {}; S.ui = { loginInfo: "You have signed out." }; S.loading = false;
  closeModal(); document.documentElement.classList.remove("drawer-open"); const sh = $("#sheet-root"); if (sh) sh.innerHTML = ""; history.replaceState(null, "", location.pathname); render(); scrollTo(0, 0);
  try { await Promise.race([sb.auth.signOut({ scope: "local" }), new Promise(r => setTimeout(r, 3000))]); } catch (e) { console.warn(e); }
  try { Object.keys(localStorage).filter(k => k.startsWith("sb-")).forEach(k => localStorage.removeItem(k)); } catch {}
}
ACT.logout = () => confirmBox("Sign out?", "You will return to the sign-in page.", "Sign out", signOutNow, false);
ACT.more = () => {
  const role = S.me.role;
  $("#sheet-root").innerHTML = `<div class="overlay" data-act="close-sheet" style="place-items:end stretch;padding:0"></div><div class="sheet" role="dialog" aria-label="All pages"><div class="row between"><h3>All pages</h3><button class="icon-btn" data-act="close-sheet" aria-label="Close">${icon("x")}</button></div>
  ${navG(role).map(([g, its]) => `<div class="sheet-g">${esc(g)}</div><div class="sheet-grid">${its.map(([r, l, ic]) => `<a href="#${r}" ${r === S.route ? 'aria-current="page"' : ""}>${icon(ic, "lg")}<span>${l}</span></a>`).join("")}</div>`).join("")}
  <button class="btn btn-ghost btn-block" style="margin-top:14px" data-act="logout">${icon("logout")} Sign out</button></div>`;
};
ACT["close-sheet"] = () => { $("#sheet-root").innerHTML = ""; };
ACT["open-stored"] = t => openStored(t.dataset.bucket, t.dataset.path);

/* ---------- Auth lifecycle ---------- */
async function loadMe() {
  S.me = null; S.sp = null; S.ui = {};
  if (!S.session) return;
  const me = await q(sb.from("people").select("*").eq("auth_user_id", S.session.user.id).maybeSingle());
  if (!me) { await sb.auth.signOut(); S.ui.loginError = "Your sign-in is not linked to a college record. Contact the college office."; return; }
  if (!me.is_active) { await sb.auth.signOut(); S.ui.loginError = "Your account has been deactivated. Contact the college office."; return; }
  if (me.role === "principal" || me.role === "super_admin") { me.realRole = me.role; me.role = "admin"; }
  S.me = me;
  await loadLookups();
  if (me.role === "student") {
    S.sp = await q(sb.from("student_profiles").select("*").eq("person_id", me.id).maybeSingle());
    if (S.sp?.photo_path) { const { data } = await sb.storage.from("photos").createSignedUrl(S.sp.photo_path, 3600 * 12); S.ui.photoUrl = data?.signedUrl || null; }
  }
}
async function boot() {
  if (!CONFIGURED) { render(); return; }
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  try { await loadMe(); } catch (e) { console.error(e); S.ui.loginError = errMsg(e); }
  S.booted = true;
  if (S.me && S.settings) go(location.hash.slice(1) || "dashboard"); else { if (!S.session) await checkSetup(); render(); }
  sb.auth.onAuthStateChange((event, session) => { setTimeout(() => onAuth(event, session), 0); });
  async function onAuth(event, session) {
    if (event === "SIGNED_OUT" && !S.me) { S.session = null; return; }
    if (event === "PASSWORD_RECOVERY") { S.recovery = true; S.session = session; render(); openRecovery(); return; }
    if (event === "TOKEN_REFRESHED" || event === "USER_UPDATED" || event === "INITIAL_SESSION") { S.session = session; return; }
    if (event === "SIGNED_IN" && S.me && session?.user?.id === S.session?.user?.id) { S.session = session; return; }
    S.session = session;
    try { await loadMe(); } catch (e) { S.ui.loginError = errMsg(e); }
    if (!S.session) await checkSetup();
    if (S.me && S.settings) { go(location.hash.slice(1) || "dashboard"); } else render();
  }
}
async function checkSetup() { try { const { data } = await sb.rpc("setup_needed"); S.ui.setupNeeded = !!data; } catch { S.ui.setupNeeded = false; } }

/* ---------- Screens before sign-in ---------- */
function viewNotConfigured() {
  return `<div class="login-form-wrap" style="min-height:100%"><div class="card stack" style="max-width:560px">
    <div class="row">${CREST()}<div><h2>Tagore Connect is not connected yet</h2><p class="muted">Add your Supabase project details to <span class="mono">config.js</span>.</p></div></div>
    <ol style="margin:0;padding-left:20px;line-height:1.8"><li>Create a free project at supabase.com.</li><li>Run <span class="mono">supabase/schema.sql</span> and then <span class="mono">supabase/policies.sql</span> in the SQL Editor.</li><li>Copy the Project URL and the <b>anon public</b> key from Project Settings → API into <span class="mono">config.js</span>.</li><li>Reload this page. The first account you create becomes the Administrator.</li></ol>
    <p class="muted" style="font-size:.8rem">See README.md for the full guide.</p></div></div>`;
}
function viewNotReady() {
  return `<div class="login-form-wrap" style="min-height:100%"><div class="card stack" style="max-width:480px;text-align:center;align-items:center">${CREST()}<h2>College setup is not finished</h2><p class="muted">The administrator has not completed the college settings yet. Please try again later.</p><button class="btn btn-ghost" data-act="logout">${icon("logout")} Sign out</button></div></div>`;
}
function brandPanel() {
  const name = S.settings?.college_name || CFG.collegeName || "Your College";
  return `<section class="login-brand"><i class="lg-blob b1"></i><i class="lg-blob b2"></i><i class="lg-blob b3"></i>
      <div class="crest">${CREST()}<div><div class="crest-name">${esc(name.toUpperCase())}</div><div class="crest-sub">${esc(CFG.collegePlace || "")}${CFG.affiliation ? " · " + esc(CFG.affiliation) : ""}</div></div></div>
      <div class="login-hero"><div class="eyebrow" style="color:#7DD3FC">Tagore Connect</div><h1 style="margin-top:8px">Your College. <br>Your Campus. <br><span>Your Future.</span></h1>
        <p>Attendance, timetables, notices, leave, marks, fees and your digital ID in one place, for students, faculty, HODs and the college office.</p></div>
    </section>`;
}
function viewLogin() {
  let mode = S.ui.loginMode || (S.ui.setupNeeded ? "setup" : "signin"); if (mode === "activate" || (mode === "setup" && !S.ui.setupNeeded)) mode = "signin";
  const tabsHtml = !S.ui.setupNeeded ? "" : `<div class="role-tabs" style="grid-template-columns:repeat(2,1fr)" role="group" aria-label="Choose">${[["signin", "Sign in"], ["setup", "First-time setup"]].map(([k, l]) => `<button type="button" aria-pressed="${k === mode}" data-act="login-mode" data-v="${k}">${l}</button>`).join("")}</div>`;
  let body;
  if (mode === "signin") body = signinBody();
  else if (mode === "activate") body = `<form class="stack" data-form="activate" id="activate-form" novalidate>
      <div class="alert info">${icon("info")}<div><p>Use the email the college office registered for you. You will set your own password.</p></div></div>
      ${fld({ n: "email", l: "College email", type: "email", req: true, attrs: 'autocomplete="username"' })}
      ${fld({ n: "password", l: "Choose a password", type: "password", req: true, attrs: 'minlength="8" autocomplete="new-password"', hint: "At least 8 characters." })}
      ${fld({ n: "password2", l: "Confirm password", type: "password", req: true, attrs: 'autocomplete="new-password"' })}
      <button class="btn btn-primary btn-block" type="submit" style="padding:12px">Activate my account</button></form>`;
  else body = `<form class="stack" data-form="setupadmin" id="setup-form" novalidate>
      <div class="alert warn">${icon("shield")}<div><b>No administrator exists yet.</b><p>The account you create now becomes the college Administrator. Do this once, right after installing.</p></div></div>
      ${fld({ n: "full_name", l: "Your full name", req: true, attrs: 'minlength="3"' })}
      ${fld({ n: "email", l: "Email", type: "email", req: true })}
      ${fld({ n: "password", l: "Password", type: "password", req: true, attrs: 'minlength="8" autocomplete="new-password"', hint: "At least 8 characters." })}
      ${fld({ n: "password2", l: "Confirm password", type: "password", req: true, attrs: 'autocomplete="new-password"' })}
      <button class="btn btn-primary btn-block" type="submit" style="padding:12px">Create administrator account</button></form>`;
  const nm = S.settings?.college_name || CFG.collegeName || "Your College";
  return `<div class="login alive">
    <aside class="login-brand">
      <div class="goo-home"><div class="goo" aria-hidden="true"><i></i><i></i>${CREST()}</div></div>
      <div class="fx" aria-hidden="true"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><i class="grid"></i>
        ${Array.from({ length: 14 }, (_, i) => `<i class="pt" style="--x:${(i * 7 + 5) % 96}%;--s:${3 + (i * 5) % 6}px;--t:${9 + (i * 3) % 9}s;--dl:${-(i * 1.7).toFixed(1)}s"></i>`).join("")}
        <span class="chip c1">${icon("cap")}</span><span class="chip c2">${icon("book")}</span><span class="chip c3">${icon("cal")}</span><span class="chip c4">${icon("shield")}</span></div>
      <div class="crest">${CREST()}<div><div class="crest-name">Tagore Connect</div><div class="crest-sub">${esc(nm)}</div></div></div>
      <div class="login-hero"><h2>College management,<br>in one place.</h2><p>${esc([nm, CFG.collegePlace].filter(Boolean).join(", "))}. ${esc(CFG.affiliation || "")}</p>
        <ul class="login-facts"><li>${icon("check")}Student and staff attendance</li><li>${icon("wallet")}Fees, receipts and payment checks</li><li>${icon("mega")}Circulars, events and alerts</li></ul></div>
      <div class="login-foot">Authorised college users only.</div>
    </aside>
    <main class="login-form-wrap"><div class="login-form">
      <div><h1>${mode === "signin" ? "Welcome back" : mode === "activate" ? "Activate your account" : "First-time setup"}</h1><p class="muted" style="margin-top:4px">${mode === "signin" ? "Sign in with your password or a one-time email code." : mode === "activate" ? "First time here? Set up your password." : "Create the administrator account."}</p></div>
      ${tabsHtml}<div id="login-msg">${S.ui.loginError ? `<div class="alert bad">${icon("alert")}<div><p>${esc(S.ui.loginError)}</p></div></div>` : S.ui.loginInfo ? `<div class="alert ok">${icon("ok")}<div><p>${esc(S.ui.loginInfo)}</p></div></div>` : ""}</div>
      ${body}
    </div></main></div>`;
}
ACT["login-mode"] = t => { S.ui.loginMode = t.dataset.v; S.ui.loginError = ""; S.ui.loginInfo = ""; render(); };
const loginMsg = (msg, ok = false) => { $("#login-msg").innerHTML = `<div class="alert ${ok ? "ok" : "bad"}">${icon(ok ? "ok" : "alert")}<div><p>${esc(msg)}</p></div></div>`; };
function samePw(v, form) { if (v.password !== v.password2) { const f = $('[data-f="password2"]', form); f.classList.add("err"); $(".msg", f).textContent = "Passwords do not match."; return false; } return true; }
FORM.signin = async (v, btn) => {
  const done = await busyBtn(btn); S.ui.loginError = "";
  const { error } = await sb.auth.signInWithPassword({ email: v.email, password: v.password });
  done(); if (error) loginMsg(errMsg(error));
};
FORM.activate = async (v, btn, form) => {
  if (!samePw(v, form)) return;
  const done = await busyBtn(btn);
  const { data, error } = await sb.auth.signUp({ email: v.email, password: v.password, options: { emailRedirectTo: location.origin + location.pathname } });
  done();
  if (error) { loginMsg(errMsg(error)); return; }
  if (!data.session) { S.ui.loginMode = "signin"; S.ui.loginInfo = `Account created. We sent a confirmation link to ${v.email}. Open it, then sign in here.`; render(); }
};
FORM.setupadmin = async (v, btn, form) => {
  if (!samePw(v, form)) return;
  const done = await busyBtn(btn);
  const { data, error } = await sb.auth.signUp({ email: v.email, password: v.password, options: { data: { full_name: v.full_name }, emailRedirectTo: location.origin + location.pathname } });
  done();
  if (error) { loginMsg(errMsg(error)); return; }
  S.ui.setupNeeded = false;
  if (!data.session) { S.ui.loginMode = "signin"; S.ui.loginInfo = `Administrator account created. Confirm the link sent to ${v.email}, then sign in.`; render(); }
};
ACT.forgot = () => openModal({ title: "Reset your password", body: `<form id="forgot-form" data-form="forgot" novalidate class="stack"><p class="muted">Enter your college email. We will send a link to set a new password.</p>${fld({ n: "email", l: "College email", type: "email", req: true, val: $("#f-email")?.value || "" })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="forgot-form" data-busy="Sending…">Send reset link</button>` });
FORM.forgot = async (v, btn) => { const done = await busyBtn(btn); const { error } = await sb.auth.resetPasswordForEmail(v.email, { redirectTo: location.origin + location.pathname }); done(); if (error) throw error; closeModal(); toast(`If ${v.email} has an account, a reset link is on its way.`, "info"); };
function openRecovery() { openModal({ title: "Set a new password", body: `<form id="rec-form" data-form="recover" novalidate class="stack">${fld({ n: "password", l: "New password", type: "password", req: true, attrs: 'minlength="8" autocomplete="new-password"' })}${fld({ n: "password2", l: "Confirm password", type: "password", req: true })}</form>`, foot: `<button class="btn btn-primary" type="submit" form="rec-form">Save password</button>` }); }
FORM.recover = async (v, btn, form) => { if (!samePw(v, form)) return; const done = await busyBtn(btn); const { error } = await sb.auth.updateUser({ password: v.password }); done(); if (error) throw error; S.recovery = false; closeModal(); toast("Password updated"); history.replaceState(null, "", location.pathname); };

/* ---------- First-time college setup (admin) ---------- */
function settingsForm(st = {}) {
  return `<form id="settings-form" data-form="settings" novalidate class="form-grid">
    ${fld({ n: "college_name", l: "College name", req: true, val: st.college_name || CFG.collegeName || "", full: true, attrs: 'minlength="3"' })}
    ${fld({ n: "college_place", l: "Place", val: st.college_place ?? CFG.collegePlace ?? "", ph: "e.g. Chromepet, Chennai – 44" })}
    ${fld({ n: "affiliation", l: "Affiliation", val: st.affiliation ?? CFG.affiliation ?? "", ph: "e.g. Affiliated to the University of Madras" })}
    ${fld({ n: "academic_year", l: "Academic year", req: true, val: st.academic_year || "", ph: "2026-27", attrs: 'data-pattern="^\\d{4}-\\d{2}$" data-msg="Use the format 2026-27."' })}
    ${fld({ n: "min_attendance", l: "Minimum attendance %", type: "number", req: true, val: st.min_attendance ?? 75, attrs: 'min="0" max="100"' })}
    ${fld({ n: "day_order_start", l: "A date that is Day Order I", type: "date", req: true, val: st.day_order_start || "", hint: "Day orders then rotate I–VI over working days, skipping Sundays and the holidays below." })}
    ${fld({ n: "cia_max", l: "CIA-I and CIA-II are out of", type: "number", req: true, val: st.cia_max || 50, attrs: 'min="1" max="1000"', hint: "Used for internal marks. CIA-I, CIA-II and Model Exam together make 10 marks." })}
    ${fld({ n: "model_max", l: "Model Exam is out of", type: "number", req: true, val: st.model_max || 100, attrs: 'min="1" max="1000"' })}
    ${fld({ n: "holidays", l: "Holidays (one date per line, YYYY-MM-DD)", type: "textarea", val: (st.holidays || []).join("\n"), full: true, ph: "2026-12-25\n2027-01-14" })}
  </form>`;
}
function viewSetup() {
  return `<div class="login-form-wrap" style="min-height:100%;align-items:flex-start"><div class="card stack" style="max-width:720px;width:100%">
    <div class="row">${CREST()}<div><span class="eyebrow">Step 1 of 1</span><h2>Welcome, ${esc(S.me.full_name)}. Set up your college.</h2><p class="muted">You can change these later under College Settings.</p></div></div>
    ${settingsForm()}<div class="row" style="justify-content:space-between"><button class="btn btn-ghost" data-act="logout">${icon("logout")} Sign out</button><button class="btn btn-primary" type="submit" form="settings-form" data-busy="Saving…">Save and continue</button></div></div></div>`;
}
function parseHolidays(txt) {
  const out = []; for (const line of String(txt || "").split(/[\s,]+/)) { if (!line) continue; if (!/^\d{4}-\d{2}-\d{2}$/.test(line) || isNaN(parseISO(line))) throw new Error(`"${line}" is not a valid date. Use YYYY-MM-DD.`); out.push(line); }
  return [...new Set(out)].sort();
}
FORM.settings = async (v, btn) => {
  const holidays = parseHolidays(v.holidays);
  if (!isWorking(parseISO(v.day_order_start)) || parseISO(v.day_order_start).getDay() === 0 || holidays.includes(v.day_order_start)) throw new Error("The Day Order I date must be a working day (not a Sunday or holiday).");
  const done = await busyBtn(btn);
  const row = { id: 1, college_name: v.college_name, college_place: v.college_place, affiliation: v.affiliation, academic_year: v.academic_year, min_attendance: Number(v.min_attendance), day_order_start: v.day_order_start, holidays, cia_max: Math.max(1, Number(v.cia_max) || 50), model_max: Math.max(1, Number(v.model_max) || 100) };
  try { S.settings = await q(sb.from("settings").upsert(row).select().single()); } finally { done(); }
  toast("College settings saved");
  if (S.route === "settings-page") rerender(); else go("dashboard");
};

/* =====================================================================
   STUDENT
   ===================================================================== */
const mySection = () => byId(L.sections, S.sp?.section_id);
const myYear = () => mySection()?.year || 1;
const myCS = () => L.allocations.filter(a => a.section_id === S.sp?.section_id);
const needFor = (a, t) => minAtt() >= 100 ? (a >= t ? 0 : 999) : Math.max(0, Math.ceil((minAtt() / 100 * t - a) / (1 - minAtt() / 100)));
const canMiss = (a, t) => Math.max(0, Math.floor((a - minAtt() / 100 * t) / (minAtt() / 100)));
function attStats() {
  const rows = myCS().map(cs => { const s = (S.data.myAtt || []).find(x => x.class_subject_id === cs.id); const a = s?.attended || 0, t = s?.conducted || 0; return { cs, sub: subjectOf(cs), a, t, p: t ? pct(a, t) : null, need: needFor(a, t), miss: canMiss(a, t) }; });
  const A = rows.reduce((s, r) => s + r.a, 0), T = rows.reduce((s, r) => s + r.t, 0);
  return { rows, A, T, p: T ? pct(A, T) : null, low: rows.filter(r => r.p != null && r.p < minAtt()) };
}
const attMarks = p => (p == null ? 0 : p >= 90 ? 5 : p >= 85 ? 4 : p >= 80 ? 3 : p >= 75 ? 2 : 0);
const MAXES = () => ({ cia: S.settings?.cia_max || 50, model: S.settings?.model_max || 100 });
const r1 = x => Math.round(x * 10) / 10, nz = x => Number(x) || 0;
const exams10 = m => { const mx = MAXES(); return r1((nz(m.test1) / mx.cia + nz(m.test2) / mx.cia + nz(m.model) / mx.model) / 3 * 10); };
const internal25 = (m, p) => r1(exams10(m) + nz(m.seminar) + nz(m.assignment) + attMarks(p));
function ttEntry(rows, d, p) { const r = (rows || []).find(x => x.day_order === d && x.period === p + 1); if (!r || !r.class_subject_id) return null; const cs = byId(L.allocations, r.class_subject_id); if (!cs) return null; return { cs, sub: subjectOf(cs), fac: staffName(cs.faculty_id), room: r.room || byId(L.sections, cs.section_id)?.room || "" }; }
const subjLine = e => e ? `<b>${esc(e.sub?.name || "?")}</b><div class="muted" style="font-size:.78rem">${esc(e.fac)}${e.room ? " · " + esc(e.room) : ""}</div>` : `<span class="faint">Free period</span>`;
const readKey = () => "cc-read-" + (S.me?.id || "");
function readSet() { try { return new Set(JSON.parse(localStorage.getItem(readKey()) || "[]")); } catch { return new Set(); } }
function markRead(ids) { const s = readSet(); ids.forEach(i => s.add(i)); try { localStorage.setItem(readKey(), JSON.stringify([...s].slice(-500))); } catch { /* storage unavailable */ } }
const NOTICE_IC = { general: "mega", department: "building", exam: "file", event: "star", important: "alert" };
const NOTICE_LABEL = { general: "General circular", department: "Department", exam: "Examination", event: "Event", important: "Important" };
function noticeItem(n, read) { return `<button class="notice" data-act="open-notice" data-id="${n.id}"><span class="ic ${n.category}">${icon(NOTICE_IC[n.category])}</span><span style="flex:1;min-width:0"><span class="row" style="gap:6px"><span class="eyebrow">${NOTICE_LABEL[n.category]}</span><span class="faint" style="font-size:.74rem">· ${fmtShort(istDay(n.published_at))}</span></span><h4 style="margin-top:2px">${esc(n.title)}</h4><span class="muted" style="font-size:.8rem">${esc(n.issued_by)}</span></span>${read ? "" : '<span class="unread" title="Unread"></span>'}</button>`; }
ACT["open-notice"] = t => {
  const n = (S.data.notices || []).find(x => x.id === t.dataset.id); if (!n) return;
  markRead([n.id]);
  openModal({ title: esc(n.title), body: `<div class="row">${badge(NOTICE_LABEL[n.category], n.category === "important" ? "bad" : n.category === "exam" ? "warn" : "info")}<span class="muted">${esc(n.issued_by)} · ${fmtDate(istDay(n.published_at))}</span></div><p style="font-size:.95rem;line-height:1.65;white-space:pre-wrap">${esc(n.body)}</p><p class="muted">Audience: ${esc(n.audience)}${(n.department_ids || []).length ? " · " + n.department_ids.map(d => esc(deptName(d))).join(", ") : n.department_id ? " · " + esc(deptName(n.department_id)) : ""}</p>`, foot: `<button class="btn btn-primary" data-act="close-modal">Done</button>` });
  rerender();
};
const noProfile = () => `<section class="card">${empty("Your student record is not complete yet. Ask the college office to assign your class.", "info")}</section>`;

/* ---------- Dashboard pieces shared by student, staff and HOD (same look as the admin dashboard) ---------- */
const pdHero = (date, title, line) => `<section class="pd-hero"><span class="pd-date">${date}</span><h1>${title}</h1><p>${line}</p></section>`;
const pdKpi = (ic, label, val, sub, href, tn = "") => `<a class="pd-kpi ${tn}" href="${href}"><span class="pd-k-top"><span>${label}</span>${icon(ic)}</span><b>${val}</b><small>${sub}</small></a>`;
const pdSec = t => `<h2 class="pd-sec">${t}</h2>`;
const pdActs = list => `<section class="card pd-acts">${list.map(([r, ic, l]) => `<a class="pd-act" href="#${r}"><span>${icon(ic)}</span>${l}</a>`).join("")}</section>`;
const pdToday = () => NOW.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
/* add a block under the welcome card */
const pdTop = (html, block) => { const i = html.indexOf("</section>"); return i < 0 ? block + html : html.slice(0, i + 10) + block + html.slice(i + 10); };

/* ---------- Dashboard ---------- */
LOAD.student.dashboard = () => need(["myAtt", "myTT", "notices", "exams", "assignments", "submissions", "fees"]);
VIEWS.student.dashboard = () => {
  const st = attStats(), d = nextWorkingDO(), tdo = todayDO(), cur = tdo ? currentPeriodIdx(myYear()) : -1, sec = mySection();
  const myCourse = courseOf(sec);
  const exams = (S.data.exams || []).filter(e => e.exam_date >= TODAY && byId(L.subjects, e.subject_id)?.course_id === myCourse?.id);
  const subs = new Set((S.data.submissions || []).filter(x => x.student_id === S.me.id).map(x => x.assignment_id));
  const pendingA = (S.data.assignments || []).filter(a => !subs.has(a.id) && a.due_date >= TODAY).sort((a, b) => a.due_date.localeCompare(b.due_date));
  const due = (S.data.fees || []).filter(f => f.status === "due").reduce((x, f) => x + Number(f.amount), 0);
  const hr = NOW.getHours(), greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  return `${pdHero(`${pdToday()} · ${tdo ? `Day Order ${ROMAN[tdo]}` : "Holiday"}`, `${greet}, ${esc(firstName(S.me.full_name))}`, sec ? `${esc(myCourse?.name || "")} · ${esc(sectionLabel(sec))}${S.sp?.semester ? " · Semester " + S.sp.semester : ""}` : "Class not assigned yet")}
  ${st.low.length ? `<div class="alert warn">${icon("alert")}<div><b>Low attendance in ${st.low.map(r => esc(r.sub?.name || "")).join(", ")}</b><p>${st.low.map(r => `${esc(r.sub?.name || "")} is at ${r.p}%. Attend the next ${r.need} classes without absence to reach ${minAtt()}%.`).join(" ")}</p></div></div>` : ""}
  <div class="pd-kpis">
    ${pdKpi("check", "Attendance", st.p == null ? "–" : st.p + "%", st.T ? `${st.A} of ${st.T} hours` : "No classes marked yet", "#attendance")}
    ${pdKpi("list", "Assignments", pendingA.length, pendingA[0] ? `Next due ${fmtShort(pendingA[0].due_date)}` : "All caught up", "#academics")}
    ${pdKpi("file", "Exams", exams.length, exams[0] ? `${esc(byId(L.subjects, exams[0].subject_id)?.name || "")} on ${fmtShort(exams[0].exam_date)}` : "None scheduled", "#academics")}
    ${pdKpi("wallet", "Fee dues", inr(due), due ? "See Fees for details" : "No dues", "#fees")}
  </div>
  ${pdSec("Quick actions")}
  ${pdActs([["attendance", "check", "Attendance"], ["timetable", "cal", "Timetable"], ["onlineexams", "pencil", "Internal exam"], ["results", "file", "Results"], ["leave", "send", "Apply leave"], ["fees", "wallet", "Fees"], ["idcard", "id", "Digital ID"], ["helpdesk", "buoy", "Help desk"]])}
  ${pdSec("Your studies")}
  <div class="grid">
    ${card(`${tdo ? "Today's" : "Next working day's"} timetable <span class="faint" style="font-weight:500">· Day Order ${ROMAN[d]}</span>`, sec ? `<div class="list">${periodsOf(myYear()).map((p, i) => { const e = ttEntry(S.data.myTT, d, i); return `<div class="period ${i === cur && d === tdo ? "now" : ""}"><div class="pno">${p[0]}<small>${p[1]}</small></div><div style="min-width:0">${subjLine(e)}</div>${i === cur && d === tdo ? badge("Now", "info") : ""}</div>`; }).join("")}</div>` : empty("Your class has not been assigned yet."), `<a href="#timetable">Full timetable</a>`)}
  </div>
  <div class="grid g2">
    ${card("Upcoming examinations", exams.length ? `<div class="list">${exams.slice(0, 5).map(e => `<div class="row" style="flex-wrap:nowrap"><div class="date-tile"><b>${parseISO(e.exam_date).getDate()}</b><span>${parseISO(e.exam_date).toLocaleDateString("en-IN", { month: "short" })}</span></div><div style="flex:1;min-width:0"><b>${esc(byId(L.subjects, e.subject_id)?.name || "")}</b><div class="muted" style="font-size:.78rem">${e.exam_type} · ${e.session === "FN" ? "Forenoon" : "Afternoon"}${e.hall ? " · " + esc(e.hall) : ""}</div></div>${badge(e.exam_type, e.exam_type === "University" ? "navy" : "info")}</div>`).join("")}</div>` : empty("No upcoming exams."), `<a href="#academics" data-act="ui-go" data-k="acadTab" data-v="exams">Exam timetable</a>`)}
    ${card("Pending assignments", pendingA.length ? `<div class="list">${pendingA.slice(0, 5).map(a => { const left = daysBetween(TODAY, a.due_date) - 1; return `<div class="row between" style="flex-wrap:nowrap"><div style="min-width:0"><b>${esc(a.title)}</b><div class="muted" style="font-size:.78rem">${esc(subjectOf(byId(L.allocations, a.class_subject_id))?.name || "")} · Due ${fmtDate(a.due_date)}</div></div>${badge(left === 0 ? "Due today" : `${left} day${left > 1 ? "s" : ""} left`, left <= 1 ? "bad" : left <= 3 ? "warn" : "info")}</div>`; }).join("")}</div>` : empty("No pending assignments.", "ok"), `<a href="#academics" data-act="ui-go" data-k="acadTab" data-v="assign">All assignments</a>`)}
  </div>`;
};

/* ---------- Profile ---------- */
VIEWS.student.profile = () => {
  const s = S.sp || {}, me = S.me, sec = mySection();
  const dl = rows => `<dl style="display:grid;grid-template-columns:minmax(110px,auto) 1fr;gap:10px 16px;margin:0">${rows.map(([k, v]) => `<dt class="muted">${k}</dt><dd style="margin:0;font-weight:600;min-width:0;overflow-wrap:anywhere">${v || '<span class="faint">–</span>'}</dd>`).join("")}</dl>`;
  return `${pageHead("My profile", "Contact details can be updated here. For other corrections, raise a request in the Help Desk.")}
  <section class="card"><div class="row" style="gap:18px">
    <div class="avatar xl">${S.ui.photoUrl ? `<img src="${esc(S.ui.photoUrl)}" alt="Profile photo">` : esc(me.full_name[0] || "?")}</div>
    <div style="flex:1;min-width:200px"><h2 style="font-size:1.4rem">${esc(me.full_name)}</h2><p class="mono" style="color:var(--sky-ink);margin-top:2px">${esc(s.register_no || "")}</p><p class="muted">${sec ? esc(courseOf(sec)?.name || "") + " · " + esc(sectionLabel(sec)) : "Class not assigned"}</p></div>
    <div class="row"><label class="btn btn-ghost" for="photo-in">${icon("upload")} Change photo</label><input type="file" id="photo-in" accept=".jpg,.jpeg,.png" hidden data-change="photo"><button class="btn btn-primary" data-act="edit-contact">${icon("pencil")} Edit contact details</button></div>
  </div></section>
  <div class="grid g3">
    ${card("Academic", dl([["Register No.", `<span class="mono">${esc(s.register_no || "")}</span>`], ["Roll No.", esc(s.roll_no || "")], ["UMIS No.", esc(s.umis_no || "")], ["Community", esc(s.community || "")], ["Programme", esc(courseOf(sec)?.name || "")], ["Department", esc(deptName(courseOf(sec)?.department_id))], ["Class", sec ? esc(sectionLabel(sec)) : ""], ["Semester", s.semester || ""], ["Batch", esc(s.batch || "")], ["Class advisor", sec?.advisor_id ? esc(staffName(sec.advisor_id)) : ""]]))}
    ${card("Personal", dl([["Date of birth", s.dob ? fmtDate(s.dob) : ""], ["Gender", esc(s.gender || "")], ["Blood group", esc(s.blood_group || "")], ["Parent / guardian", esc(s.parent_name || "")], ["Parent phone", esc(s.parent_phone || "")]]))}
    ${card("Contact", dl([["Email", esc(me.email)], ["Mobile", esc(me.phone || "")], ["Address", esc(s.address || "")]]))}
  </div>`;
};
document.addEventListener("change", async e => {
  if (e.target.dataset.change !== "photo") return;
  const f = e.target.files[0]; if (!f) return;
  if (f.size > 2 * 1048576) { toast("Photo must be under 2 MB.", "bad"); return; }
  if (!/\.(jpe?g|png)$/i.test(f.name)) { toast("Use a JPG or PNG photo.", "bad"); return; }
  try {
    toast("Uploading photo…", "info");
    const path = await uploadFile("photos", f);
    await q(sb.from("student_profiles").update({ photo_path: path }).eq("person_id", S.me.id));
    S.sp.photo_path = path; const { data } = await sb.storage.from("photos").createSignedUrl(path, 3600 * 12); S.ui.photoUrl = data?.signedUrl || null;
    rerender(); toast("Profile photo updated");
  } catch (err) { toast(errMsg(err), "bad"); }
});
ACT["edit-contact"] = () => {
  const s = S.sp || {};
  openModal({ title: "Edit contact details", body: `<form id="contact-form" data-form="contact" novalidate class="form-grid">
    ${fld({ n: "phone", l: "Mobile number", val: S.me.phone || "", attrs: 'inputmode="numeric" maxlength="10" data-pattern="^[6-9]\\d{9}$" data-msg="Enter a 10-digit Indian mobile number."', hint: "10 digits, without +91" })}
    ${fld({ n: "parent_phone", l: "Parent's mobile", val: s.parent_phone || "", attrs: 'inputmode="numeric" maxlength="10" data-pattern="^[6-9]\\d{9}$" data-msg="Enter a 10-digit Indian mobile number."' })}
    ${fld({ n: "parent_name", l: "Parent / guardian name", val: s.parent_name || "" })}
    ${fld({ n: "blood_group", l: "Blood group", val: s.blood_group || "", opts: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] })}
    ${fld({ n: "address", l: "Residential address", type: "textarea", val: s.address || "", full: true })}
  </form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="contact-form">Save changes</button>` });
};
FORM.contact = async (v, btn) => {
  const done = await busyBtn(btn);
  try {
    await q(sb.from("people").update({ phone: v.phone || null }).eq("id", S.me.id));
    if (S.sp) await q(sb.from("student_profiles").update({ parent_phone: v.parent_phone || null, parent_name: v.parent_name || null, blood_group: v.blood_group || null, address: v.address || null }).eq("person_id", S.me.id));
    S.me.phone = v.phone || null; if (S.sp) Object.assign(S.sp, { parent_phone: v.parent_phone || null, parent_name: v.parent_name || null, blood_group: v.blood_group || null, address: v.address || null });
  } finally { done(); }
  closeModal(); rerender(); toast("Contact details updated");
};

/* ---------- Attendance ---------- */
LOAD.student.attendance = () => need(["myAtt", "myAttRows"]);
VIEWS.student.attendance = () => {
  if (!S.sp?.section_id) return noProfile();
  const st = attStats(), tab = S.ui.attTab || "subject";
  let body;
  if (tab === "subject") body = table(["Subject", "Type", ">Attended", ">Conducted", "Percentage", "Status"], st.rows.map(r => `<tr><td><b>${esc(r.sub?.name || "")}</b><div class="faint mono" style="font-size:.74rem">${esc(r.sub?.code || "")}</div></td><td>${esc(r.sub?.subject_type || "")}</td><td class="r num">${r.a}</td><td class="r num">${r.t}</td><td style="min-width:150px">${r.p == null ? '<span class="faint">Not started</span>' : `<div class="row" style="flex-wrap:nowrap"><div style="flex:1">${bar(r.p, toneAtt(r.p))}</div><b class="num" style="width:48px;text-align:right">${r.p}%</b></div>`}</td><td>${r.p == null ? "" : r.p < minAtt() ? badge(`Attend next ${r.need}`, "bad") : r.miss ? badge(`Can miss ${r.miss}`, "ok") : badge("At limit", "warn")}</td></tr>`), "No subjects allocated to your class yet.");
  else if (tab === "monthly") {
    const rows = S.data.myAttRows || []; const months = {};
    rows.forEach(r => { const k = r.date.slice(0, 7); months[k] = months[k] || [0, 0]; months[k][1]++; if (r.status !== "absent") months[k][0]++; });
    const keys = Object.keys(months).sort().slice(-6);
    const m = S.ui.attMonth && months[S.ui.attMonth] ? S.ui.attMonth : keys[keys.length - 1];
    body = keys.length ? `<div class="grid g2"><div class="stack"><div class="row between"><h3>${m ? parseISO(m + "-01").toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : ""}</h3>${chips("attMonth", keys.map(k => [k, parseISO(k + "-01").toLocaleDateString("en-IN", { month: "short" })]), m)}</div>${monthCal(m, rows)}
      <div class="legend"><span><i style="background:var(--ok-soft)"></i>All present</span><span><i style="background:var(--warn-soft)"></i>Partly present</span><span><i style="background:var(--bad-soft)"></i>Absent</span><span><i style="border:1px dashed var(--line-2)"></i>No class / holiday</span></div></div>
      <div><h3 style="margin-bottom:10px">Month-wise attendance</h3>${barChart(keys.map(k => { const p = pct(...months[k]); return [parseISO(k + "-01").toLocaleDateString("en-IN", { month: "short" }), p, p < minAtt() ? "bar-w" : "bar-r"]; }), { threshold: minAtt() })}</div></div>` : empty("No attendance recorded yet.");
  } else {
    const byDate = {}; (S.data.myAttRows || []).forEach(r => { (byDate[r.date] = byDate[r.date] || {})[r.period] = r; });
    const dates = Object.keys(byDate).sort().reverse().slice(0, 20);
    body = dates.length ? `<div class="list">${dates.map(ds => { const dt = parseISO(ds), recs = byDate[ds]; return `<div class="row between"><div style="min-width:140px"><b>${dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</b><div class="muted" style="font-size:.76rem">Day Order ${ROMAN[dayOrderFor(dt)] || "–"}</div></div><div class="pdots">${PERIODS.map((p, i) => { const r = recs[i + 1]; const c = !r ? "n" : r.status === "absent" ? "a" : "p"; return `<i class="${c}" title="Period ${p[0]}: ${r ? esc(subjectOf(byId(L.allocations, r.class_subject_id))?.name || "") + " – " + stLabel(r.status) : "Not marked"}">${p[0]}</i>`; }).join("")}</div></div>`; }).join("")}</div><div class="legend" style="margin-top:12px"><span><i style="background:var(--ok-soft)"></i>Present</span><span><i style="background:var(--bad-soft)"></i>Absent</span><span><i style="background:var(--surface)"></i>Not marked</span></div>` : empty("No attendance recorded yet.");
  }
  return `${pageHead("Attendance", `Minimum required: ${minAtt()}%`)}
  <div class="grid g-main">
    <section class="card"><div class="row" style="gap:22px">${ring(st.p ?? 0, 140)}<div class="stack" style="flex:1;min-width:200px">
      <div class="grid g3" style="gap:10px"><div><div class="eyebrow">Present</div><b class="num" style="font-size:1.3rem;font-family:var(--f-display)">${st.A} hrs</b></div><div><div class="eyebrow">Conducted</div><b class="num" style="font-size:1.3rem;font-family:var(--f-display)">${st.T} hrs</b></div><div><div class="eyebrow">Absent</div><b class="num" style="font-size:1.3rem;font-family:var(--f-display)">${st.T - st.A} hrs</b></div></div>
      <p class="muted">${st.p == null ? "No classes have been marked yet." : st.p >= minAtt() ? `You are ${(st.p - minAtt()).toFixed(1)} points above the ${minAtt()}% requirement.` : `You need ${needFor(st.A, st.T)} more hours to reach ${minAtt()}%.`}</p></div></div></section>
    ${st.low.length ? `<div class="alert bad" style="align-self:start">${icon("alert", "lg")}<div><b>Low attendance warning</b><p>${st.low.map(r => `${esc(r.sub?.name || "")}: ${r.p}% (${r.a}/${r.t}). Attend the next ${r.need} classes to reach ${minAtt()}%.`).join("<br>")}</p></div></div>` : st.p != null ? `<div class="alert ok" style="align-self:start">${icon("ok")}<div><b>All subjects at or above ${minAtt()}%</b></div></div>` : "<div></div>"}
  </div>
  <section class="card stack">${tabs("attTab", [["subject", "Subject-wise"], ["monthly", "Monthly report"], ["history", "Attendance history"]], tab)}${body}</section>`;
};
function monthCal(m, rows) {
  if (!m) return "";
  const [y, mo] = m.split("-").map(Number), first = new Date(y, mo - 1, 1), days = new Date(y, mo, 0).getDate();
  const day = {}; rows.filter(r => r.date.startsWith(m)).forEach(r => { day[r.date] = day[r.date] || [0, 0]; day[r.date][1]++; if (r.status !== "absent") day[r.date][0]++; });
  let cells = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => `<div class="h">${d}</div>`).join("");
  for (let i = 0; i < first.getDay(); i++) cells += "<div></div>";
  for (let d = 1; d <= days; d++) { const ds = `${m}-${pad(d)}`, v = day[ds]; const c = !v ? "h2" : v[0] === v[1] ? "p" : v[0] === 0 ? "a" : "half"; cells += `<div class="d ${c}${ds === TODAY ? " t" : ""}" title="${fmtDate(ds)}${v ? `: ${v[0]}/${v[1]} hours` : ""}">${d}</div>`; }
  return `<div class="cal">${cells}</div>`;
}

/* ---------- Timetable ---------- */
function ttGrid(rows, cellFn, year) {
  const same = yearsList().every(y => JSON.stringify(timesFor(y)) === JSON.stringify(timesFor(1)));
  const P = year ? periodsOf(year) : PERIODS, showT = year || same;
  return `<div class="tbl-wrap"><table class="tt-grid"><thead><tr><th>Day Order</th>${P.map(p => `<th>Period ${p[0]}${showT ? `<div style="font-weight:500;text-transform:none;letter-spacing:0">${p[1]}–${p[2]}</div>` : ""}</th>`).join("")}</tr></thead><tbody>
  ${[1, 2, 3, 4, 5, 6].map(n => `<tr class="${n === todayDO() ? "today" : ""}"><td><b>${ROMAN[n]}</b>${n === todayDO() ? `<div>${badge("Today", "info")}</div>` : ""}</td>${P.map((_, p) => `<td>${cellFn(n, p)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
LOAD.student.timetable = () => need(["myTT"]);
VIEWS.student.timetable = () => {
  if (!S.sp?.section_id) return noProfile();
  const d = Number(S.ui.ttDay || nextWorkingDO()), tdo = todayDO(), cur = d === tdo ? currentPeriodIdx(myYear()) : -1, rows = S.data.myTT;
  return `${pageHead("Timetable", `${esc(sectionLabel(mySection()))} · Today is ${tdo ? `Day Order ${ROMAN[tdo]}` : "a holiday"}`)}
  <section class="card stack">${chips("ttDay", [1, 2, 3, 4, 5, 6].map(n => [String(n), `Day Order ${ROMAN[n]}${n === tdo ? " · Today" : ""}`]), String(d))}
    ${rows.length ? `<div class="list">${periodsOf(myYear()).map((p, i) => `<div class="period ${i === cur ? "now" : ""}"><div class="pno">${p[0]}<small>${p[1]}–${p[2]}</small></div><div style="min-width:0">${subjLine(ttEntry(rows, d, i))}</div>${i === cur ? badge("Now", "info") : ""}</div>`).join("")}</div>` : empty("The timetable for your class has not been published yet.")}
  </section>
  ${rows.length ? card("Full week (all Day Orders)", ttGrid(rows, (n, p) => { const e = ttEntry(rows, n, p); return e ? `<div class="tt-cell ${e.sub?.subject_type === "Practical" ? "lab" : ""}"><b>${esc(e.sub?.name || "")}</b><span>${esc(e.fac)}</span><span>${esc(e.room)}</span></div>` : `<div class="tt-cell free">–</div>`; }, myYear())) : ""}`;
};

/* ---------- Notices (all roles) ---------- */
function viewNotices() {
  const cat = S.ui.nCat || "all", qq = (S.ui.nQ || "").toLowerCase(), read = readSet();
  const all = (S.data.notices || []).filter(n => noteForMe(n) && !(S.me.role === "student" && n.audience === "Staff"));
  const list = all.filter(n => (cat === "all" || n.category === cat) && (!qq || (n.title + n.body + n.issued_by).toLowerCase().includes(qq)));
  const unread = all.filter(n => !read.has(n.id)).length;
  return `${pageHead("Notices", `${all.length} notices · ${unread} unread`, unread ? `<button class="btn btn-ghost btn-sm" data-act="read-all">${icon("ok", "sm")} Mark all as read</button>` : "")}
  <section class="card stack"><div class="row between">${chips("nCat", [["all", "All"], ["important", "Important"], ["general", "General"], ["department", "Department"], ["exam", "Examinations"], ["event", "Events"]], cat)}
    <div class="field" style="flex:1;max-width:280px;min-width:180px"><input class="input" id="n-search" placeholder="Search notices" value="${esc(S.ui.nQ || "")}" aria-label="Search notices"></div></div>
    ${list.length ? `<div class="list">${list.map(n => noticeItem(n, read.has(n.id))).join("")}</div>` : empty(all.length ? "No notices match your filter." : "No notices have been published yet.", "bell")}</section>`;
}
["student", "faculty", "hod"].forEach(r => { VIEWS[r].notices = viewNotices; LOAD[r].notices = () => need(["notices"]); });
ACT["read-all"] = () => { markRead((S.data.notices || []).map(n => n.id)); rerender(); toast("All notices marked as read"); };

/* ---------- Leave ---------- */
const leaveSteps = l => { const s = l.status; const fin = s === "approved" ? "done" : s === "rejected" ? "fail" : ""; return s === "withdrawn" ? "" : `<div class="steps"><span class="s done"><i>✓</i>Applied</span><span class="ln done"></span><span class="s ${s === "pending" ? "" : "done"}"><i>${s === "pending" ? "2" : "✓"}</i>Under review</span><span class="ln ${fin === "done" ? "done" : ""}"></span><span class="s ${fin}"><i>${fin === "done" ? "✓" : fin === "fail" ? "✕" : "3"}</i>${s === "rejected" ? "Rejected" : "Approved"}</span></div>`; };
LOAD.student.leave = () => need(["leaves"]);
VIEWS.student.leave = () => {
  const mine = (S.data.leaves || []).filter(l => l.student_id === S.me.id);
  const used = mine.filter(l => l.status === "approved").reduce((s, l) => s + daysBetween(l.from_date, l.to_date), 0);
  const adv = mySection()?.advisor_id;
  return `${pageHead("Leave application", "Apply for leave and track approval by your class advisor.")}
  <div class="grid g3">${stat("Approved leave", `${used} day${used === 1 ? "" : "s"}`, "", "ok", "ok")}${stat("Pending requests", mine.filter(l => l.status === "pending").length, "", "clock", "warn")}${stat("Class advisor", adv ? esc(staffName(adv)) : "Not assigned", adv ? "Reviews your requests" : "Your HOD will review", "user", "")}</div>
  <div class="grid g2">
    ${card("Apply for leave", `<form id="leave-form" data-form="leave" novalidate class="form-grid">
      ${fld({ n: "leave_type", l: "Leave type", req: true, opts: ["Medical", "Personal", "Family function", "On Duty"] })}
      <div class="field"><label>Duration</label><div class="input" style="background:var(--surface)" id="leave-days">Select dates</div></div>
      ${fld({ n: "from_date", l: "From date", type: "date", req: true, attrs: `data-min-date="${addDays(TODAY, -7)}" data-min-msg="Leave can be applied up to 7 days after the absence."` })}
      ${fld({ n: "to_date", l: "To date", type: "date", req: true, attrs: 'data-after="from_date"' })}
      ${fld({ n: "reason", l: "Reason", type: "textarea", req: true, ph: "Explain the reason for leave", attrs: 'minlength="15" maxlength="500"', full: true })}
      <div class="field full" data-f="doc"><label for="f-doc">Supporting document</label><input class="input" type="file" id="f-doc" name="doc" accept=".pdf,.jpg,.jpeg,.png" data-maxmb="5"><span class="hint">PDF, JPG or PNG up to 5 MB. Required for medical leave.</span><span class="msg"></span></div>
      <div class="full row" style="justify-content:flex-end"><button type="reset" class="btn btn-ghost">Clear</button><button class="btn btn-primary" type="submit" data-busy="Submitting…">${icon("send", "sm")} Submit request</button></div>
    </form>`)}
    ${card("My requests", mine.length ? `<div class="list">${mine.map(l => `<div><div class="row between"><div><b>${esc(l.leave_type)}</b> <span class="muted">· ${fmtShort(l.from_date)}${l.to_date !== l.from_date ? ` – ${fmtShort(l.to_date)}` : ""} (${daysBetween(l.from_date, l.to_date)} day${daysBetween(l.from_date, l.to_date) > 1 ? "s" : ""})</span></div>${sbadge(stLabel(l.status))}</div>
      <p class="muted" style="font-size:.82rem;margin-top:4px">${esc(l.reason)}</p>${l.document_path ? `<button class="link row" style="gap:6px;margin-top:4px" data-act="open-stored" data-bucket="leave-documents" data-path="${esc(l.document_path)}">${icon("clip", "sm")} View document</button>` : ""}
      ${leaveSteps(l)}${l.reviewer_remark ? `<p style="font-size:.8rem;margin-top:8px"><b>Remark${l.reviewed_by ? " from " + esc(staffName(l.reviewed_by)) : ""}:</b> ${esc(l.reviewer_remark)}</p>` : ""}
      ${l.status === "pending" ? `<button class="btn btn-ghost btn-sm" style="margin-top:8px" data-act="cancel-leave" data-id="${l.id}">Withdraw request</button>` : ""}</div>`).join("")}</div>` : empty("You have not applied for leave yet."))}
  </div>`;
};
document.addEventListener("change", e => {
  const f = e.target.form; if (f?.id !== "leave-form" || !["from_date", "to_date"].includes(e.target.name)) return;
  if (e.target.name === "from_date" && f.elements.from_date.value && !f.elements.to_date.value) f.elements.to_date.value = f.elements.from_date.value;
  const a = f.elements.from_date.value, b = f.elements.to_date.value;
  $("#leave-days").textContent = a && b && b >= a ? `${daysBetween(a, b)} day(s)` : "Select dates";
});
FORM.leave = async (v, btn, form) => {
  if (v.leave_type === "Medical" && !v.doc) { const fd = $('[data-f="doc"]', form); fd.classList.add("err"); $(".msg", fd).textContent = "Attach a medical certificate for medical leave."; toast("Please fix the highlighted fields.", "bad"); return; }
  if (daysBetween(v.from_date, v.to_date) > 30) throw new Error("Leave longer than 30 days must be requested through the college office.");
  const clash = (S.data.leaves || []).find(l => l.student_id === S.me.id && ["pending", "approved"].includes(l.status) && !(v.to_date < l.from_date || v.from_date > l.to_date));
  if (clash) throw new Error(`You already have a ${clash.status} request covering ${fmtShort(clash.from_date)}.`);
  const done = await busyBtn(btn);
  try {
    const document_path = v.doc ? await uploadFile("leave-documents", v.doc) : null;
    await q(sb.from("leave_requests").insert({ student_id: S.me.id, leave_type: v.leave_type, from_date: v.from_date, to_date: v.to_date, reason: v.reason, document_path }));
  } finally { done(); }
  toast("Leave request submitted"); refresh();
};
ACT["cancel-leave"] = t => confirmBox("Withdraw this leave request?", "Your class advisor will no longer review it.", "Withdraw", async () => { await q(sb.from("leave_requests").update({ status: "withdrawn" }).eq("id", t.dataset.id)); toast("Request withdrawn", "info"); refresh(); });

/* ---------- Academics ---------- */
LOAD.student.academics = () => need(["marks", "assignments", "submissions", "exams", "materials", "myAtt"]);
VIEWS.student.academics = () => {
  if (!S.sp?.section_id) return noProfile();
  const tab = S.ui.acadTab || "marks", st = attStats();
  let body;
  if (tab === "marks") {
    const rows = st.rows.map(r => ({ ...r, m: (S.data.marks || []).find(m => m.class_subject_id === r.cs.id && m.student_id === S.me.id) }));
    body = `<p class="muted">Continuous Internal Assessment. Internal marks are out of 25: CIA-I, CIA-II and Model Exam together (10) + seminar (5) + assignment (5) + attendance (5).</p>
    ${table(["Subject", `>CIA-I /${MAXES().cia}`, `>CIA-II /${MAXES().cia}`, `>Model /${MAXES().model}`, ">Exams /10", ">Seminar /5", ">Assignment /5", ">Attendance /5", ">Internal /25"], rows.map(r => `<tr><td><b>${esc(r.sub?.name || "")}</b><div class="faint mono" style="font-size:.74rem">${esc(r.sub?.code || "")}</div></td><td class="r num">${r.m?.test1 ?? "–"}</td><td class="r num">${r.m?.test2 ?? "–"}</td><td class="r num">${r.m?.model ?? "–"}</td><td class="r num">${r.m ? exams10(r.m) : "–"}</td><td class="r num">${r.m?.seminar ?? "–"}</td><td class="r num">${r.m?.assignment ?? "–"}</td><td class="r num">${attMarks(r.p)}</td><td class="r"><b class="num">${r.m ? internal25(r.m, r.p) : "–"}</b></td></tr>`), "No subjects allocated yet.")}`;
  } else if (tab === "assign") {
    const subs = S.data.submissions || [];
    const list = S.data.assignments || [];
    body = list.length ? `<div class="list">${list.map(a => { const sub = subs.find(s => s.assignment_id === a.id && s.student_id === S.me.id); const late = !sub && a.due_date < TODAY; return `<div><div class="row between"><div style="min-width:0"><b>${esc(a.title)}</b><div class="muted" style="font-size:.78rem">${esc(subjectOf(byId(L.allocations, a.class_subject_id))?.name || "")} · Due ${fmtDate(a.due_date)} · ${a.max_marks} marks</div></div><div class="row">${sub ? badge(sub.marks != null ? "Graded" : "Submitted", sub.marks != null ? "ok" : "info") : late ? badge("Missed", "bad") : badge("Pending", "warn")}${sub?.marks != null ? badge(`${sub.marks}/${a.max_marks}`, "navy") : ""}</div></div>
      <p style="font-size:.84rem;margin-top:6px;white-space:pre-wrap">${esc(a.description)}</p>
      ${sub ? `<button class="link row" style="gap:6px;margin-top:4px" data-act="open-stored" data-bucket="submissions" data-path="${esc(sub.file_path)}">${icon("clip", "sm")} Your submission</button>` : !late ? `<button class="btn btn-primary btn-sm" style="margin-top:8px" data-act="submit-assign" data-id="${a.id}">${icon("upload", "sm")} Submit work</button>` : ""}</div>`; }).join("")}</div>` : empty("No assignments yet.");
  } else if (tab === "exams") {
    const myCourse = courseOf(mySection())?.id;
    const ex = (S.data.exams || []).filter(e => byId(L.subjects, e.subject_id)?.course_id === myCourse);
    body = table(["Date", "Day", "Exam", "Subject", "Session", "Hall"], ex.map(e => { const s = byId(L.subjects, e.subject_id); return `<tr style="${e.exam_date < TODAY ? "opacity:.55" : ""}"><td class="num"><b>${fmtDate(e.exam_date)}</b></td><td>${parseISO(e.exam_date).toLocaleDateString("en-IN", { weekday: "short" })}</td><td>${badge(e.exam_type, e.exam_type === "University" ? "navy" : "info")}</td><td>${esc(s?.name || "")}<div class="faint mono" style="font-size:.74rem">${esc(s?.code || "")} · Sem ${s?.semester || ""}</div></td><td>${e.session === "FN" ? "Forenoon" : "Afternoon"}</td><td>${esc(e.hall || "")}</td></tr>`; }), "No examinations scheduled yet.");
  } else {
    const isPapers = tab === "papers";
    const list = (S.data.materials || []).filter(m => (m.material_type === "Question paper") === isPapers);
    body = list.length ? `<div class="list">${list.map(m => `<div class="row" style="flex-wrap:nowrap"><div class="stat"><div class="ic">${icon("file")}</div></div><div style="flex:1;min-width:0"><b>${esc(m.title)}</b><div class="muted" style="font-size:.78rem">${esc(subjectOf(byId(L.allocations, m.class_subject_id))?.name || "")} · ${esc(staffName(m.uploaded_by))} · ${fmtShort(istDay(m.created_at))} · ${esc(m.material_type)}</div></div><button class="btn btn-ghost btn-sm" data-act="open-stored" data-bucket="study-materials" data-path="${esc(m.file_path)}">${icon("eye", "sm")} Open</button></div>`).join("")}</div>` : empty(isPapers ? "No question papers uploaded yet." : "No study materials uploaded yet.");
  }
  return `${pageHead("Academics", "Internal marks, assignments, exam timetable, and study materials.")}
  <section class="card stack">${tabs("acadTab", [["marks", "Internal marks"], ["assign", "Assignments"], ["exams", "Exam timetable"], ["materials", "Study materials"]], tab)}${body}</section>`;
};
ACT["submit-assign"] = t => {
  const a = (S.data.assignments || []).find(x => x.id === t.dataset.id);
  openModal({ title: "Submit: " + esc(a.title), body: `<form id="asub-form" data-form="asub" novalidate class="stack"><input type="hidden" name="id" value="${a.id}"><p class="muted">Due ${fmtDate(a.due_date)}</p>
    <div class="field" data-f="file"><label for="f-file">Your work <span class="req">*</span></label><input class="input" type="file" id="f-file" name="file" required accept=".pdf,.zip,.docx,.jpg,.png" data-maxmb="20"><span class="hint">PDF, DOCX, ZIP, JPG or PNG up to 20 MB.</span><span class="msg"></span></div>
    ${fld({ n: "note", l: "Note to faculty (optional)", type: "textarea", attrs: 'maxlength="300"' })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="asub-form" data-busy="Uploading…">Submit</button>` });
};
FORM.asub = async (v, btn) => { const done = await busyBtn(btn); try { const path = await uploadFile("submissions", v.file); await q(sb.from("assignment_submissions").insert({ assignment_id: v.id, student_id: S.me.id, file_path: path, note: v.note || null })); } finally { done(); } closeModal(); toast("Assignment submitted"); refresh(); };

/* ---------- Help desk ---------- */
const REQ_FLOW = { certificate: ["submitted", "in_progress", "ready"], complaint: ["submitted", "in_progress", "resolved"], query: ["submitted", "in_progress", "resolved"] };
LOAD.student.helpdesk = () => need(["requests"]);
VIEWS.student.helpdesk = () => {
  const list = S.data.requests || [];
  return `${pageHead("Student help desk", "Raise a complaint, request a certificate or contact the college office. Track every request here.")}
  <div class="grid g3">
    <button class="card stat" style="text-align:left" data-act="new-req" data-type="complaint"><div class="ic bad">${icon("alert")}</div><div><b style="font-size:1rem">Submit a complaint</b><small>Facilities, transport, Wi-Fi, canteen, ragging</small></div></button>
    <button class="card stat" style="text-align:left" data-act="new-req" data-type="certificate"><div class="ic ok">${icon("file")}</div><div><b style="font-size:1rem">Request a certificate</b><small>Bonafide, conduct, course completion</small></div></button>
    <button class="card stat" style="text-align:left" data-act="new-req" data-type="query"><div class="ic">${icon("mail")}</div><div><b style="font-size:1rem">Contact the office</b><small>Send a query to any section</small></div></button>
  </div>
  ${card("My requests", list.length ? `<div class="list">${list.map(r => { const flow = REQ_FLOW[r.request_type], idx = r.status === "rejected" ? 1 : flow.indexOf(r.status);
    return `<div><div class="row between"><div style="min-width:0"><span class="eyebrow">${esc(r.request_type)} · <span class="mono">${esc(r.ref_no)}</span></span><h4 style="margin-top:2px">${esc(r.subject)}</h4><div class="muted" style="font-size:.78rem">${r.assigned_to ? "To " + esc(r.assigned_to) + " · " : ""}${fmtDate(istDay(r.created_at))}</div></div>${sbadge(stLabel(r.status))}</div>
    ${r.status === "rejected" ? "" : `<div class="steps">${flow.map((f, i) => `${i ? `<span class="ln ${i <= idx ? "done" : ""}"></span>` : ""}<span class="s ${i <= idx ? "done" : ""}"><i>${i <= idx ? "✓" : i + 1}</i>${f === "ready" ? "Ready to collect" : stLabel(f)}</span>`).join("")}</div>`}
    ${r.response ? `<p style="font-size:.82rem;margin-top:8px"><b>Office reply:</b> ${esc(r.response)}</p>` : ""}</div>`; }).join("")}</div>` : empty("No requests yet."))}`;
};
ACT["new-req"] = t => {
  const type = t.dataset.type;
  const sub = type === "certificate" ? fld({ n: "subject", l: "Certificate", req: true, opts: ["Bonafide certificate", "Conduct certificate", "Course completion certificate", "Fee structure (for education loan)", "Duplicate ID card"] })
    : type === "complaint" ? fld({ n: "assigned_to", l: "Category", req: true, opts: ["Classroom / facilities", "Wi-Fi / IT", "Transport", "Canteen", "Library", "Ragging / harassment", "Other"] }) + fld({ n: "subject", l: "Subject", req: true, attrs: 'minlength="5" maxlength="120"' })
    : fld({ n: "assigned_to", l: "Send to", req: true, opts: ["My department", "Examination Cell", "Accounts Section", "Principal's Office", "Library"] }) + fld({ n: "subject", l: "Subject", req: true, attrs: 'minlength="5" maxlength="120"' });
  openModal({ title: { certificate: "Request a certificate", complaint: "Submit a complaint", query: "Contact the office" }[type],
    body: `<form id="req-form" data-form="req" novalidate class="form-grid"><input type="hidden" name="type" value="${type}">${sub}${fld({ n: "details", l: type === "certificate" ? "Purpose" : "Details", type: "textarea", req: true, attrs: 'minlength="10" maxlength="1000"', full: true })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="req-form" data-busy="Submitting…">Submit</button>` });
};
FORM.req = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("student_requests").insert({ student_id: S.me.id, request_type: v.type, subject: v.subject, details: v.details, assigned_to: v.type === "certificate" ? "Principal's Office" : v.assigned_to })); } finally { done(); } closeModal(); toast("Request submitted"); refresh(); };

/* ---------- Events ---------- */
const EV_TONE = { Cultural: "info", Sports: "ok", NSS: "warn", Technical: "navy", Academic: "plain" };
LOAD.student.events = () => need(["events", "regs", "seats"]);
VIEWS.student.events = () => {
  const cat = S.ui.evCat || "all", mine = new Set((S.data.regs || []).filter(r => r.student_id === S.me.id).map(r => r.event_id));
  const list = [...(S.data.events || []).filter(e => e.event_date >= TODAY).sort((a, b) => a.event_date.localeCompare(b.event_date)), ...(S.data.events || []).filter(e => e.event_date < TODAY).sort((a, b) => b.event_date.localeCompare(a.event_date))].filter(e => cat === "all" || (cat === "mine" ? mine.has(e.id) : e.category === cat));
  return `${pageHead("College events", "Cultural, NSS, sports and technical events. Register before the deadline.")}
  ${chips("evCat", [["all", "All events"], ["Cultural", "Cultural"], ["NSS", "NSS"], ["Sports", "Sports"], ["Technical", "Technical"], ["Academic", "Academic"], ["mine", "My registrations"]], cat)}
  ${list.length ? `<div class="grid g2">${list.map(e => { const taken = S.data.seats?.[e.id] || 0, left = e.capacity - taken, closed = e.registration_deadline < TODAY, me = mine.has(e.id);
    return `<section class="card stack"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="date-tile"><b>${parseISO(e.event_date).getDate()}</b><span>${parseISO(e.event_date).toLocaleDateString("en-IN", { month: "short" })}</span></div><div style="flex:1;min-width:0"><div class="row" style="gap:6px">${badge(e.category, EV_TONE[e.category])}${e.event_date < TODAY ? badge("Completed", "plain") : ""}${me ? badge("Registered", "ok") : ""}</div><h3 style="margin-top:6px">${esc(e.title)}</h3><div class="row muted" style="font-size:.8rem;gap:6px;margin-top:2px">${e.venue ? icon("pin", "sm") + esc(e.venue) + " · " : ""}${fmtDate(e.event_date)}</div></div></div>
    ${e.description ? `<p style="font-size:.86rem;white-space:pre-wrap">${esc(e.description)}</p>` : ""}${typeof mediaOf === "function" && mediaOf(e).length ? mediaGallery(mediaOf(e)) : ""}
    <div><div class="row between" style="font-size:.78rem"><span class="muted">${taken} registered</span><span class="muted">${e.capacity >= 100000 ? "Open to all" : Math.max(0, left) + " seats left"} · closes ${fmtShort(e.registration_deadline)}</span></div>${e.capacity >= 100000 ? "" : bar(pct(taken, e.capacity), "")}</div>
    ${me ? (closed ? "" : `<button class="btn btn-ghost" data-act="ev-cancel" data-id="${e.id}">Cancel registration</button>`) : `<button class="btn btn-primary" data-act="ev-reg" data-id="${e.id}" ${left <= 0 || closed ? "disabled" : ""}>${left <= 0 ? "Full" : closed ? "Registration closed" : "Register"}</button>`}</section>`; }).join("")}</div>` : `<section class="card">${empty("No events to show.", "star")}</section>`}`;
};
ACT["ev-reg"] = t => {
  const e = S.data.events.find(x => x.id === t.dataset.id);
  openModal({ title: "Register for " + esc(e.title), body: `<form id="ev-form" data-form="evreg" novalidate class="stack"><input type="hidden" name="id" value="${e.id}">
    ${fld({ n: "details", l: e.category === "Sports" || e.category === "Technical" ? "Team name / role" : "Competition or role (optional)", attrs: 'maxlength="200"' })}
    <div class="field" data-f="agree"><label class="row" style="gap:8px;font-size:.84rem;font-weight:500"><input type="checkbox" name="agree" required id="f-agree"> I will follow the college code of conduct during the event.</label><span class="msg"></span></div></form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="ev-form" data-busy="Registering…">Confirm registration</button>` });
};
FORM.evreg = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("event_registrations").insert({ event_id: v.id, student_id: S.me.id, details: v.details || null })); } finally { done(); } closeModal(); toast("Registered"); refresh(); };
ACT["ev-cancel"] = t => confirmBox("Cancel registration?", "You will lose your seat for this event.", "Cancel registration", async () => { await q(sb.from("event_registrations").delete().eq("event_id", t.dataset.id).eq("student_id", S.me.id)); toast("Registration cancelled", "info"); refresh(); });

/* ---------- Fees (student): pay by UPI QR, upload proof, get receipt ---------- */
const feeStu = f => one(f.student), feeSp = f => one(feeStu(f)?.student_profiles);
const feeRoll = f => (feeSp(f)?.roll_no || feeSp(f)?.register_no || (S.me?.role === "student" ? (S.sp?.roll_no || S.sp?.register_no) : "") || "").toUpperCase();
const UPI_VPA = () => S.settings?.upi_vpa || CFG.upiVpa || "tagorecollegeofartsa.62539388@hdfcbank";
/* The college UPI ID is also fixed in config.js. If the database value is ever changed to something else, payments stop. */
const upiLocked = () => !!(CFG.upiVpa && S.settings?.upi_vpa && S.settings.upi_vpa.trim().toLowerCase() !== String(CFG.upiVpa).trim().toLowerCase());
const UPI_NAME = () => S.settings?.upi_name || "TAGORE EDUCATIONAL TRUST";
function upiLink(amount, note, ref) {
  const e = encodeURIComponent;
  return `upi://pay?pa=${UPI_VPA().trim()}&pn=${e(UPI_NAME())}&am=${Number(amount).toFixed(2)}&cu=INR&mc=8220&tn=${e(note.slice(0, 50))}&tr=${e(ref)}`;
}
/* Indian number words: 7500 -> "Seven Thousand Five Hundred" */
function inWords(n) {
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"], b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = x => x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : ""), three = x => (x >= 100 ? a[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " : "") : "") + (x % 100 ? two(x % 100) : "");
  let r = Math.floor(Number(n) || 0), p = Math.round(((Number(n) || 0) - r) * 100), out = [];
  if (!r) out.push("Zero");
  [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"]].forEach(([d, w]) => { if (r >= d) { out.push(two(Math.floor(r / d)) + " " + w); r %= d; } });
  if (r) out.push(three(r));
  return out.join(" ") + (p ? ` and ${two(p)} Paise` : "");
}
const feeSelectable = f => f.status === "due" && !["pending", "mismatch"].includes(f.verify_status);

LOAD.student.fees = () => need(["fees"]);
VIEWS.student.fees = () => {
  const fees = S.data.fees || [];
  const total = fees.filter(f => f.status !== "waived").reduce((s, f) => s + Number(f.amount), 0), paid = fees.filter(f => f.status === "paid").reduce((s, f) => s + Number(f.amount), 0);
  const payable = fees.filter(feeSelectable), payAmt = payable.reduce((s, f) => s + Number(f.amount), 0), waiting = fees.filter(f => f.verify_status === "pending" && f.status === "due");
  const rej = fees.filter(f => f.verify_status === "rejected" && f.status === "due"), mis = fees.filter(f => f.verify_status === "mismatch");
  const stCell = f => f.verify_status === "mismatch" ? badge("Amount mismatch", "bad") : f.status === "paid" && f.verify_status === "pending" ? badge("Paid · verifying", "info") : f.status === "due" && f.verify_status === "pending" ? badge("Waiting for check", "info") : sbadge(f.status === "due" && f.due_date < TODAY ? "Overdue" : stLabel(f.status));
  return `${pageHead("Fees", `Academic year ${esc(S.settings.academic_year.replace("-", "–"))} · Roll No. ${esc((S.sp?.roll_no || S.sp?.register_no || "").toUpperCase())}`)}
  <div class="grid g3">${stat("Total fees", inr(total), "", "wallet", "navy")}${stat("Paid", inr(paid), `${new Set(fees.filter(f => f.status === "paid").map(f => f.receipt_no)).size} receipts`, "ok", "ok")}${stat("Pending dues", inr(total - paid), payable[0] ? `Earliest due ${fmtDate(payable.map(f => f.due_date).sort()[0])}` : "Nothing pending", "alert", total - paid ? "bad" : "ok")}</div>
  ${mis.length ? `<div class="alert bad">${icon("alert")}<div><b>Payment amount does not match</b><p>${mis.map(f => `${esc(f.fee_head)}: ${esc(f.review_note || "")}`).join("<br>")}. Please meet the accounts office with your payment screenshot.</p></div></div>` : ""}
  ${payable.length && upiLocked() ? `<div class="alert bad">${icon("alert")}<div><b>Online payment is paused</b><p>Please pay at the college accounts office. Do not pay to any UPI ID sent by message.</p></div></div>` : ""}
  ${payable.length && !upiLocked() ? `<section class="card pay-cta"><div><b style="font-size:1.05rem">Pay ${inr(payAmt)} by UPI</b><div class="muted" style="font-size:.84rem">Scan the QR with GPay, PhonePe, Paytm or any UPI app. The amount fills in by itself.</div></div><button class="btn btn-primary" data-act="fee-paynow">${icon("wallet", "sm")} Pay now</button></section>` : ""}
  ${rej.length ? `<div class="alert bad">${icon("alert")}<div><b>Payment not accepted</b><p>${rej.map(f => `${esc(f.fee_head)}: ${esc(f.review_note || "could not be verified")}`).join("<br>")}. Please pay again or meet the accounts office.</p></div></div>` : ""}
  ${waiting.length ? `<div class="alert info">${icon("info")}<div><p>The accounts office is checking your payment for ${waiting.map(f => esc(f.fee_head)).join(", ")}. Your receipt appears here once it is checked.</p></div></div>` : ""}
  ${card("Fee details", table(["Particulars", ">Amount", "Due date", "Status", "Receipt", ""], fees.map(f => `<tr><td><b>${esc(f.fee_head)}</b></td><td class="r num">${inr(f.amount)}</td><td class="num">${fmtDate(f.due_date)}</td><td>${stCell(f)}</td><td class="mono" style="font-size:.78rem">${esc(f.receipt_no || "–")}</td><td class="r">${f.status === "paid" ? `<button class="btn btn-ghost btn-sm" data-act="receipt" data-id="${f.id}">${icon("receipt", "sm")} Receipt</button>` : feeSelectable(f) ? `<button class="btn btn-primary btn-sm" data-act="fee-paynow" data-id="${f.id}" ${upiLocked() ? "disabled" : ""}>Pay</button>` : ""}</td></tr>`), "No fee records yet."))}`;
};

/* Pay modal: choose fees -> QR with the amount -> UTR, UPI ID, screenshot -> receipt */
ACT["fee-paynow"] = t => {
  if (upiLocked()) { toast("Online payment is paused. Please pay at the accounts office.", "bad"); return; }
  const list = (S.data.fees || []).filter(feeSelectable); if (!list.length) return;
  const pre = t.dataset.id ? new Set([t.dataset.id]) : new Set(list.map(f => f.id));
  openModal({ title: "Pay fees by UPI", wide: true, body: `<form id="upi-form" data-form="upipay" novalidate class="stack">
    <div class="stack" style="gap:6px">${list.map(f => `<label class="pay-row"><input type="checkbox" name="fee_${f.id}" value="${f.id}" data-amt="${f.amount}" ${pre.has(f.id) ? "checked" : ""} data-paysel="1"><span><b>${esc(f.fee_head)}</b><small class="muted">Due ${fmtDate(f.due_date)}</small></span><b class="num">${inr(f.amount)}</b></label>`).join("")}</div>
    <div class="pay-qr"><div id="upi-qr" class="qr-box"></div><div class="stack" style="gap:6px;min-width:0">
      <div class="muted" style="font-size:.8rem">Amount to pay</div><div id="upi-amt" class="pay-amt">₹0</div>
      <div class="muted" style="font-size:.8rem">Pay to</div><div><b>${esc(UPI_NAME())}</b><div class="mono" style="font-size:.78rem;word-break:break-all">${esc(UPI_VPA())}</div></div>
      <a class="btn btn-primary" id="upi-open" href="#" rel="noopener">${icon("wallet", "sm")} Open UPI app</a>
      <span class="hint">On a phone, tap “Open UPI app”. On a computer, scan the QR with your phone.</span></div></div>
    <div class="alert warn">${icon("shield")}<div><b>Check before you pay</b><p>Your UPI app must show <b>${esc(UPI_NAME())}</b> and the UPI ID ending <b>${esc(UPI_VPA().slice(-22))}</b>, with the amount <b>exactly as shown here</b>. Never pay to a QR or UPI ID sent on WhatsApp or SMS. The bank report is matched with every payment, so a wrong amount or UTR is caught.</p></div></div>
    <div class="note-box"><b>After paying</b><span class="hint">Copy the UPI transaction ID (UTR / reference no., usually 12 digits) from your payment app and take a screenshot of the success screen.</span></div>
    <div class="form-grid">
    ${fld({ n: "txn", l: "UPI transaction ID (UTR)", req: true, ph: "e.g. 634460803859", attrs: 'autocomplete="off" inputmode="text" maxlength="35" data-pattern="^[A-Za-z0-9 ]{6,35}$" data-msg="Use the 12-digit UTR / reference number from your UPI app."' })}
    ${fld({ n: "payer", l: "Your UPI ID", req: true, ph: "e.g. 98xxxxxx10@okaxis", attrs: 'autocomplete="off" maxlength="60" data-pattern="^[A-Za-z0-9._-]{2,}@[A-Za-z0-9.-]{2,}$" data-msg="Enter your UPI ID, like name@okaxis."' })}
    <div class="field full" data-f="shot"><label for="f-shot">Payment screenshot <span class="req">*</span></label><input class="input" type="file" id="f-shot" name="shot" accept=".jpg,.jpeg,.png,.webp,.heic,.pdf" data-maxmb="5" required><span class="hint">JPG or PNG, up to 5 MB.</span><span class="msg"></span></div>
    </div></form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="upi-form" data-busy="Submitting…">Submit payment</button>` });
  S.ui.upiRef = "TC" + Date.now().toString(36).toUpperCase();
  payPaint();
};
function payPaint() {
  const form = document.getElementById("upi-form"); if (!form) return;
  const sel = [...form.querySelectorAll("[data-paysel]:checked")], amt = sel.reduce((s, el) => s + Number(el.dataset.amt), 0);
  const note = `Fees ${(S.sp?.roll_no || S.sp?.register_no || "").toUpperCase()} ${S.me.full_name}`.trim(), link = upiLink(amt, note, S.ui.upiRef);
  document.getElementById("upi-amt").textContent = inr(amt);
  const a = document.getElementById("upi-open"); a.href = amt ? link : "#"; a.classList.toggle("disabled", !amt);
  const box = document.getElementById("upi-qr"); box.innerHTML = "";
  if (!amt) { box.innerHTML = `<span class="muted" style="font-size:.8rem;text-align:center">Tick a fee to see the QR</span>`; return; }
  if (window.QRCode) new QRCode(box, { text: link, width: 200, height: 200, colorDark: "#0B2545", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
  else box.innerHTML = `<span class="muted" style="font-size:.8rem">QR could not load. Use “Open UPI app”.</span>`;
}
document.addEventListener("change", e => { if (e.target.dataset?.paysel) payPaint(); });
FORM.upipay = async (v, btn, form) => {
  const ids = [...form.querySelectorAll("[data-paysel]:checked")].map(el => el.value);
  if (!ids.length) throw new Error("Tick at least one fee.");
  const file = v.shot; if (!file) throw new Error("Upload the payment screenshot.");
  const done = await busyBtn(btn); let res;
  try {
    const path = `${S.me.id}/${Date.now()}-${safeName(file.name)}`;
    const up = await sb.storage.from("fee-proofs").upload(path, file, { upsert: false, contentType: file.type || undefined }); if (up.error) throw up.error;
    res = await q(sb.rpc("fee_submit_payment", { p_ids: ids, p_txn: v.txn, p_payer_upi: v.payer, p_proof: path }));
  } finally { done(); }
  closeModal(); await refresh();
  if (res?.receipt_no) { toast("Payment submitted. Here is your receipt."); const f = (S.data.fees || []).find(x => x.receipt_no === res.receipt_no); if (f) ACT.receipt({ dataset: { id: f.id } }); }
  else toast("Payment submitted. The accounts office will check it and issue your receipt.", "info");
};

/* Receipt in the college's own layout; one payment can cover several fees */
function receiptHTML(f, studentName, roll) {
  const st = S.settings, rows = f.receipt_no ? (S.data.fees || []).filter(x => x.receipt_no === f.receipt_no) : [f], items = rows.length ? rows : [f];
  const amt = items.reduce((s, x) => s + Number(x.amount), 0), sec = feeSp(f)?.section_id || (S.me?.role === "student" ? S.sp?.section_id : null);
  const cls = sec ? sectionLabel(sec) : "", mode = f.payment_mode || "Cash", upi = mode === "UPI" && f.upi_txn;
  const verified = f.verify_status === "pending" ? `<div style="margin-top:12px;padding:8px 10px;border:1.5px dashed #A15C00;border-radius:8px;font-size:12px;color:#A15C00;font-weight:700;text-align:center">PROVISIONAL RECEIPT · valid after the accounts office matches this UTR and amount with the bank</div>` : f.verify_status === "verified" ? `<div style="margin-top:10px;font-size:12px;color:#137A3F">✔ Payment verified by accounts${f.verified_at ? " on " + fmtDate(f.verified_at.slice(0, 10)) : ""}</div>` : "";
  return `<div class="rcpt" style="max-width:640px;border:1px solid #CBD6E4;border-radius:12px;padding:24px;background:#fff;color:#0E1B2E;font-family:Inter,system-ui,sans-serif">
  <div style="text-align:center"><div style="font-size:19px;font-weight:800;letter-spacing:.2px">${esc(st.college_name)}</div><div style="font-size:12px;color:#5A6A80">${esc(st.receipt_address || st.college_place || "")}</div>${st.affiliation ? `<div style="font-size:11px;color:#5A6A80">${esc(st.affiliation)}</div>` : ""}
  <div style="display:inline-block;margin-top:12px;font-weight:800;letter-spacing:2px;border-bottom:2px solid #0E1B2E">RECEIPT</div></div>
  <div style="display:flex;justify-content:space-between;margin:14px 0 10px;font-size:13px"><span>Rt.No : <b>${esc(f.receipt_no || "–")}</b></span><span>Date : <b>${fmtDate(f.paid_on)}</b></span></div>
  <p style="font-size:14px;line-height:2">Received with thanks from Thiru / Selvi <b style="border-bottom:1px dotted #0E1B2E">${esc(studentName)}${cls ? " · " + esc(cls) : ""}</b> (Roll No. <b>${esc(roll || "")}</b>)
  a sum of Rupees <b style="border-bottom:1px dotted #0E1B2E">${esc(inWords(amt))} Only</b>
  by <b>${esc(mode)}</b>${upi ? ` on Txn No. <b class="mono">${esc(f.upi_txn)}</b>` : ""} dated <b>${fmtDate(f.paid_on)}</b>
  towards <b>${items.map(x => esc(x.fee_head)).join(", ")}</b>${st.academic_year ? ` (${esc(st.academic_year)})` : ""}.</p>
  ${items.length > 1 ? `<table style="width:100%;border-collapse:collapse;font-size:13px;margin:6px 0">${items.map(x => `<tr><td style="border:1px solid #CBD6E4;padding:5px 8px">${esc(x.fee_head)}</td><td style="border:1px solid #CBD6E4;padding:5px 8px;text-align:right">${inr(x.amount)}</td></tr>`).join("")}</table>` : ""}
  ${upi && f.payer_upi ? `<div style="font-size:12px;color:#5A6A80">Paid from UPI ID: ${esc(f.payer_upi)}</div>` : ""}
  <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:22px"><div style="border:1.5px solid #0E1B2E;padding:6px 14px;font-weight:800;font-size:16px">Rs. ${Number(amt).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div><div style="font-size:12px">Cashier</div><div style="font-size:12px">Accountant / FO</div></div>
  ${verified}<div style="margin-top:12px;font-size:11px;color:#5A6A80">Computer-generated receipt from Tagore Connect.</div></div>`;
}
ACT.receipt = t => {
  const f = (S.data.fees || []).find(x => x.id === t.dataset.id); if (!f) return;
  const name = feeStu(f)?.full_name || S.me.full_name;
  openModal({ title: "Fee receipt", body: `<div class="rcpt-wrap">${receiptHTML(f, name, feeRoll(f))}</div>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Close</button><button class="btn btn-primary" data-act="print-receipt" data-id="${f.id}">${icon("download", "sm")} Print / save as PDF</button>`, wide: true });
};
ACT["print-receipt"] = t => { const f = (S.data.fees || []).find(x => x.id === t.dataset.id); if (!f) return; printHTML("Receipt " + (f.receipt_no || ""), receiptHTML(f, feeStu(f)?.full_name || S.me.full_name, feeRoll(f))); };

/* ---------- Digital ID ---------- */
VIEWS.student.idcard = () => {
  const s = S.sp || {}, sec = mySection(), st = S.settings;
  AFTER.push(() => {
    const box = $("#qr-box"); if (!box) return;
    const data = String(s.roll_no || s.register_no || "").trim().toUpperCase();
    if (!data) { box.innerHTML = `<span style="font-size:.7rem;color:#5A6A80">Roll No. not added yet. Contact the college office.</span>`; return; }
    if (window.QRCode) { box.innerHTML = ""; try { new QRCode(box, { text: data, width: 130, height: 130, colorDark: "#0B2545", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H }); } catch (e) { box.innerHTML = `<b class="mono" style="color:#0B2545">${esc(data)}</b>`; } }
    else box.innerHTML = `<b class="mono" style="color:#0B2545">${esc(data)}</b>`;
  });
  return `${pageHead("Digital student ID", "Show this card at the gate, library and examination hall. For digital use inside the college only.")}
  <div class="idc-wrap" id="idcard-print">
    <article class="idc" aria-label="Student ID card front"><div class="idc-wm"></div>
      <div class="idc-top">${CREST("crest-mark")}<div><b>${esc(st.college_name.toUpperCase())}</b><span>${esc(st.college_place)}</span></div></div>
      <div class="idc-body"><div class="idc-photo">${S.ui.photoUrl ? `<img src="${esc(S.ui.photoUrl)}" alt="">` : esc(S.me.full_name[0] || "?")}</div><div class="idc-name">${esc(S.me.full_name)}</div><div class="idc-reg">${esc((s.roll_no || s.register_no || "").toUpperCase())}</div>
        <dl class="idc-dl">${s.roll_no && s.register_no ? `<dt>Register no.</dt><dd>${esc(s.register_no)}</dd>` : ""}<dt>Programme</dt><dd>${esc(courseOf(sec)?.name || "–")}</dd><dt>Class</dt><dd>${sec ? esc(sectionLabel(sec)) : "–"}</dd><dt>Batch</dt><dd>${esc(s.batch || "–")}</dd><dt>Blood group</dt><dd>${esc(s.blood_group || "–")}</dd></dl></div>
      <div class="idc-foot"><span>STUDENT</span><span>${esc(st.academic_year.replace("-", "–"))}</span></div>
    </article>
    <article class="idc" aria-label="Student ID card back"><div class="idc-wm"></div>
      <div class="idc-top"><div><b>VERIFICATION</b><span>Scan to read the College Roll No.</span></div></div>
      <div class="idc-body"><div class="qr" id="qr-box"></div>
        <dl class="idc-dl"><dt>Address</dt><dd>${esc(s.address || "–")}</dd><dt>Emergency</dt><dd>${esc(s.parent_phone || "–")}</dd></dl>
        <p style="font-size:.66rem;color:#5A6A80">If found, please return to the Principal, ${esc(st.college_name)}${st.college_place ? ", " + esc(st.college_place) : ""}.</p></div>
      <div class="idc-note">Digital ID for college use only · Not valid for external use</div><div class="idc-foot"><span class="mono">${esc((s.roll_no || s.register_no || "").toUpperCase())}</span><span>Principal</span></div>
    </article>
  </div>
  <div class="row" style="justify-content:center"><label class="btn btn-ghost" for="photo-in2">${icon("upload")} Update photo</label><input type="file" id="photo-in2" accept=".jpg,.jpeg,.png" hidden data-change="photo"><button class="btn btn-primary" data-act="print-id">${icon("download")} Print ID card</button></div>`;
};
ACT["print-id"] = () => { const el = $("#idcard-print"); printHTML("Student ID", `<style>${document.querySelector("style").textContent}</style><div class="idc-wrap">${el.innerHTML}</div>`); };

/* =====================================================================
   FACULTY & HOD
   ===================================================================== */
const allocOpts = list => list.map(a => [a.id, csLabel(a)]);
const noAlloc = () => `<section class="card">${empty("No classes are allocated to you yet. The college office assigns subjects under Teaching Allocation.", "book")}</section>`;
const myDeptSections = () => L.sections.filter(s => deptOfSection(s) === S.me.department_id);
function scheduleFor(rows, d) { return PERIODS.map((p0, i) => { const r = (rows || []).find(x => x.day_order === d && x.period === i + 1); const cs = r && byId(L.allocations, r.class_subject_id); const yr = cs ? byId(L.sections, cs.section_id)?.year || 1 : 1; const p = periodsOf(yr)[i]; return cs && p ? { i, p, now: currentPeriodIdx(yr) === i, cs, room: r.room || byId(L.sections, cs.section_id)?.room || "" } : null; }).filter(Boolean); }
function leavesInScope() {
  const role = S.me.role, adv = new Set(myAdvised().map(s => s.id)), dsec = new Set(myDeptSections().map(s => s.id));
  return (S.data.leaves || []).filter(l => { const sec = one(one(l.student)?.student_profiles)?.section_id; return role === "admin" || adv.has(sec) || (role === "hod" && dsec.has(sec)); });
}

/* ---------- Faculty dashboard ---------- */
LOAD.faculty.dashboard = () => need(["facTT", "leaves", "classAtt"]);
VIEWS.faculty.dashboard = () => {
  const tdo = todayDO(), d = nextWorkingDO(), sched = scheduleFor(S.data.facTT, d), cur = d === tdo ? currentPeriodIdx() : -1;
  const pend = leavesInScope().filter(l => l.status === "pending");
  const mine = myAllocations(), ca = (S.data.classAtt || []).filter(x => mine.some(m => m.id === x.class_subject_id));
  const A = ca.reduce((s, x) => s + Number(x.attended || 0), 0), T = ca.reduce((s, x) => s + Number(x.conducted || 0), 0);
  const hr = NOW.getHours(), greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  return `${pdHero(`${pdToday()} · ${tdo ? `Day Order ${ROMAN[tdo]}` : "Holiday"}`, `${greet}, ${esc(S.me.full_name)}`, `${esc(byId(L.fprofiles, S.me.id)?.designation || (S.me.role === "hod" ? "Head of Department" : "Faculty"))}${S.me.department_id ? " · " + esc(deptName(S.me.department_id)) : ""}`)}
  <div class="pd-kpis">
    ${pdKpi("book", "Classes", mine.length, `${new Set(mine.map(m => m.section_id)).size} class sections`, "#classes")}
    ${pdKpi("clock", tdo ? "Hours today" : "Next day", sched.length, `Hours · Day Order ${ROMAN[d]}`, "#timetable")}
    ${pdKpi("file", "Leave requests", pend.length, myAdvised().length || S.me.role === "hod" ? "Awaiting your review" : "You are not a class advisor", "#approvals")}
    ${pdKpi("chart", "Attendance", T ? pct(A, T) + "%" : "–", T ? "Across your subjects" : "No classes marked yet", "#classes")}
  </div>
  ${pdSec("Quick actions")}
  ${pdActs([["mark", "check", "Mark attendance"], ["classes", "users", "My classes"], ["timetable", "cal", "Timetable"], ["onlineexams", "pencil", "Internal exam"], ["marks", "list", "Internal marks"], ["materials", "upload", "Materials"], ["approvals", "ok", "Approvals"], ["halls", "pin", "Exam halls"]])}
  ${pdSec("Today")}
  <div class="grid g-main">
    ${card(`${tdo ? "Today's" : "Next working day's"} classes · Day Order ${ROMAN[d]}`, sched.length ? `<div class="list">${sched.map(x => `<div class="period ${d === tdo && x.now ? "now" : ""}"><div class="pno">${x.p[0]}<small>${x.p[1]}</small></div><div style="min-width:0;flex:1"><b>${esc(subjectOf(x.cs)?.name || "")}</b><div class="muted" style="font-size:.78rem">${esc(sectionLabel(x.cs.section_id))}${x.room ? " · " + esc(x.room) : ""}</div></div>${d === tdo ? `<a class="btn btn-ghost btn-sm" href="#mark" data-act="mark-go" data-cs="${x.cs.id}" data-p="${x.i + 1}">Mark</a>` : ""}</div>`).join("")}</div>` : empty(mine.length ? "No classes in the timetable for this day." : "No classes allocated yet."), `<a href="#timetable">Full timetable</a>`)}
    ${card("Pending leave requests", pend.length ? `<div class="list">${pend.slice(0, 5).map(l => `<div class="row between"><div style="min-width:0"><b>${esc(one(l.student)?.full_name || "")}</b><div class="muted" style="font-size:.78rem">${esc(l.leave_type)} · ${fmtShort(l.from_date)}${l.to_date !== l.from_date ? " – " + fmtShort(l.to_date) : ""}</div></div>${sbadge("Pending")}</div>`).join("")}</div>` : empty("Nothing waiting for review.", "ok"), `<a href="#approvals">Review</a>`)}
  </div>`;
};
ACT["mark-go"] = t => { S.ui.mCs = t.dataset.cs; S.ui.mDate = TODAY; S.ui.mPeriod = t.dataset.p; S.ui.mPeriodKey = `${t.dataset.cs}|${TODAY}`; if (S.route === "mark") go("mark"); else location.hash = "mark"; };

/* ---------- My classes ---------- */
LOAD.faculty.classes = () => need(["classAtt"]);
VIEWS.faculty.classes = () => {
  const mine = myAllocations(), adv = myAdvised();
  return `${pageHead("My classes", `${mine.length} subject allocation${mine.length === 1 ? "" : "s"}`)}
  ${adv.length ? card("Class advisor", `<div class="list">${adv.map(s => `<div class="row between"><div><b>${esc(sectionLabel(s))}</b><div class="muted" style="font-size:.78rem">${esc(courseOf(s)?.name || "")}${s.room ? " · Room " + esc(s.room) : ""}</div></div><button class="btn btn-ghost btn-sm" data-act="roster" data-sec="${s.id}">${icon("users", "sm")} Students</button></div>`).join("")}</div>`) : ""}
  ${mine.length ? `<div class="grid g2">${mine.map(a => { const c = (S.data.classAtt || []).find(x => x.class_subject_id === a.id); const p = c && Number(c.conducted) ? pct(Number(c.attended), Number(c.conducted)) : null; const sub = subjectOf(a);
    return `<section class="card stack"><div class="row between"><div style="min-width:0"><span class="eyebrow">${esc(sub?.code || "")} · Sem ${sub?.semester || ""}</span><h3 style="margin-top:2px">${esc(sub?.name || "")}</h3><p class="muted">${esc(sectionLabel(a.section_id))}</p></div>${badge(sub?.subject_type || "", "info")}</div>
    <div class="grid g3" style="gap:8px"><div><div class="eyebrow">Students</div><b class="num">${c?.students ?? "–"}</b></div><div><div class="eyebrow">Hours taken</div><b class="num">${c?.sessions ?? 0}</b></div><div><div class="eyebrow">Attendance</div><b class="num">${p == null ? "–" : p + "%"}</b></div></div>
    <div class="row"><a class="btn btn-primary btn-sm" href="#mark" data-act="mark-go" data-cs="${a.id}" data-p="1">${icon("check", "sm")} Mark attendance</a><button class="btn btn-ghost btn-sm" data-act="roster" data-sec="${a.section_id}">${icon("users", "sm")} Students</button></div></section>`; }).join("")}</div>` : noAlloc()}`;
};
ACT.roster = async t => {
  openModal({ title: "Students · " + esc(sectionLabel(t.dataset.sec)), body: `<div class="row" style="justify-content:center;padding:20px"><span class="spin"></span></div>`, wide: true });
  try { const r = await roster(t.dataset.sec); $("#modal-root .modal-b").innerHTML = table(["#", "Register No.", "Roll No.", "Name"], r.map((s, i) => `<tr><td class="num">${i + 1}</td><td class="mono">${esc(s.reg)}</td><td>${esc(s.roll || "")}</td><td><b>${esc(s.name)}</b></td></tr>`), "No students in this class yet."); }
  catch (e) { $("#modal-root .modal-b").innerHTML = errorState(e); }
};

/* ---------- Timetable ---------- */
LOAD.faculty.timetable = () => need(["facTT"]);
VIEWS.faculty.timetable = () => {
  const rows = S.data.facTT || [];
  return `${pageHead("My timetable", `Today is ${todayDO() ? `Day Order ${ROMAN[todayDO()]}` : "a holiday"}`)}
  ${rows.length ? card("", ttGrid(rows, (n, p) => { const r = rows.find(x => x.day_order === n && x.period === p + 1); const cs = r && byId(L.allocations, r.class_subject_id); return cs ? `<div class="tt-cell"><b>${esc(subjectOf(cs)?.name || "")}</b><span>${esc(sectionLabel(cs.section_id))}</span><span>${esc(r.room || byId(L.sections, cs.section_id)?.room || "")}</span></div>` : `<div class="tt-cell free">–</div>`; })) : `<section class="card">${empty("Your timetable has not been set up yet.", "cal")}</section>`}`;
};

/* ---------- Mark attendance ---------- */
LOAD.faculty.mark = async () => {
  await need(["facTT"]);
  const mine = myAllocations(); if (!mine.length) return;
  if (!S.ui.mDate) S.ui.mDate = TODAY;
  if (!mine.some(a => a.id === S.ui.mCs)) { const now = scheduleFor(S.data.facTT, todayDO()).find(x => x.now) || scheduleFor(S.data.facTT, todayDO())[0]; S.ui.mCs = now?.cs.id || mine[0].id; }
  const key = `${S.ui.mCs}|${S.ui.mDate}`;
  if (S.ui.mPeriodKey !== key) { const d = dayOrderFor(parseISO(S.ui.mDate)); const hit = (S.data.facTT || []).find(x => x.class_subject_id === S.ui.mCs && x.day_order === d); S.ui.mPeriod = String(hit?.period || 1); S.ui.mPeriodKey = key; }
  const cs = byId(L.allocations, S.ui.mCs);
  const [r, ex] = await Promise.all([roster(cs.section_id), q(sb.from("attendance").select("student_id,status").eq("class_subject_id", cs.id).eq("date", S.ui.mDate).eq("period", Number(S.ui.mPeriod)))]);
  S.data.roster = r; S.data.mExisting = ex.length;
  S.ui.mState = {}; r.forEach(s => (S.ui.mState[s.id] = "present")); ex.forEach(x => (S.ui.mState[x.student_id] = x.status));
};
VIEWS.faculty.mark = () => {
  const mine = myAllocations(); if (!mine.length) return `${pageHead("Mark attendance", "")}${noAlloc()}`;
  const dt = parseISO(S.ui.mDate), dOrd = dayOrderFor(dt), r = S.data.roster || [], st = S.ui.mState || {};
  const future = S.ui.mDate > TODAY, P = r.filter(s => st[s.id] !== "absent").length;
  const mHol = hdFor(S.ui.mDate, depOfCourse(courseOf(byId(L.sections, byId(L.allocations, S.ui.mCs)?.section_id))), "students");
  const warn = future ? "You cannot mark attendance for a future date." : !dOrd ? "This date is a Sunday or a holiday." : mHol ? `This date is a holiday (${esc(mHol)}).` : "";
  return `${pageHead("Mark attendance", "Choose the class, date and hour. Everyone starts as present; tap a student to change.")}
  <section class="card"><div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">
    <div class="field"><label for="m-cs">Class and subject</label><select class="input" id="m-cs" data-ui="mCs" data-reload="1">${allocOpts(mine).map(([v, l]) => `<option value="${v}" ${v === S.ui.mCs ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
    <div class="field"><label for="m-date">Date</label><input class="input" type="date" id="m-date" data-ui="mDate" data-reload="1" value="${S.ui.mDate}" max="${TODAY}"><span class="hint">${dOrd ? `Day Order ${ROMAN[dOrd]}` : "No day order"}</span></div>
    <div class="field"><label for="m-p">Period</label><select class="input" id="m-p" data-ui="mPeriod" data-reload="1">${periodsOf(byId(L.sections, byId(L.allocations, S.ui.mCs)?.section_id)?.year || 1).map((p, i) => `<option value="${i + 1}" ${String(i + 1) === String(S.ui.mPeriod) ? "selected" : ""}>Period ${p[0]} (${p[1]}–${p[2]})</option>`).join("")}</select></div>
  </div></section>
  ${warn ? `<div class="alert warn">${icon("alert")}<div><p>${warn}</p></div></div>` : ""}
  ${S.data.mExisting ? `<div class="alert info">${icon("info")}<div><p>Attendance for this hour was already marked. Saving will update it.</p></div></div>` : ""}
  <section class="card stack"><div class="row between"><div><b>${P}</b> present · <b>${r.length - P}</b> absent · ${r.length} students</div>
    <div class="row"><button class="btn btn-ghost btn-sm" data-act="att-all" data-v="present">All present</button><button class="btn btn-ghost btn-sm" data-act="att-all" data-v="absent">All absent</button></div></div>
    ${r.length ? `<div class="att-grid">${r.map((s, i) => { const v = st[s.id] || "present"; return `<button class="att-st ${v === "absent" ? "a" : v === "on_duty" ? "od" : "p"}" data-act="att-cycle" data-id="${s.id}" aria-label="${esc(s.name)}: ${stLabel(v)}"><b>${i + 1}</b><span>${esc(s.name)}</span><small>${s.roll ? "Roll " + esc(s.roll) + " · " : ""}${stLabel(v)}</small></button>`; }).join("")}</div>
    <div class="row save-bar" style="justify-content:flex-end"><button class="btn btn-primary" data-act="att-save" ${warn ? "disabled" : ""}>${icon("ok", "sm")} Save attendance</button></div>` : empty("No active students in this class yet.")}
  </section>`;
};
ACT["att-cycle"] = t => { const order = ["present", "absent", "on_duty"], cur = S.ui.mState[t.dataset.id] || "present"; S.ui.mState[t.dataset.id] = order[(order.indexOf(cur) + 1) % 3]; rerender(); };
ACT["att-all"] = t => { (S.data.roster || []).forEach(s => (S.ui.mState[s.id] = t.dataset.v)); rerender(); };
ACT["att-save"] = async t => {
  const rows = (S.data.roster || []).map(s => ({ student_id: s.id, class_subject_id: S.ui.mCs, date: S.ui.mDate, period: Number(S.ui.mPeriod), status: S.ui.mState[s.id] || "present", marked_by: S.me.id }));
  const done = await busyBtn(t);
  try { await q(sb.from("attendance").upsert(rows, { onConflict: "student_id,class_subject_id,date,period" })); S.data.mExisting = rows.length; toast(`Attendance saved for ${rows.length} students`); }
  catch (e) { toast(errMsg(e), "bad"); } finally { done(); }
  rerender();
};

/* ---------- Study materials ---------- */
LOAD.faculty.materials = () => need(["materials"]);
VIEWS.faculty.materials = () => {
  const mine = myAllocations(); if (!mine.length) return `${pageHead("Study materials", "")}${noAlloc()}`;
  const ids = new Set(mine.map(a => a.id)), list = (S.data.materials || []).filter(m => ids.has(m.class_subject_id));
  return `${pageHead("Study materials", "Upload notes, slides, question banks and previous question papers for your classes.")}
  <div class="grid g-main">
    ${card("Your uploads", table(["Title", "Class · Subject", "Type", "Uploaded", ""], list.map(m => `<tr><td><b>${esc(m.title)}</b>${m.file_size ? `<div class="faint" style="font-size:.74rem">${(m.file_size / 1048576).toFixed(1)} MB</div>` : ""}</td><td>${esc(csLabel(m.class_subject_id))}</td><td>${badge(m.material_type, m.material_type === "Question paper" ? "navy" : "info")}</td><td class="num">${fmtShort(istDay(m.created_at))}</td><td class="r"><div class="row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" data-act="open-stored" data-bucket="study-materials" data-path="${esc(m.file_path)}">${icon("eye", "sm")}</button><button class="btn btn-ghost btn-sm" data-act="del-mat" data-id="${m.id}" aria-label="Delete">${icon("trash", "sm")}</button></div></td></tr>`), "Nothing uploaded yet."))}
    ${card("Upload", `<form id="mat-form" data-form="mat" novalidate class="stack">
      ${fld({ n: "cs", l: "Class and subject", req: true, opts: allocOpts(mine) })}
      ${fld({ n: "title", l: "Title", req: true, attrs: 'minlength="3" maxlength="120"', ph: "e.g. Unit 2 – Normalisation notes" })}
      ${fld({ n: "type", l: "Type", req: true, opts: ["PDF", "PPT", "Notes", "Question bank", "Question paper"] })}
      <div class="field" data-f="file"><label for="f-mfile">File <span class="req">*</span></label><input class="input" type="file" id="f-mfile" name="file" required accept=".pdf,.ppt,.pptx,.doc,.docx,.zip,.jpg,.png" data-maxmb="25"><span class="hint">Up to 25 MB.</span><span class="msg"></span></div>
      <button class="btn btn-primary" type="submit" data-busy="Uploading…">${icon("upload", "sm")} Upload</button></form>`)}
  </div>`;
};
FORM.mat = async (v, btn) => { const done = await busyBtn(btn); try { const path = await uploadFile("study-materials", v.file); await q(sb.from("study_materials").insert({ class_subject_id: v.cs, title: v.title, material_type: v.type, file_path: path, file_size: v.file.size, uploaded_by: S.me.id })); } finally { done(); } toast("Material uploaded"); refresh(); };
ACT["del-mat"] = t => confirmBox("Delete this material?", "Students will no longer see it.", "Delete", async () => { const m = S.data.materials.find(x => x.id === t.dataset.id); await q(sb.from("study_materials").delete().eq("id", m.id)); await sb.storage.from("study-materials").remove([m.file_path]); toast("Deleted", "info"); refresh(); });

/* ---------- Assignments ---------- */
LOAD.faculty.assignments = () => need(["assignments", "submissions"]);
VIEWS.faculty.assignments = () => {
  const mine = myAllocations(); if (!mine.length) return `${pageHead("Assignments", "")}${noAlloc()}`;
  const ids = new Set(mine.map(a => a.id)), list = (S.data.assignments || []).filter(a => ids.has(a.class_subject_id));
  return `${pageHead("Assignments", "Post assignments and grade submissions.", `<button class="btn btn-primary" data-act="new-asg">${icon("plus", "sm")} New assignment</button>`)}
  ${card("", table(["Title", "Class · Subject", "Due", ">Submissions", ""], list.map(a => { const n = (S.data.submissions || []).filter(s => s.assignment_id === a.id).length; return `<tr><td><b>${esc(a.title)}</b><div class="faint" style="font-size:.74rem">${a.max_marks} marks</div></td><td>${esc(csLabel(a.class_subject_id))}</td><td class="num">${fmtDate(a.due_date)} ${a.due_date < TODAY ? badge("Closed", "plain") : ""}</td><td class="r num">${n}</td><td class="r"><div class="row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" data-act="asg-subs" data-id="${a.id}">Submissions</button><button class="btn btn-ghost btn-sm" data-act="del-asg" data-id="${a.id}" aria-label="Delete">${icon("trash", "sm")}</button></div></td></tr>`; }), "No assignments posted yet."))}`;
};
ACT["new-asg"] = () => openModal({ title: "New assignment", body: `<form id="asg-form" data-form="asg" novalidate class="form-grid">
  ${fld({ n: "cs", l: "Class and subject", req: true, opts: allocOpts(myAllocations()), full: true })}
  ${fld({ n: "title", l: "Title", req: true, attrs: 'minlength="3" maxlength="140"', full: true })}
  ${fld({ n: "due", l: "Due date", type: "date", req: true, attrs: `data-min-date="${TODAY}" data-min-msg="The due date cannot be in the past."` })}
  ${fld({ n: "max", l: "Maximum marks", type: "number", req: true, val: 10, attrs: 'min="1" max="100"' })}
  ${fld({ n: "desc", l: "Instructions", type: "textarea", req: true, attrs: 'minlength="10"', full: true })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="asg-form">Post</button>` });
FORM.asg = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("assignments").insert({ class_subject_id: v.cs, title: v.title, description: v.desc, due_date: v.due, max_marks: Number(v.max), created_by: S.me.id })); } finally { done(); } closeModal(); toast("Assignment posted"); refresh(); };
ACT["del-asg"] = t => confirmBox("Delete this assignment?", "All its submissions will also be removed.", "Delete", async () => { await q(sb.from("assignments").delete().eq("id", t.dataset.id)); toast("Deleted", "info"); refresh(); });
ACT["asg-subs"] = async t => {
  const a = S.data.assignments.find(x => x.id === t.dataset.id), cs = byId(L.allocations, a.class_subject_id);
  openModal({ title: esc(a.title), body: `<div class="row" style="justify-content:center;padding:20px"><span class="spin"></span></div>`, wide: true });
  try {
    const r = await roster(cs.section_id), subs = (S.data.submissions || []).filter(s => s.assignment_id === a.id);
    $("#modal-root .modal-b").innerHTML = `<form id="grade-form" data-form="grade" novalidate><input type="hidden" name="aid" value="${a.id}">${table(["Register No.", "Name", "Submitted", "File", `>Marks /${a.max_marks}`], r.map(s => { const sub = subs.find(x => x.student_id === s.id); return `<tr><td class="mono">${esc(s.reg)}</td><td><b>${esc(s.name)}</b>${sub?.note ? `<div class="muted" style="font-size:.76rem">${esc(sub.note)}</div>` : ""}</td><td>${sub ? fmtShort(sub.submitted_at?.slice(0, 10) || sub.created_at?.slice(0, 10) || TODAY) : badge("Not submitted", "plain")}</td><td>${sub ? `<button type="button" class="link" data-act="open-stored" data-bucket="submissions" data-path="${esc(sub.file_path)}">Open</button>` : ""}</td><td class="r">${sub ? `<div class="field" style="max-width:90px;margin-left:auto"><input class="input" type="number" name="m_${sub.id}" min="0" max="${a.max_marks}" step="0.5" value="${sub.marks ?? ""}" aria-label="Marks"><span class="msg"></span></div>` : ""}</td></tr>`; }), "No students in this class.")}</form>`;
    $("#modal-root .modal").insertAdjacentHTML("beforeend", `<div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Close</button>${subs.length ? `<button class="btn btn-primary" type="submit" form="grade-form">Save marks</button>` : ""}</div>`);
  } catch (e) { $("#modal-root .modal-b").innerHTML = errorState(e); }
};
FORM.grade = async (v, btn) => {
  const ups = Object.entries(v).filter(([k]) => k.startsWith("m_")).map(([k, val]) => ({ id: k.slice(2), marks: val === "" ? null : Number(val) }));
  const done = await busyBtn(btn); try { for (const u of ups) await q(sb.from("assignment_submissions").update({ marks: u.marks }).eq("id", u.id)); } finally { done(); }
  closeModal(); toast("Marks saved"); refresh();
};

/* ---------- Internal marks ---------- */
LOAD.faculty.marks = async () => {
  const mine = myAllocations(); if (!mine.length) return;
  if (!mine.some(a => a.id === S.ui.kCs)) S.ui.kCs = mine[0].id;
  const cs = byId(L.allocations, S.ui.kCs);
  const [r, m, at] = await Promise.all([roster(cs.section_id), q(sb.from("internal_marks").select("*").eq("class_subject_id", cs.id)), fetchAll(() => sb.from("attendance").select("student_id,status").eq("class_subject_id", cs.id))]);
  const pc = {}; at.forEach(a => { const o = (pc[a.student_id] ||= { n: 0, p: 0 }); o.n++; if (a.status === "present" || a.status === "on_duty") o.p++; });
  S.data.kRoster = r; S.data.kMarks = m; S.data.kAtt = Object.fromEntries(Object.entries(pc).map(([k, v]) => [k, v.n ? v.p / v.n * 100 : null]));
};
const marksRow = (s, x, p, mx) => { const inp = (n, val, max) => `<div class="field" style="max-width:78px;margin-left:auto"><input class="input" type="number" name="${n}" min="0" max="${max}" step="0.5" value="${val ?? ""}" aria-label="${n}"><span class="msg"></span></div>`;
  return `<tr data-att="${p == null ? "" : p}"><td class="mono">${esc(s.reg)}</td><td><b>${esc(s.name)}</b></td><td class="r">${inp("t1_" + s.id, x.test1, mx.cia)}</td><td class="r">${inp("t2_" + s.id, x.test2, mx.cia)}</td><td class="r">${inp("md_" + s.id, x.model, mx.model)}</td><td class="r num mk-ex">${exams10(x)}</td><td class="r">${inp("sm_" + s.id, x.seminar, 5)}</td><td class="r">${inp("as_" + s.id, x.assignment, 5)}</td><td class="r num">${p == null ? "–" : Math.round(p) + "%"} → ${attMarks(p)}</td><td class="r"><b class="num mk-tot">${internal25(x, p)}</b></td></tr>`; };
VIEWS.faculty.marks = () => {
  const mine = myAllocations(); if (!mine.length) return `${pageHead("Internal marks", "")}${noAlloc()}`;
  const r = S.data.kRoster || [], m = S.data.kMarks || [], at = S.data.kAtt || {}, mx = MAXES();
  return `${pageHead("Internal marks", `CIA-I and CIA-II are out of ${mx.cia} and the Model Exam out of ${mx.model}; together they make 10 marks. Seminar 5, assignment 5 and attendance 5 (worked out from attendance). Total 25. Leave a box empty if not yet assessed.`, r.length ? `<button class="btn btn-ghost" data-act="marks-xlsx">${icon("download", "sm")} Excel</button>` : "")}
  <section class="card stack"><div class="field" style="max-width:420px"><label for="k-cs">Class and subject</label><select class="input" id="k-cs" data-ui="kCs" data-reload="1">${allocOpts(mine).map(([v, l]) => `<option value="${v}" ${v === S.ui.kCs ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
  ${r.length ? `<form id="marks-form" data-form="imarks" novalidate>${table(["Register No.", "Name", `>CIA-I /${mx.cia}`, `>CIA-II /${mx.cia}`, `>Model /${mx.model}`, ">Exams /10", ">Seminar /5", ">Assignment /5", ">Attendance /5", ">Total /25"], r.map(s => marksRow(s, m.find(y => y.student_id === s.id) || {}, at[s.id] ?? null, mx)))}
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn btn-primary" type="submit" data-busy="Saving…">${icon("ok", "sm")} Save marks</button></div></form>` : empty("No active students in this class yet.")}</section>`;
};
document.addEventListener("input", e => {
  const tr = e.target.closest?.("#marks-form tr"); if (!tr) return;
  const g = p => { const el = tr.querySelector(`input[name^="${p}_"]`); return el && el.value !== "" ? Number(el.value) : null; };
  const x = { test1: g("t1"), test2: g("t2"), model: g("md"), seminar: g("sm"), assignment: g("as") }, p = tr.dataset.att === "" ? null : Number(tr.dataset.att);
  tr.querySelector(".mk-ex").textContent = exams10(x); tr.querySelector(".mk-tot").textContent = internal25(x, p);
});
ACT["marks-xlsx"] = () => { const cs = byId(L.allocations, S.ui.kCs), mx = MAXES(), m = S.data.kMarks || [], at = S.data.kAtt || {};
  saveXlsx(`internal-marks-${(subjectOf(cs)?.code || "class")}-${TODAY}.xlsx`, [["Register No.", "Name", `CIA-I /${mx.cia}`, `CIA-II /${mx.cia}`, `Model /${mx.model}`, "Exams /10", "Seminar /5", "Assignment /5", "Attendance %", "Attendance /5", "Total /25"],
    ...(S.data.kRoster || []).map(s => { const x = m.find(y => y.student_id === s.id) || {}, p = at[s.id] ?? null; return [s.reg, s.name, x.test1 ?? "", x.test2 ?? "", x.model ?? "", exams10(x), x.seminar ?? "", x.assignment ?? "", p == null ? "" : Math.round(p), attMarks(p), internal25(x, p)]; })], "marks"); };
FORM.imarks = async (v, btn) => {
  if (S.me.role === "office" && !canManage("internal_marks")) throw new Error("You have view-only access to internal marks.");
  const num = x => (x === "" || x == null ? null : Number(x)), mx = MAXES();
  const rows = (S.data.kRoster || []).map(s => ({ student_id: s.id, class_subject_id: S.ui.kCs, test1: num(v["t1_" + s.id]), test2: num(v["t2_" + s.id]), model: num(v["md_" + s.id]), seminar: num(v["sm_" + s.id]), assignment: num(v["as_" + s.id]), entered_by: S.me.id, _reg: s.reg }))
    .filter(r => r.test1 != null || r.test2 != null || r.model != null || r.seminar != null || r.assignment != null || (S.data.kMarks || []).some(m => m.student_id === r.student_id));
  if (!rows.length) { toast("Enter at least one mark.", "info"); return; }
  for (const r of rows) for (const [k, max, lbl] of [["test1", mx.cia, "CIA-I"], ["test2", mx.cia, "CIA-II"], ["model", mx.model, "Model Exam"], ["seminar", 5, "Seminar"], ["assignment", 5, "Assignment"]]) if (r[k] != null && (r[k] < 0 || r[k] > max)) throw new Error(`${r._reg}: ${lbl} must be between 0 and ${max}.`);
  const done = await busyBtn(btn); try { await q(sb.from("internal_marks").upsert(rows.map(({ _reg, ...r }) => r), { onConflict: "student_id,class_subject_id" })); } finally { done(); }
  toast(`Marks saved for ${rows.length} students`); refresh();
};

/* ---------- Leave approvals ---------- */
LOAD.faculty.approvals = () => need(["leaves"]);
VIEWS.faculty.approvals = () => {
  const tab = S.ui.apTab || "pending", all = leavesInScope(), list = all.filter(l => tab === "pending" ? l.status === "pending" : l.status !== "pending");
  const scope = S.me.role === "hod" ? `All classes in ${esc(deptName(S.me.department_id))}` : myAdvised().length ? `Classes you advise: ${myAdvised().map(s => esc(sectionLabel(s))).join(", ")}` : "You are not a class advisor, so no requests come to you.";
  return `${pageHead("Leave approvals", scope)}
  <section class="card stack">${tabs("apTab", [["pending", `Pending (${all.filter(l => l.status === "pending").length})`], ["history", "Reviewed"]], tab)}
  ${list.length ? `<div class="list">${list.map(l => { const st = one(l.student), sp = one(st?.student_profiles); return `<div><div class="row between"><div style="min-width:0"><b>${esc(st?.full_name || "")}</b> <span class="mono muted" style="font-size:.78rem">${esc(sp?.register_no || "")}</span><div class="muted" style="font-size:.8rem">${esc(sectionLabel(sp?.section_id))} · ${esc(l.leave_type)} · ${fmtDate(l.from_date)}${l.to_date !== l.from_date ? " – " + fmtDate(l.to_date) : ""} (${daysBetween(l.from_date, l.to_date)} day${daysBetween(l.from_date, l.to_date) > 1 ? "s" : ""})</div></div>${sbadge(stLabel(l.status))}</div>
    <p style="font-size:.86rem;margin-top:6px">${esc(l.reason)}</p>${l.document_path ? `<button class="link row" style="gap:6px" data-act="open-stored" data-bucket="leave-documents" data-path="${esc(l.document_path)}">${icon("clip", "sm")} View document</button>` : ""}
    ${l.reviewer_remark ? `<p class="muted" style="font-size:.8rem;margin-top:6px"><b>Remark:</b> ${esc(l.reviewer_remark)}${l.reviewed_by ? " – " + esc(staffName(l.reviewed_by)) : ""}</p>` : ""}
    ${l.status === "pending" ? `<div class="row" style="margin-top:8px"><button class="btn btn-primary btn-sm" data-act="review" data-id="${l.id}" data-s="approved">${icon("ok", "sm")} Approve</button><button class="btn btn-ghost btn-sm" data-act="review" data-id="${l.id}" data-s="rejected">Reject</button></div>` : ""}</div>`; }).join("")}</div>` : empty(tab === "pending" ? "No pending requests." : "No reviewed requests yet.", "ok")}</section>`;
};
ACT.review = t => {
  const ok = t.dataset.s === "approved";
  openModal({ title: ok ? "Approve leave" : "Reject leave", body: `<form id="rev-form" data-form="review" novalidate class="stack"><input type="hidden" name="id" value="${t.dataset.id}"><input type="hidden" name="status" value="${t.dataset.s}">${fld({ n: "remark", l: ok ? "Remark (optional)" : "Reason for rejection", type: "textarea", req: !ok, attrs: 'maxlength="300"' })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn ${ok ? "btn-primary" : "btn-bad"}" type="submit" form="rev-form">${ok ? "Approve" : "Reject"}</button>` });
};
FORM.review = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("leave_requests").update({ status: v.status, reviewer_remark: v.remark || null }).eq("id", v.id)); } finally { done(); } closeModal(); toast(v.status === "approved" ? "Leave approved" : "Leave rejected", v.status === "approved" ? "ok" : "info"); refresh(); };

/* ---------- Attendance reports ---------- */
LOAD.faculty.reports = async () => {
  const opts = S.me.role === "hod" ? L.allocations.filter(a => deptOfSection(a.section_id) === S.me.department_id) : myAllocations();
  if (!opts.length) return;
  if (!opts.some(a => a.id === S.ui.rCs)) S.ui.rCs = opts[0].id;
  const cs = byId(L.allocations, S.ui.rCs);
  const [r, sm] = await Promise.all([roster(cs.section_id), q(sb.from("attendance_summary").select("*").eq("class_subject_id", cs.id))]);
  S.data.rRoster = r; S.data.rSum = sm;
};
function reportRows() { return (S.data.rRoster || []).map(s => { const x = (S.data.rSum || []).find(y => y.student_id === s.id); const a = Number(x?.attended || 0), t = Number(x?.conducted || 0); return { ...s, a, t, p: t ? pct(a, t) : null }; }); }
VIEWS.faculty.reports = () => {
  const opts = S.me.role === "hod" ? L.allocations.filter(a => deptOfSection(a.section_id) === S.me.department_id) : myAllocations();
  if (!opts.length) return `${pageHead("Attendance reports", "")}${noAlloc()}`;
  const rows = reportRows(), low = rows.filter(r => r.p != null && r.p < minAtt());
  return `${pageHead("Attendance reports", `Students below ${minAtt()}% are highlighted.`, rows.length ? `<button class="btn btn-ghost" data-act="report-csv">${icon("download", "sm")} Download CSV</button>` : "")}
  <section class="card stack"><div class="field" style="max-width:420px"><label for="r-cs">Class and subject</label><select class="input" id="r-cs" data-ui="rCs" data-reload="1">${allocOpts(opts).map(([v, l]) => `<option value="${v}" ${v === S.ui.rCs ? "selected" : ""}>${esc(l)}${S.me.role === "hod" ? " · " + esc(staffName(byId(L.allocations, v).faculty_id)) : ""}</option>`).join("")}</select></div>
  ${low.length ? `<div class="alert warn">${icon("alert")}<div><p><b>${low.length}</b> student${low.length > 1 ? "s are" : " is"} below ${minAtt()}%.</p></div></div>` : ""}
  ${table(["Register No.", "Name", ">Attended", ">Conducted", "Percentage"], rows.map(r => `<tr style="${r.p != null && r.p < minAtt() ? "background:var(--bad-soft)" : ""}"><td class="mono">${esc(r.reg)}</td><td><b>${esc(r.name)}</b></td><td class="r num">${r.a}</td><td class="r num">${r.t}</td><td style="min-width:140px">${r.p == null ? '<span class="faint">–</span>' : `<div class="row" style="flex-wrap:nowrap"><div style="flex:1">${bar(r.p, toneAtt(r.p))}</div><b class="num">${r.p}%</b></div>`}</td></tr>`), "No students in this class yet.")}</section>`;
};
ACT["report-csv"] = () => { const cs = byId(L.allocations, S.ui.rCs); downloadText(`attendance-${safeName(csLabel(cs))}-${TODAY}.csv`, toCSV([["Register No", "Name", "Attended", "Conducted", "Percentage"], ...reportRows().map(r => [r.reg, r.name, r.a, r.t, r.p ?? ""])])); };

/* HOD reuses all teaching pages */
["dashboard", "classes", "timetable", "mark", "materials", "assignments", "marks", "approvals", "reports"].forEach(k => { if (k !== "dashboard") { VIEWS.hod[k] = VIEWS.faculty[k]; LOAD.hod[k] = LOAD.faculty[k]; } });

/* ---------- HOD dashboard ---------- */
LOAD.hod.dashboard = () => need(["facTT", "leaves", "classAtt", "students"]);
VIEWS.hod.dashboard = () => {
  const dsec = new Set(myDeptSections().map(s => s.id));
  const studs = (S.data.students || []).filter(s => dsec.has(s.section_id) && s.status === "Active");
  const fac = L.staff.filter(p => p.department_id === S.me.department_id && ["faculty", "hod"].includes(p.role) && p.is_active);
  const ca = (S.data.classAtt || []).filter(x => dsec.has(byId(L.allocations, x.class_subject_id)?.section_id));
  const A = ca.reduce((s, x) => s + Number(x.attended || 0), 0), T = ca.reduce((s, x) => s + Number(x.conducted || 0), 0);
  const pend = leavesInScope().filter(l => l.status === "pending");
  const bySec = myDeptSections().map(s => { const rows = ca.filter(x => byId(L.allocations, x.class_subject_id)?.section_id === s.id); const a = rows.reduce((t, x) => t + Number(x.attended || 0), 0), t = rows.reduce((u, x) => u + Number(x.conducted || 0), 0); return [sectionLabel(s), t ? pct(a, t) : 0, t && pct(a, t) < minAtt() ? "bar-w" : "bar-r", t]; }).filter(x => x[3]);
  const sched = scheduleFor(S.data.facTT, nextWorkingDO());
  return `${pdHero(`${pdToday()} · ${todayDO() ? `Day Order ${ROMAN[todayDO()]}` : "Holiday"}`, esc(S.me.full_name), `Head of Department${S.me.department_id ? " · " + esc(deptName(S.me.department_id)) : ""}`)}
  ${!S.me.department_id ? `<div class="alert warn">${icon("alert")}<div><p>You are not linked to a department yet. Ask the administrator to set your department.</p></div></div>` : ""}
  <div class="pd-kpis">
    ${pdKpi("users", "Students", studs.length, `${dsec.size} classes`, "#students")}
    ${pdKpi("shield", "Faculty", fac.length, "In the department", "#ftimetable")}
    ${pdKpi("chart", "Attendance", T ? pct(A, T) + "%" : "–", T ? `${T} student-hours recorded` : "No classes marked yet", "#monitor")}
    ${pdKpi("file", "Pending leave", pend.length, "Across the department", "#approvals")}
  </div>
  ${pdSec("Quick actions")}
  ${pdActs([["students", "users", "Students"], ["monitor", "chart", "Attendance"], ["approvals", "ok", "Approvals"], ["deptnotices", "mega", "Post notice"], ["onlineexams", "pencil", "Internal exam"], ["timetable", "cal", "Timetable"], ["subjects", "book", "Subjects"], ["halls", "pin", "Exam halls"]])}
  ${pdSec("Department")}
  <div class="grid g-main">${card("Attendance by class", bySec.length ? barChart(bySec, { threshold: minAtt() }) : empty("No attendance recorded yet."), `<a href="#monitor">Details</a>`)}
    ${card("Your classes · Day Order " + ROMAN[nextWorkingDO()], sched.length ? `<div class="list">${sched.map(x => `<div class="period"><div class="pno">${x.p[0]}<small>${x.p[1]}</small></div><div><b>${esc(subjectOf(x.cs)?.name || "")}</b><div class="muted" style="font-size:.78rem">${esc(sectionLabel(x.cs.section_id))}</div></div></div>`).join("")}</div>` : empty("No teaching hours."))}</div>`;
};

/* ---------- HOD: department students ---------- */
LOAD.hod.students = () => need(["students", "attSummary"]);
function studentOverall(id) { const rows = (S.data.attSummary || []).filter(x => x.student_id === id); const a = rows.reduce((s, x) => s + Number(x.attended || 0), 0), t = rows.reduce((s, x) => s + Number(x.conducted || 0), 0); return t ? pct(a, t) : null; }
VIEWS.hod.students = () => {
  const dsec = myDeptSections(), ids = new Set(dsec.map(s => s.id)), sec = S.ui.hSec || "all", qq = (S.ui.sQ || "").toLowerCase();
  const list = (S.data.students || []).filter(s => ids.has(s.section_id) && (sec === "all" || s.section_id === sec)).filter(s => !qq || (s.register_no + " " + (s.roll_no || "") + " " + (one(s.person)?.full_name || "")).toLowerCase().includes(qq));
  return `${pageHead("Department students", `${list.length} student${list.length === 1 ? "" : "s"}`)}
  <section class="card stack"><div class="row between"><div class="field" style="min-width:200px"><select class="input" data-ui="hSec" aria-label="Class"><option value="all">All classes</option>${dsec.map(s => `<option value="${s.id}" ${s.id === sec ? "selected" : ""}>${esc(sectionLabel(s))}</option>`).join("")}</select></div>
  <div class="field" style="flex:1;max-width:300px;min-width:180px"><input class="input" id="s-search" placeholder="Search name or register no." value="${esc(S.ui.sQ || "")}" aria-label="Search students"></div></div>
  ${table(["Register No.", "Roll No.", "Name", "Class", "Semester", "Status", "Attendance"], list.map(s => { const p = studentOverall(s.person_id), pr = one(s.person); return `<tr><td class="mono">${esc(s.register_no)}</td><td class="mono">${esc(s.roll_no || "–")}</td><td><b>${esc(pr?.full_name || "")}</b><div class="faint" style="font-size:.74rem">${esc(pr?.email || "")}</div></td><td>${esc(sectionLabel(s.section_id))}</td><td>${s.semester || ""}</td><td>${sbadge(s.status)}</td><td>${p == null ? '<span class="faint">–</span>' : badge(p + "%", toneAtt(p))}</td></tr>`; }), "No students found.")}</section>`;
};

/* ---------- HOD: attendance monitor ---------- */
LOAD.hod.monitor = () => need(["classAtt", "attSummary", "students"]);
VIEWS.hod.monitor = () => {
  const ids = new Set(myDeptSections().map(s => s.id));
  const rows = (S.data.classAtt || []).map(x => ({ ...x, cs: byId(L.allocations, x.class_subject_id) })).filter(x => x.cs && ids.has(x.cs.section_id));
  const low = (S.data.students || []).filter(s => ids.has(s.section_id)).map(s => ({ s, p: studentOverall(s.person_id) })).filter(x => x.p != null && x.p < minAtt()).sort((a, b) => a.p - b.p);
  return `${pageHead("Attendance monitor", esc(deptName(S.me.department_id)))}
  ${card("By class and subject", table(["Class · Subject", "Faculty", ">Hours taken", ">Students", "Average"], rows.map(x => { const p = Number(x.conducted) ? pct(Number(x.attended), Number(x.conducted)) : null; return `<tr><td><b>${esc(csLabel(x.cs))}</b></td><td>${esc(staffName(x.cs.faculty_id))}</td><td class="r num">${x.sessions}</td><td class="r num">${x.students}</td><td style="min-width:140px">${p == null ? "–" : `<div class="row" style="flex-wrap:nowrap"><div style="flex:1">${bar(p, toneAtt(p))}</div><b class="num">${p}%</b></div>`}</td></tr>`; }), "No attendance recorded yet."))}
  ${card(`Students below ${minAtt()}%`, table(["Register No.", "Name", "Class", ">Overall"], low.map(x => `<tr><td class="mono">${esc(x.s.register_no)}</td><td><b>${esc(one(x.s.person)?.full_name || "")}</b></td><td>${esc(sectionLabel(x.s.section_id))}</td><td class="r">${badge(x.p + "%", "bad")}</td></tr>`), "No student is below the minimum."))}`;
};

/* ---------- HOD: faculty timetable ---------- */
LOAD.hod.ftimetable = () => need(["allTT"]);
VIEWS.hod.ftimetable = () => {
  const fac = L.staff.filter(p => p.department_id === S.me.department_id && ["faculty", "hod"].includes(p.role));
  if (!fac.length) return `${pageHead("Faculty timetable", "")}<section class="card">${empty("No faculty in your department yet.")}</section>`;
  const f = fac.some(p => p.id === S.ui.hFac) ? S.ui.hFac : fac[0].id, ids = new Set(L.allocations.filter(a => a.faculty_id === f).map(a => a.id));
  const rows = (S.data.allTT || []).filter(r => ids.has(r.class_subject_id));
  return `${pageHead("Faculty timetable", `${rows.length} teaching hours per Day Order cycle`)}
  <section class="card stack"><div class="field" style="max-width:360px"><label for="h-fac">Faculty member</label><select class="input" id="h-fac" data-ui="hFac">${fac.map(p => `<option value="${p.id}" ${p.id === f ? "selected" : ""}>${esc(p.full_name)}</option>`).join("")}</select></div>
  ${rows.length ? ttGrid(rows, (n, p) => { const r = rows.find(x => x.day_order === n && x.period === p + 1); const cs = r && byId(L.allocations, r.class_subject_id); return cs ? `<div class="tt-cell"><b>${esc(subjectOf(cs)?.name || "")}</b><span>${esc(sectionLabel(cs.section_id))}</span></div>` : `<div class="tt-cell free">–</div>`; }) : empty("No timetable hours for this faculty member yet.")}</section>`;
};

/* ---------- HOD: department notices ---------- */
LOAD.hod.deptnotices = () => need(["notices"]);
VIEWS.hod.deptnotices = () => {
  const list = (S.data.notices || []).filter(n => n.department_id === S.me.department_id);
  return `${pageHead("Department notices", `Visible to students and staff of ${esc(deptName(S.me.department_id))}`)}
  <div class="grid g-main">${card("Published", list.length ? `<div class="list">${list.map(n => `<div class="row between" style="flex-wrap:nowrap"><div style="min-width:0"><b>${esc(n.title)}</b><div class="muted" style="font-size:.78rem">${fmtDate(istDay(n.published_at))} · ${esc(n.audience)}</div></div><button class="btn btn-ghost btn-sm" data-act="del-notice" data-id="${n.id}" aria-label="Delete">${icon("trash", "sm")}</button></div>`).join("")}</div>` : empty("No department notices yet."))}
  ${card("Post a notice", `<form id="dn-form" data-form="deptnotice" novalidate class="stack">
    ${fld({ n: "title", l: "Title", req: true, attrs: 'minlength="5" maxlength="160"' })}
    ${fld({ n: "audience", l: "Audience", req: true, opts: ["All department", "Students", "Faculty"] })}
    ${fld({ n: "body", l: "Message", type: "textarea", req: true, attrs: 'minlength="10"' })}
    <button class="btn btn-primary" type="submit" ${S.me.department_id ? "" : "disabled"}>${icon("send", "sm")} Publish</button></form>`)}</div>`;
};
FORM.deptnotice = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("announcements").insert({ title: v.title, body: v.body, category: "department", department_id: S.me.department_id, audience: v.audience, issued_by: `HOD, ${deptName(S.me.department_id)}`, published_by: S.me.id })); } finally { done(); } toast("Notice published"); refresh(); };
ACT["del-notice"] = t => confirmBox("Delete this notice?", "It will be removed for everyone.", "Delete", async () => { await q(sb.from("announcements").delete().eq("id", t.dataset.id)); toast("Notice deleted", "info"); refresh(); });

/* =====================================================================
   ADMIN
   ===================================================================== */
const reloadLookups = async () => { await loadLookups(); };
const pwField = p => `<div class="field full" data-f="login_password"><label for="f-login_password">${p.auth_user_id ? "New password <span class=\"faint\">(leave empty to keep the current one)</span>" : "Password for sign-in"}</label><div class="row" style="flex-wrap:nowrap"><input class="input" id="f-login_password" name="login_password" type="text" minlength="8" autocomplete="off" placeholder="At least 8 characters"><button type="button" class="btn btn-ghost" data-act="pw-gen-field">Generate</button></div><span class="hint">${p.auth_user_id ? "This person can already sign in." : "They sign in with the email above and this password. No activation step."}</span><span class="msg"></span></div>`;
ACT["pw-gen-field"] = () => { const i = $("#f-login_password"); if (i) { i.value = strongPw(); i.focus(); i.select(); } };
async function afterPw(id, v, kind) {
  let res;
  try { res = await q(sb.rpc("admin_set_password", { p_person: id, p_password: v.login_password })); }
  catch (e) { closeModal(); toast(`Saved, but the password was not set: ${errMsg(e)}`, "bad"); kind === "staff" ? rerender() : refresh(); return; }
  await reloadLookups(); S.data.students = null;
  showCreds(v.full_name, v.email.toLowerCase(), v.login_password, res);
  refresh();
}
function showCreds(name, email, pw, res) {
  openModal({ title: "Login ready", body: `<div class="alert ok">${icon("ok")}<div><b>${res === "created" ? "Sign-in account created" : "Password updated"}</b><p>${esc(name || "")} can sign in now.</p></div></div>
    <div class="cred"><div><span class="eyebrow">Email</span><b>${esc(email)}</b></div><div><span class="eyebrow">Password</span><b class="mono">${esc(pw)}</b></div></div>`,
    foot: `<button class="btn btn-ghost" data-act="copy-cred" data-t="${esc(`Tagore Connect login\nEmail: ${email}\nPassword: ${pw}\n${location.origin + location.pathname}`)}">${icon("clip", "sm")} Copy</button><button class="btn btn-primary" data-act="close-modal">Done</button>` });
}
const deptOpts = () => L.departments.map(d => [d.id, `${d.name} (${d.code})`]);
const courseOpts = () => L.courses.map(c => [c.id, `${c.name} (${c.code})`]);
const secOpts = () => L.sections.filter(s => secInScope(s.id)).map(s => [s.id, sectionLabel(s)]);
const NON_TEACH = ["HK", "SEC", "ELEC", "ATT", "ACC", "ASST", "MGR"]; // non-teaching departments: never offered as a teacher
const teacherOpts = () => L.staff.filter(p => ["faculty", "hod"].includes(p.role) && p.is_active && !NON_TEACH.includes(byId(L.departments, p.department_id)?.code)).map(p => [p.id, `${p.full_name}${p.department_id ? " · " + (byId(L.departments, p.department_id)?.code || "") : ""}`]);
const searchBox = ph => `<div class="field" style="flex:1;max-width:300px;min-width:180px"><input class="input" id="crud-search" placeholder="${esc(ph)}" value="${esc(S.ui.crudQ || "")}" aria-label="${esc(ph)}"></div>`;
const actBtns = (kind, id) => `<div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn-ghost btn-sm" data-act="crud-edit" data-kind="${kind}" data-id="${id}" aria-label="Edit">${icon("pencil", "sm")}</button><button class="btn btn-ghost btn-sm" data-act="crud-del" data-kind="${kind}" data-id="${id}" aria-label="Delete">${icon("trash", "sm")}</button></div>`;

/* ---------- Generic CRUD for reference tables ---------- */
const CRUD = {
  departments: { table: "departments", title: "department", rows: () => L.departments, reload: true,
    fields: r => fld({ n: "code", l: "Code", req: true, val: r.code || "", ph: "e.g. CS", hint: "2–8 capital letters", attrs: 'data-pattern="^[A-Z]{2,8}$" data-msg="Use 2–8 capital letters." style="text-transform:uppercase"' }) + fld({ n: "name", l: "Department name", req: true, val: r.name || "", ph: "e.g. Computer Science", attrs: 'minlength="3"' }) + fld({ n: "hod_id", l: "Head of Department (optional)", val: r.hod_id || "", blank: "— No HOD —", opts: L.staff.filter(p => ["hod", "faculty"].includes(p.role) && p.is_active).map(p => [p.id, `${p.full_name} · ${ROLE_LABEL[p.role]}`]), hint: "Choose “— No HOD —” to remove the current HOD. Adding a staff member with the role HOD also sets it automatically.", full: true }),
    toRow: v => ({ code: v.code.toUpperCase(), name: v.name, hod_id: v.hod_id || null }),
    after: async (v, id, before) => { const prev = before?.hod_id; if (prev && prev !== v.hod_id) await demoteHod(prev, id); if (v.hod_id) { const p = byId(L.staff, v.hod_id); if (p && (p.role !== "hod" || p.department_id !== id)) await q(sb.from("people").update({ role: "hod", department_id: id }).eq("id", v.hod_id)); } } },
  courses: { table: "courses", title: "course", rows: () => L.courses, reload: true,
    fields: r => fld({ n: "code", l: "Short code", req: true, val: r.code || "", ph: "e.g. BSC-CS", attrs: 'maxlength="16"' }) + fld({ n: "name", l: "Programme name", req: true, val: r.name || "", ph: "e.g. B.Sc. Computer Science" }) + fld({ n: "department_id", l: "Department", req: true, val: r.department_id || "", opts: deptOpts() }) + fld({ n: "duration_years", l: "Duration (years)", type: "number", req: true, val: r.duration_years || 3, attrs: 'min="1" max="6"' }),
    toRow: v => ({ code: v.code.toUpperCase(), name: v.name, department_id: v.department_id, duration_years: Number(v.duration_years) }) },
  sections: { table: "class_sections", title: "class", rows: () => L.sections, reload: true,
    fields: r => fld({ n: "course_id", l: "Course", req: true, val: r.course_id || "", opts: courseOpts(), full: true }) + fld({ n: "year", l: "Year", req: true, val: r.year || "", opts: [[1, "I year"], [2, "II year"], [3, "III year"], [4, "IV year"], [5, "V year"]] }) + fld({ n: "section", l: "Section", val: r.id ? (r.section || "") : "", ph: "None", hint: "Leave blank if this class has no sections. Use A, B… only when the year is split.", attrs: 'maxlength="1" data-pattern="^[A-Za-z]$" data-msg="One letter, e.g. A — or leave blank." style="text-transform:uppercase"' }) + fld({ n: "advisor_id", l: "Class advisor", val: r.advisor_id || "", opts: teacherOpts(), hint: "Reviews leave requests of this class." }) + fld({ n: "room", l: "Room", val: r.room || "", ph: "e.g. B-204" }),
    toRow: v => ({ course_id: v.course_id, year: Number(v.year), section: String(v.section || "").trim().toUpperCase(), advisor_id: v.advisor_id || null, room: v.room || null }) },
  subjects: { table: "subjects", title: "subject", rows: () => L.subjects, reload: true,
    fields: r => fld({ n: "code", l: "Subject code", req: true, val: r.code || "", ph: "e.g. 24UCS301" }) + fld({ n: "name", l: "Subject name", req: true, val: r.name || "" }) + fld({ n: "course_id", l: "Course", req: true, val: r.course_id || "", opts: courseOpts() }) + fld({ n: "semester", l: "Semester", type: "number", req: true, val: r.semester || "", attrs: 'min="1" max="12"' }) + fld({ n: "subject_type", l: "Type", req: true, val: r.subject_type || "Core", opts: ["Core", "Allied", "Language", "Elective", "Practical", "Skill Enhancement"] }),
    toRow: v => ({ code: v.code.toUpperCase(), name: v.name, course_id: v.course_id, semester: Number(v.semester), subject_type: v.subject_type }) },
  allocations: { table: "class_subjects", title: "teaching allocation", rows: () => L.allocations, reload: true,
    fields: r => fld({ n: "section_id", l: "Class", req: true, val: r.section_id || "", opts: secOpts() }) + fld({ n: "subject_id", l: "Subject", req: true, val: r.subject_id || "", opts: L.subjects.map(s => [s.id, `${s.code} – ${s.name} (${byId(L.courses, s.course_id)?.code || ""}, Sem ${s.semester})`]) }) + fld({ n: "faculty_id", l: "Faculty", req: true, val: r.faculty_id || "", opts: teacherOpts(), full: true }) + fld({ n: "co_faculty_id", l: "Second staff member (optional)", val: (r.co || [])[0] || "", opts: [["", "None"], ...teacherOpts()], full: true, hint: "Use this when two staff members handle the same subject in this class, for example two batches of a practical. Both can mark attendance and enter marks." }),
    after: async (v, id) => { await q(sb.from("class_subject_staff").delete().eq("class_subject_id", id)); if (v.co_faculty_id) await q(sb.from("class_subject_staff").insert({ class_subject_id: id, faculty_id: v.co_faculty_id })); },
    check: v => { const sec = byId(L.sections, v.section_id), sub = byId(L.subjects, v.subject_id); if (sec && sub && sec.course_id !== sub.course_id) throw new Error("This subject belongs to a different course than the class."); if (v.co_faculty_id && v.co_faculty_id === v.faculty_id) throw new Error("Choose two different staff members."); },
    toRow: v => ({ section_id: v.section_id, subject_id: v.subject_id, faculty_id: v.faculty_id }) },
  exams: { table: "exams", title: "exam", rows: () => S.data.exams || [],
    fields: r => fld({ n: "exam_type", l: "Exam", req: true, val: r.exam_type || "", opts: ["CIA", "Model", "University", "Practical"] }) + fld({ n: "subject_id", l: "Subject", req: true, val: r.subject_id || "", opts: L.subjects.map(s => [s.id, `${s.code} – ${s.name} (${byId(L.courses, s.course_id)?.code || ""})`]) }) + fld({ n: "exam_date", l: "Date", type: "date", req: true, val: r.exam_date || "" }) + fld({ n: "session", l: "Session", req: true, val: r.session || "FN", opts: [["FN", "Forenoon"], ["AN", "Afternoon"]] }) + fld({ n: "hall", l: "Hall", val: r.hall || "" }),
    toRow: v => ({ exam_type: v.exam_type, subject_id: v.subject_id, exam_date: v.exam_date, session: v.session, hall: v.hall || null }) },
  events: { table: "events", title: "event", rows: () => S.data.events || [],
    fields: r => fld({ n: "title", l: "Title", val: r.title || "", full: true }) + fld({ n: "category", l: "Category", val: r.category || "", opts: ["Cultural", "NSS", "Sports", "Technical", "Academic"] }) + fld({ n: "venue", l: "Venue", val: r.venue || "" }) + fld({ n: "event_date", l: "Event date", type: "date", val: r.event_date || "" }) + fld({ n: "registration_deadline", l: "Registration closes", type: "date", val: r.registration_deadline || "" }) + fld({ n: "capacity", l: "Seats", type: "number", val: r.capacity && r.capacity < 100000 ? r.capacity : "", ph: "Leave empty for no limit", attrs: 'min="1"' }) + fld({ n: "description", l: "Description", type: "textarea", val: r.description || "", full: true }),
    check: v => { if (v.registration_deadline && v.event_date && v.registration_deadline > v.event_date) throw new Error("Registration must close on or before the event date."); },
    toRow: v => { const d = v.event_date || TODAY; return { title: (v.title || "").trim() || "College Event", category: v.category || "Academic", venue: (v.venue || "").trim(), event_date: d, registration_deadline: v.registration_deadline || d, capacity: Number(v.capacity) > 0 ? Number(v.capacity) : 100000, description: (v.description || "").trim() }; } },
};
function crudModal(kind, id) {
  const c = CRUD[kind], r = id ? c.rows().find(x => x.id === id) || {} : {};
  openModal({ title: `${id ? "Edit" : "Add"} ${c.title}`, body: `<form id="crud-form" data-form="crud" novalidate class="form-grid"><input type="hidden" name="_kind" value="${kind}"><input type="hidden" name="_id" value="${id || ""}">${c.fields(r)}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="crud-form" data-busy="Saving…">Save</button>`, wide: kind === "events" });
}
ACT["crud-new"] = t => crudModal(t.dataset.kind);
ACT["crud-edit"] = t => crudModal(t.dataset.kind, t.dataset.id);
ACT["crud-del"] = t => { const c = CRUD[t.dataset.kind]; confirmBox(`Delete this ${c.title}?`, "This cannot be undone.", "Delete", async () => { await q(sb.from(c.table).delete().eq("id", t.dataset.id)); if (c.reload) await reloadLookups(); toast("Deleted", "info"); await refresh(); }); };
FORM.crud = async (v, btn) => {
  const c = CRUD[v._kind]; if (c.check) c.check(v);
  const row = c.toRow(v), done = await busyBtn(btn);
  const before = v._id ? { ...(c.rows().find(r => r.id === v._id) || {}) } : null;
  try { let id = v._id; if (id) await q(sb.from(c.table).update(row).eq("id", id)); else id = (await q(sb.from(c.table).insert(row).select("id").single())).id; if (c.after) await c.after(v, id, before); if (c.reload) await reloadLookups(); } finally { done(); }
  closeModal(); toast(`${c.title[0].toUpperCase() + c.title.slice(1)} saved`); await refresh();
};
function crudPage(kind, title, sub, heads, rowFn, searchText, emptyMsg, extra = "") {
  const qq = (S.ui.crudQ || "").toLowerCase(), all = CRUD[kind].rows(), list = all.filter(r => !qq || searchText(r).toLowerCase().includes(qq));
  return `${pageHead(title, sub, `<button class="btn btn-primary" data-act="crud-new" data-kind="${kind}">${icon("plus", "sm")} Add ${CRUD[kind].title}</button>`)}${extra}
  <section class="card stack">${all.length > 6 ? `<div class="row">${searchBox("Search")}</div>` : ""}${table([...heads, ""], list.map(r => `<tr>${rowFn(r)}<td class="r">${actBtns(kind, r.id)}</td></tr>`), all.length ? "No matches." : emptyMsg)}</section>`;
}

/* ---------- Dashboard ---------- */
LOAD.admin.dashboard = () => need(["counts", "classAtt"]);
VIEWS.admin.dashboard = () => {
  const c = S.data.counts || {}, staff = (c.faculty || 0) + (c.hod || 0);
  const steps = [["settings-page", "College settings", true], ["departments", "Add departments", L.departments.length > 0], ["courses", "Add courses (programmes)", L.courses.length > 0], ["sections", "Add classes (year and section)", L.sections.length > 0], ["subjects", "Add subjects", L.subjects.length > 0], ["staff", "Add HODs and faculty", staff > 0], ["students", "Add students (one by one or CSV import)", (c.student || 0) > 0], ["allocations", "Allocate subjects to faculty", L.allocations.length > 0], ["timetables", "Build the Day Order timetable", (c.tt || 0) > 0]];
  const doneN = steps.filter(s => s[2]).length;
  const ca = S.data.classAtt || [], A = ca.reduce((s, x) => s + Number(x.attended || 0), 0), T = ca.reduce((s, x) => s + Number(x.conducted || 0), 0);
  const byDept = L.departments.map(d => { const rows = ca.filter(x => deptOfSection(byId(L.allocations, x.class_subject_id)?.section_id) === d.id); const a = rows.reduce((s, x) => s + Number(x.attended || 0), 0), t = rows.reduce((s, x) => s + Number(x.conducted || 0), 0); return [d.code, t ? pct(a, t) : 0, t && pct(a, t) < minAtt() ? "bar-w" : "bar-r", t]; }).filter(x => x[3]);
  const hr = new Date().getHours(), greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening", tdoA = dayOrderFor(new Date());
  return `<section class="hero hero-admin"><div class="eyebrow" style="color:#7DD3FC">${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} · ${tdoA ? `Day Order ${ROMAN[tdoA]}` : "Holiday"} · Academic year ${esc(S.settings.academic_year.replace("-", "–"))}</div>
    <h1 style="margin-top:6px">${greet}, ${esc(firstName(S.me.full_name))}</h1><div class="meta"><span>Administrator</span><span>${esc(S.settings.college_name)}</span></div>
    <div class="quick"><a href="#bulk">${icon("upload")}Excel upload</a><a href="#passwords">${icon("shield")}Passwords</a><a href="#staff">${icon("users")}Staff</a><a href="#students">${icon("cap")}Students</a></div></section>
  <div class="grid g4">${stat("Students", c.student || 0, "", "cap", "")}${stat("Faculty", c.faculty || 0, `${c.hod || 0} HOD${c.hod === 1 ? "" : "s"}`, "shield", "")}${stat("Departments", L.departments.length, `${L.courses.length} courses · ${L.sections.length} classes`, "building", "")}${stat("Overall attendance", T ? pct(A, T) + "%" : "–", T ? "All classes" : "No classes marked yet", "chart", T ? toneAtt(pct(A, T)) : "")}</div>
  <div class="grid g-main">
    ${card(`Getting started · ${doneN} of ${steps.length} done`, `${bar(pct(doneN, steps.length), "ok")}<div class="list" style="margin-top:12px">${steps.map(([r, l, ok], i) => `<a href="#${r}" class="row between" style="text-decoration:none;color:inherit"><span class="row" style="flex-wrap:nowrap"><span class="badge ${ok ? "ok" : "plain"}" style="min-width:26px;justify-content:center">${ok ? "✓" : i + 1}</span><b style="font-weight:${ok ? 500 : 700}">${l}</b></span>${icon("right", "sm")}</a>`).join("")}</div>`)}
    ${card("Attendance by department", byDept.length ? barChart(byDept, { threshold: minAtt() }) : empty("Charts appear once faculty start marking attendance."))}
  </div>
  <div class="alert info">${icon("info")}<div><b>How people sign in</b><p>When you add a person (staff or student), type their email and a password. They sign in straight away with that email and password. You can change either one at any time from Staff, Students or <a class="link" href="#passwords">Passwords &amp; Logins</a>.</p></div></div>`;
};

/* ---------- Settings ---------- */
VIEWS.admin["settings-page"] = () => `${pageHead("College settings", "Name, academic year, Day Order calendar and attendance rule.")}
  <section class="card stack">${settingsForm(S.settings)}<div class="row" style="justify-content:flex-end"><button class="btn btn-primary" type="submit" form="settings-form" data-busy="Saving…">Save settings</button></div></section>
  <div class="alert info">${icon("info")}<div><p>Today is <b>${todayDO() ? `Day Order ${ROMAN[todayDO()]}` : "not a working day"}</b> according to these settings.</p></div></div>`;

/* ---------- Reference pages ---------- */
async function demoteHod(pid, deptId) {
  const p = byId(L.staff, pid);
  const stillHod = L.departments.some(d => d.id !== deptId && d.hod_id === pid);
  if (p && p.role === "hod" && !stillHod) await q(sb.from("people").update({ role: "faculty" }).eq("id", pid));
}
ACT["hod-remove"] = t => { const d = byId(L.departments, t.dataset.id); if (!d || !d.hod_id) return; const pid = d.hod_id; confirmBox("Remove HOD?", `${esc(staffName(pid))} will no longer be Head of ${esc(d.name)}. They stay in the college as Faculty and can still sign in.`, "Remove HOD", async () => { await q(sb.from("departments").update({ hod_id: null }).eq("id", d.id)); await demoteHod(pid, d.id); await reloadLookups(); toast("HOD removed", "info"); await refresh(); }); };
VIEWS.admin.departments = () => crudPage("departments", "Departments", `${L.departments.length} departments`, ["Code", "Name", "HOD", ">Courses"], d => `<td class="mono"><b>${esc(d.code)}</b></td><td>${esc(d.name)}</td><td>${d.hod_id ? `${esc(staffName(d.hod_id))} <button class="btn btn-ghost btn-sm hod-x" data-act="hod-remove" data-id="${d.id}" title="Remove HOD">Remove</button>` : '<span class="faint">Not set</span>'}</td><td class="r num">${L.courses.filter(c => c.department_id === d.id).length}</td>`, d => d.code + d.name, "No departments yet. Add your first department, e.g. Computer Science (CS).");
VIEWS.admin.courses = () => crudPage("courses", "Courses", "Programmes offered, e.g. B.Sc. Computer Science, B.Com.", ["Code", "Programme", "Department", ">Years", ">Classes"], c => `<td class="mono"><b>${esc(c.code)}</b></td><td>${esc(c.name)}</td><td>${esc(deptName(c.department_id))}</td><td class="r num">${c.duration_years}</td><td class="r num">${L.sections.filter(s => s.course_id === c.id).length}</td>`, c => c.code + c.name, L.departments.length ? "No courses yet." : "Add a department first, then courses.");
VIEWS.admin.sections = () => crudPage("sections", "Classes", "Each class is a course + year, with an optional section — e.g. I BCOM, or II BSC-CS – A when a year is split.", ["Class", "Course", "Advisor", "Room"], s => `<td><b>${esc(sectionLabel(s))}</b></td><td>${esc(courseOf(s)?.name || "")}</td><td>${s.advisor_id ? esc(staffName(s.advisor_id)) : '<span class="faint">Not set</span>'}</td><td>${esc(s.room || "")}</td>`, s => sectionLabel(s), L.courses.length ? "No classes yet." : "Add a course first, then classes.");
VIEWS.admin.subjects = () => crudPage("subjects", "Subjects", `${L.subjects.length} subjects`, ["Code", "Subject", "Course", ">Sem", "Type"], s => `<td class="mono"><b>${esc(s.code)}</b></td><td>${esc(s.name)}</td><td>${esc(byId(L.courses, s.course_id)?.code || "")}</td><td class="r num">${s.semester}</td><td>${badge(s.subject_type, "info")}</td>`, s => s.code + s.name, L.courses.length ? "No subjects yet." : "Add a course first, then subjects.");
VIEWS.admin.allocations = () => crudPage("allocations", "Teaching allocation", "Which faculty member teaches which subject to which class. This drives timetables, attendance and marks.", ["Class", "Subject", "Faculty"], a => `<td><b>${esc(sectionLabel(a.section_id))}</b></td><td>${esc(subjectOf(a)?.name || "")}<div class="faint mono" style="font-size:.74rem">${esc(subjectOf(a)?.code || "")}</div></td><td>${esc(staffName(a.faculty_id))}</td>`, a => csLabel(a) + staffName(a.faculty_id), L.sections.length && L.subjects.length && teacherOpts().length ? "No allocations yet." : "Add classes, subjects and faculty first.");
LOAD.admin.exams = () => need(["exams"]);
VIEWS.admin.exams = () => crudPage("exams", "Examinations", "Students see exams for their own course.", ["Date", "Exam", "Subject", "Session", "Hall"], e => { const s = byId(L.subjects, e.subject_id); return `<td class="num"><b>${fmtDate(e.exam_date)}</b></td><td>${badge(e.exam_type, e.exam_type === "University" ? "navy" : "info")}</td><td>${esc(s?.name || "")}<div class="faint" style="font-size:.74rem">${esc(byId(L.courses, s?.course_id)?.code || "")} · Sem ${s?.semester || ""}</div></td><td>${e.session}</td><td>${esc(e.hall || "")}</td>`; }, e => (byId(L.subjects, e.subject_id)?.name || "") + e.exam_type, "No exams scheduled yet.");
LOAD.admin.events = () => need(["events", "seats"]);
VIEWS.admin.events = () => crudPage("events", "Events", "Students register from their Events page.", ["Date", "Event", "Category", ">Registered", ""], e => `<td class="num"><b>${fmtDate(e.event_date)}</b></td><td><b>${esc(e.title)}</b><div class="faint" style="font-size:.74rem">${e.venue ? esc(e.venue) + " · " : ""}${e.registration_deadline ? "closes " + fmtShort(e.registration_deadline) : "no deadline"}</div></td><td>${badge(e.category, EV_TONE[e.category])}</td><td class="r num">${S.data.seats?.[e.id] || 0}${e.capacity >= 100000 ? "" : " / " + e.capacity}</td><td><button class="btn btn-ghost btn-sm" data-act="ev-list" data-id="${e.id}">List</button></td>`, e => e.title, "No events yet.");
ACT["ev-list"] = async t => {
  const e = S.data.events.find(x => x.id === t.dataset.id);
  openModal({ title: "Registrations · " + esc(e.title), body: `<div class="row" style="justify-content:center;padding:20px"><span class="spin"></span></div>`, wide: true });
  try {
    const rows = await q(sb.from("event_registrations").select("details,created_at,student:people(full_name,email,student_profiles(register_no,section_id))").eq("event_id", e.id));
    S.data.evList = rows.map(r => { const p = one(r.student), sp = one(p?.student_profiles); return [sp?.register_no || "", p?.full_name || "", sectionLabel(sp?.section_id), r.details || ""]; });
    $("#modal-root .modal-b").innerHTML = table(["Register No.", "Name", "Class", "Details"], S.data.evList.map(r => `<tr><td class="mono">${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`), "No registrations yet.") + (rows.length ? `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn btn-ghost" data-act="ev-csv" data-name="${esc(e.title)}">${icon("download", "sm")} Download CSV</button></div>` : "");
  } catch (err) { $("#modal-root .modal-b").innerHTML = errorState(err); }
};
ACT["ev-csv"] = t => downloadText(`registrations-${safeName(t.dataset.name)}.csv`, toCSV([["Register No", "Name", "Class", "Details"], ...S.data.evList]));

/* ---------- Staff ---------- */
const ROLE_LABEL = { faculty: "Faculty", hod: "HOD", admin: "Admin", principal: "Principal", super_admin: "Super admin", student: "Student", office: "Office", security: "Gate Security" };
const PRIV = ["admin", "principal", "super_admin"], isSuper = () => S.me?.realRole === "super_admin";
const privBlock = id => { const p = byId(L.staff, id); if (p && PRIV.includes(p.role) && p.id !== S.me.id && !isSuper()) { toast("Only the Super admin can change Admin, Principal and Super admin accounts.", "info"); return true; } return false; };
VIEWS.admin.staff = () => {
  const qq = (S.ui.crudQ || "").toLowerCase(), list = L.staff.filter(p => !qq || (p.full_name + p.email + (byId(L.fprofiles, p.id)?.employee_id || "")).toLowerCase().includes(qq));
  return `${pageHead("Staff", "HODs, faculty and administrators. Set each person's sign-in email and password here.", `<a class="btn btn-ghost" href="#bulk" data-act="ui-go" data-k="bulkTab" data-v="staff">${icon("upload", "sm")} Excel upload</a><a class="btn btn-ghost" href="#passwords">${icon("shield", "sm")} Passwords</a><button class="btn btn-primary" data-act="staff-edit">${icon("plus", "sm")} Add staff member</button>`)}
  ${!L.departments.length ? `<div class="alert info">${icon("info")}<div><p><b>No departments yet.</b> When you add a HOD or faculty member, choose <b>+ Add a new department…</b> in the Department box to create one on the spot, or <a class="link" href="#departments">add departments first</a>.</p></div></div>` : ""}
  <section class="card stack"><div class="row">${searchBox("Search name, email or employee ID")}</div>
  ${selToolbar("staff", list.filter(p => p.id !== S.me.id && !PRIV.includes(p.role)).map(p => p.id), L.staff.length)}
  ${table(["Name", "Role", "Department", "Employee ID", "Account", ""], list.map(p => { const fp = byId(L.fprofiles, p.id); return `<tr style="${p.is_active ? "" : "opacity:.55"}"><td>${p.id !== S.me.id && !PRIV.includes(p.role) ? selBox("staff", p.id) : ""}<b>${esc(p.full_name)}</b><div class="faint" style="font-size:.74rem">${p.email ? esc(p.email) : '<span style="color:var(--warn)">No email yet</span>'}${fp ? " · " + esc(fp.designation) : ""}</div></td><td>${badge((p.role === "office" && p.permissions?._title) || ROLE_LABEL[p.role], PRIV.includes(p.role) ? "navy" : p.role === "hod" ? "warn" : "info")}</td><td>${esc(deptName(p.department_id))}</td><td class="mono">${esc(fp?.employee_id || "")}</td><td>${!p.is_active ? sbadge("Disabled") : p.auth_user_id ? badge("Can sign in", "ok") : !p.email ? badge("Needs email", "warn") : badge("No password yet", "warn")}</td><td class="r">${p.id === S.me.id ? '<span class="faint">You</span>' : `<div class="row" style="justify-content:flex-end;flex-wrap:nowrap">${p.is_active ? `<button class="btn btn-ghost btn-sm" data-act="pw-one" data-id="${p.id}" aria-label="Set password" title="Set password">${icon("shield", "sm")}</button>` : ""}<button class="btn btn-ghost btn-sm" data-act="staff-view" data-id="${p.id}" aria-label="View profile" title="View profile">${icon("eye", "sm")}</button><button class="btn btn-ghost btn-sm" data-act="staff-edit" data-id="${p.id}" aria-label="Edit">${icon("pencil", "sm")}</button><button class="btn btn-ghost btn-sm del-btn" data-act="person-del" data-id="${p.id}" aria-label="Delete" title="Delete">${icon("trash", "sm")}</button></div>`}</td></tr>`; }), "No staff yet.")}</section>`;
};
ACT["person-del"] = t => { const p = byId(L.staff, t.dataset.id); if (!p || privBlock(p.id)) return; const hodOf = L.departments.filter(d => d.hod_id === p.id).map(d => d.name);
  confirmBox(`Delete ${esc(p.full_name)}?`, `This removes ${ROLE_LABEL[p.role] === "HOD" ? "this HOD" : "this staff member"} and their sign-in account permanently.${hodOf.length ? ` They will also be removed as Head of ${esc(hodOf.join(", "))}.` : ""} Classes they teach or advise will show “Not assigned”; attendance and marks they entered are kept. To keep the person but stop sign-in, edit them and set the account to Disabled instead.`, "Delete permanently", async () => { await q(sb.rpc("admin_delete_person", { p_person: p.id })); await reloadLookups(); toast(`${p.full_name} deleted`, "info"); await refresh(); }); };
ACT["staff-edit"] = t => {
  if (t.dataset.id && privBlock(t.dataset.id)) return;
  const p = t.dataset.id ? byId(L.staff, t.dataset.id) : {}, fp = p.id ? byId(L.fprofiles, p.id) || {} : {};
  openModal({ title: p.id ? "Edit staff member" : "Add staff member", wide: true, body: `<form id="staff-form" data-form="staff" novalidate class="form-grid"><input type="hidden" name="id" value="${p.id || ""}">
    ${fld({ n: "full_name", l: "Full name", req: true, val: p.full_name || "", ph: "e.g. Dr. R. Lakshmi", attrs: 'minlength="2"' })}
    ${fld({ n: "email", l: "Email (used to sign in)", type: "email", req: false, val: p.email || "", hint: p.auth_user_id ? "Changing it also changes the email they sign in with." : "Needed to sign in. You can add it later." })}
    ${pwField(p)}
    ${fld({ n: "role", l: "Role", req: true, val: p.role || "faculty", opts: [["faculty", "Faculty"], ["hod", "Head of Department (HOD)"], ...(isSuper() ? [["admin", "Admin"], ["principal", "Principal"], ["super_admin", "Super admin"]] : PRIV.includes(p.role) ? [[p.role, ROLE_LABEL[p.role]]] : []), ["office", "Office staff (Accounts, Librarian, Lab, Stores, Placement…)"], ["security", "Gate security (visitors and gate passes only)"]], attrs: 'data-rolesel="1"' })}
    <div class="field full" id="perm-box" ${["office", "faculty", "hod"].includes(p.role || "faculty") ? "" : "hidden"}><div class="note-box"><b>What can this person open?</b><span class="hint">Pick the extra pages this person can open, on top of what their role already has. An Office user sees only the pages you allow. "View only" hides every add, edit and delete button.</span><div class="stack" style="margin-top:10px"><div class="perm-row" id="title-row" ${p.role === "office" ? "" : "hidden"}><div><b>Job title</b><small>Picking a title fills in the usual pages. You can still change them.</small></div><select class="input" name="office_title" data-titlesel="1" aria-label="Job title">${[["", "Choose…"], ...OFFICE_PRESETS.map(x => [x[0], x[0]])].map(([k, l]) => `<option value="${esc(k)}" ${(p.permissions?._title || "") === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>${OFFICE_MODULES.map(m => { const cur = p.permissions?.[m.key] || ""; return `<div class="perm-row"><div><label style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" name="perm_${m.key}" data-permchk="${m.key}" ${cur ? "checked" : ""}><b>${m.label}</b></label><small>${m.desc}</small></div>${m.viewOnly || m.grant ? `<span class="faint" style="font-size:.78rem">${m.onLabel || "View only"}</span>` : `<label style="display:flex;gap:6px;align-items:center;font-size:.82rem;white-space:nowrap"><input type="checkbox" name="permfull_${m.key}" ${cur === "manage" ? "checked" : ""} ${cur ? "" : "disabled"}>Can add / change</label>`}</div>`; }).join("")}</div></div></div>
    <div class="field full" id="own-box" ${["faculty", "hod", "office", "security"].includes(p.role || "faculty") ? "" : "hidden"}><div class="note-box"><b>Pages in this person's own menu</b><span class="hint">Tick the pages this person sees after signing in. Untick to hide one.</span><div class="stack" style="margin-top:8px">${OWN_PAGES.map(([k, l, d]) => `<label class="check"><input type="checkbox" name="own_${k}" data-own="1" ${((Array.isArray(p.permissions?._own) ? p.permissions._own : OWN_DEFAULT[p.role || "faculty"] || []).includes(k)) ? "checked" : ""}> <span><b>${l}</b> <span class="muted">· ${d}</span></span></label>`).join("")}</div></div></div>
    <div class="field full" id="scope-box" ${p.role === "office" ? "" : "hidden"}><div class="note-box"><b>Which departments does this person handle?</b><span class="hint">Used for student attendance, internal marks and the student list. Tick none to allow every department.</span><div class="stack" style="margin-top:8px">${L.departments.map(d => `<label class="check"><input type="checkbox" name="scope_${d.id}" ${(p.permissions?._depts || []).includes(d.id) ? "checked" : ""}> ${esc(d.name)}</label>`).join("") || '<span class="muted">No departments yet.</span>'}</div></div></div>
    ${fld({ n: "department_id", l: "Department", val: p.department_id || (L.departments.length ? "" : "__new"), opts: [...deptOpts(), ["__new", "+ Add a new department…"]], hint: "Required for HOD and faculty.", attrs: 'data-newdept="1"' })}
    <div class="field full" id="newdept" ${p.department_id || L.departments.length ? "hidden" : ""}><div class="note-box"><b>New department</b><span class="hint">It is created when you click Save.</span><div class="form-grid" style="margin-top:8px">
      ${fld({ n: "new_dept_code", l: "Department code", ph: "e.g. CS", hint: "2–8 capital letters", attrs: 'maxlength="8" style="text-transform:uppercase"' })}
      ${fld({ n: "new_dept_name", l: "Department name", ph: "e.g. Computer Science" })}</div></div></div>
    ${fld({ n: "employee_id", l: "Employee ID", val: fp.employee_id || "", hint: "Required for HOD and faculty." })}
    ${fld({ n: "designation", l: "Designation", val: fp.designation || "", ph: "e.g. Assistant Professor" })}
    ${fld({ n: "phone", l: "Mobile", val: p.phone || "", attrs: 'inputmode="numeric" maxlength="10" data-pattern="^[6-9]\\d{9}$" data-msg="Enter a 10-digit Indian mobile number."' })}
    ${p.id ? fld({ n: "is_active", l: "Status", val: p.is_active === false ? "0" : "1", opts: [["1", "Active"], ["0", "Disabled (cannot sign in)"]] }) : ""}
  </form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="staff-form" data-busy="Saving…">Save</button>` });
};
document.addEventListener("change", e => { if (e.target.dataset?.rolesel) { const bx = document.getElementById("perm-box"); if (bx) bx.hidden = !["office", "faculty", "hod"].includes(e.target.value); const tr = document.getElementById("title-row"); if (tr) tr.hidden = e.target.value !== "office"; const sb2 = document.getElementById("scope-box"); if (sb2) sb2.hidden = e.target.value !== "office"; const ob = document.getElementById("own-box"); if (ob) { ob.hidden = !["faculty", "hod", "office", "security"].includes(e.target.value); const d = OWN_DEFAULT[e.target.value] || []; ob.querySelectorAll("input[data-own]").forEach(i => { i.checked = d.includes(i.name.slice(4)); }); } if (bx && e.target.value === "security") bx.hidden = true; } if (e.target.dataset?.newdept) { const box = document.getElementById("newdept"); if (box) box.hidden = e.target.value !== "__new"; } });
FORM.staff = async (v, btn) => {
  const teach = !PRIV.includes(v.role) && v.role !== "office" && v.role !== "security";
  const perms = ["office", "faculty", "hod"].includes(v.role) ? Object.fromEntries(OFFICE_MODULES.filter(m => v["perm_" + m.key]).map(m => [m.key, m.grant || (!m.viewOnly && v["permfull_" + m.key]) ? "manage" : "view"])) : {};
  const needPages = v.role === "office" && !/Placement|Class in-charge/.test(v.office_title || "");
  if (v.role === "office" && v.office_title) perms._title = v.office_title;
  if (v.role === "office") { const ds = L.departments.filter(d => v["scope_" + d.id]).map(d => d.id); if (ds.length) perms._depts = ds; }
  if (OWN_DEFAULT[v.role]) perms._own = OWN_PAGES.map(x => x[0]).filter(k => v["own_" + k]);
  if (needPages && !Object.keys(perms).filter(k => !k.startsWith("_")).length) throw new Error("Choose at least one page this person can open (View only or Full access).");
  if (v.department_id === "__new") {
    const code = (v.new_dept_code || "").toUpperCase().trim(), name = (v.new_dept_name || "").trim();
    if (!/^[A-Z]{2,8}$/.test(code)) throw new Error("Enter a department code of 2–8 capital letters, e.g. CS.");
    if (name.length < 3) throw new Error("Enter the department name, e.g. Computer Science.");
    const ex = L.departments.find(d => d.code === code);
    v.department_id = ex ? ex.id : (await q(sb.from("departments").insert({ code, name }).select("id").single())).id;
    await reloadLookups();
  }
  if (teach && !v.department_id) throw new Error("Choose a department for HOD and faculty.");
  if (teach && !v.employee_id && !v.id) throw new Error("Enter the employee ID.");
  if (v.login_password && !v.email) throw new Error("Add an email before setting a password.");
  const row = { full_name: v.full_name, email: v.email ? v.email.toLowerCase() : null, role: v.role, department_id: v.department_id || null, phone: v.phone || null, permissions: perms };
  if (v.id) row.is_active = v.is_active !== "0";
  const done = await busyBtn(btn); let id = v.id;
  try {
    if (id) await q(sb.from("people").update(row).eq("id", id)); else id = (await q(sb.from("people").insert(row).select("id").single())).id;
    if (v.employee_id) await q(sb.from("faculty_profiles").upsert({ person_id: id, employee_id: v.employee_id, designation: v.designation || (v.role === "hod" ? "Head of Department" : v.role === "principal" ? "Principal" : v.role === "super_admin" ? "Super admin" : v.role === "admin" ? "Admin" : v.role === "office" ? "Office staff" : "Faculty") }));
    if (v.role === "hod" && v.department_id) await q(sb.from("departments").update({ hod_id: id }).eq("id", v.department_id));
    if (v.role !== "hod") await q(sb.from("departments").update({ hod_id: null }).eq("hod_id", id));
    else await q(sb.from("departments").update({ hod_id: null }).eq("hod_id", id).neq("id", v.department_id || "00000000-0000-0000-0000-000000000000"));
    await reloadLookups();
  } finally { done(); }
  if (v.login_password) return afterPw(id, v, "staff");
  closeModal(); toast(v.id ? "Staff member updated" : "Staff member added. Set a password so they can sign in."); rerender();
};

/* ---------- Students ---------- */
LOAD.admin.students = () => need(["students"]);
ACT["stu-more"] = () => { S.ui.stuN = (S.ui.stuN || 80) + 80; rerender(); };
VIEWS.admin.students = () => {
  const qq = (S.ui.crudQ || "").toLowerCase(), all = (S.data.students || []).filter(s => !deptScope() || (s.section_id && secInScope(s.section_id)));
  // Department, then class (course and year), then section. Each one is optional.
  const secs = L.sections.filter(s => secInScope(s)), deptOf = s => courseOf(s)?.department_id, clsKey = s => s.course_id + "|" + s.year;
  const depts = L.departments.filter(d => secs.some(s => deptOf(s) === d.id)).sort((a, b) => a.name.localeCompare(b.name));
  const dept = S.ui.stuDept === "none" && !deptScope() ? "none" : depts.some(d => d.id === S.ui.stuDept) ? S.ui.stuDept : "";
  const inDept = secs.filter(s => !dept || deptOf(s) === dept).sort((a, b) => sectionLabel(a).localeCompare(sectionLabel(b)));
  const classes = [...new Map(inDept.map(s => [clsKey(s), s])).values()].sort((a, b) => (courseOf(a)?.code || "").localeCompare(courseOf(b)?.code || "") || a.year - b.year);
  const cls = classes.some(s => clsKey(s) === S.ui.stuCls) ? S.ui.stuCls : "";
  const parts = inDept.filter(s => clsKey(s) === cls && s.section);
  const sec = parts.some(s => s.id === S.ui.stuSec) ? S.ui.stuSec : "";
  const ids = new Set(inDept.filter(s => (!cls || clsKey(s) === cls) && (!sec || s.id === sec)).map(s => s.id));
  const list = all.filter(s => (dept === "none" ? !s.section_id : (!dept && !cls) || ids.has(s.section_id)) && (!qq || (s.register_no + " " + (s.roll_no || "") + " " + (one(s.person)?.full_name || "") + " " + (one(s.person)?.email || "")).toLowerCase().includes(qq)));
  const pick = (key, label, allText, rows, val, extra = "") => `<div class="field" style="min-width:200px"><label>${label}</label><select class="input" data-ui="${key}" aria-label="${label}"><option value="">${allText}</option>${rows.map(([v, t]) => `<option value="${v}" ${v === val ? "selected" : ""}>${esc(t)}</option>`).join("")}${extra}</select></div>`;
  const act = all.filter(s => one(s.person)?.auth_user_id).length;
  return `${pageHead("Students", `${all.length} students · ${act} activated`, `<a class="btn btn-ghost" href="#bulk" data-act="ui-go" data-k="bulkTab" data-v="students">${icon("upload", "sm")} Excel upload</a><a class="btn btn-ghost" href="#passwords" data-act="ui-go" data-k="pwGroup" data-v="students">${icon("shield", "sm")} Passwords</a><button class="btn btn-ghost" data-act="stu-import">${icon("upload", "sm")} Paste CSV</button><button class="btn btn-primary" data-act="stu-edit">${icon("plus", "sm")} Add student</button>`)}
  ${!L.sections.length ? `<div class="alert warn">${icon("alert")}<div><p>Create classes first (Academic setup → Classes) so students can be placed in a class.</p></div></div>` : ""}
  <section class="card stack stu-list"><div class="row" style="align-items:flex-end;flex-wrap:wrap;gap:12px">
    ${pick("stuDept", "Department", "All departments", depts.map(d => [d.id, d.name]), dept, deptScope() ? "" : `<option value="none" ${dept === "none" ? "selected" : ""}>No class assigned</option>`)}
    ${dept === "none" ? "" : pick("stuCls", "Class", "All classes", classes.map(s => [clsKey(s), `${ROMAN[s.year] || s.year} ${courseOf(s)?.code || "?"}`]), cls)}
    ${parts.length ? pick("stuSec", "Section (optional)", "All sections", parts.map(s => [s.id, s.section]), sec) : ""}
    ${searchBox("Search name, email or register no.")}</div>
  ${selToolbar("students", list.slice(0, 500).map(s => s.person_id), all.length)}
  ${table(["Register No.", "Roll No.", "Name", "Class", "Sem", "Status", "Account", ""], list.slice(0, Math.min(500, S.ui.stuN || 80)).map(s => { const p = one(s.person); return `<tr style="${p?.is_active === false ? "opacity:.55" : ""}"><td class="mono"><span class="inl">${selBox("students", s.person_id)}<b>${esc(s.register_no)}</b></span></td><td class="mono">${esc(s.roll_no || "–")}</td><td><b>${esc(p?.full_name || "")}</b><div class="faint" style="font-size:.74rem">${esc(p?.email || "")}</div></td><td>${esc(sectionLabel(s.section_id))}</td><td>${s.semester || ""}</td><td>${sbadge(s.status)}</td><td>${p?.is_active === false ? sbadge("Disabled") : p?.auth_user_id ? badge("Can sign in", "ok") : badge("No password yet", "warn")}</td><td class="r"><div class="row" style="justify-content:flex-end;flex-wrap:nowrap">${p?.is_active !== false ? `<button class="btn btn-ghost btn-sm" data-act="pw-one" data-id="${s.person_id}" aria-label="Set password" title="Set password">${icon("shield", "sm")}</button>` : ""}<button class="btn btn-ghost btn-sm" data-act="stu-view" data-id="${s.person_id}" aria-label="View profile" title="View profile">${icon("eye", "sm")}</button><button class="btn btn-ghost btn-sm" data-act="stu-edit" data-id="${s.person_id}" aria-label="Edit">${icon("pencil", "sm")}</button><button class="btn btn-ghost btn-sm" data-act="stu-del" data-id="${s.person_id}" aria-label="Delete">${icon("trash", "sm")}</button></div></td></tr>`; }), all.length ? "No matches." : "No students yet. Add them one by one or import a CSV list.")}
  ${list.length > (S.ui.stuN || 80) && (S.ui.stuN || 80) < 500 ? `<div class="row" style="justify-content:center;gap:12px"><span class="muted">Showing ${Math.min(S.ui.stuN || 80, list.length)} of ${list.length}</span><button class="btn btn-ghost" data-act="stu-more">Show 80 more</button></div>` : ""}
  ${list.length > 500 && (S.ui.stuN || 80) >= 500 ? `<p class="muted">Showing the first 500. Use the filters or search to narrow down.</p>` : ""}</section>`;
};
ACT["stu-edit"] = t => {
  const s = t.dataset.id ? (S.data.students || []).find(x => x.person_id === t.dataset.id) : {}, p = one(s.person) || {};
  openModal({ title: s.person_id ? "Edit student" : "Add student", wide: true, body: `<form id="stu-form" data-form="student" novalidate class="form-grid"><input type="hidden" name="id" value="${s.person_id || ""}">
    ${fld({ n: "full_name", l: "Full name", req: true, val: p.full_name || "", attrs: 'minlength="2"' })}
    ${fld({ n: "email", l: "Email (used to sign in)", type: "email", req: true, val: p.email || "", hint: p.auth_user_id ? "Changing it also changes the email they sign in with." : "" })}
    ${pwField(p)}
    ${fld({ n: "register_no", l: "Register number", req: true, val: s.register_no || "", attrs: 'data-pattern="^[A-Za-z0-9]{4,20}$" data-msg="4–20 letters or digits."' })}
    ${fld({ n: "roll_no", l: "Roll number", val: s.roll_no || "" })}
    ${fld({ n: "section_id", l: "Class", req: true, val: s.section_id || "", opts: secOpts() })}
    ${fld({ n: "semester", l: "Semester", type: "number", val: s.semester || "", attrs: 'min="1" max="12"' })}
    ${fld({ n: "batch", l: "Batch", val: s.batch || "", ph: "e.g. 2025-2028" })}
    ${fld({ n: "phone", l: "Mobile", val: p.phone || "", attrs: 'inputmode="numeric" maxlength="10" data-pattern="^[6-9]\\d{9}$" data-msg="Enter a 10-digit Indian mobile number."' })}
    ${fld({ n: "dob", l: "Date of birth", type: "date", val: s.dob || "" })}
    ${fld({ n: "gender", l: "Gender", val: s.gender || "", opts: ["Female", "Male", "Other"] })}
    ${fld({ n: "parent_name", l: "Parent / guardian", val: s.parent_name || "" })}
    ${fld({ n: "parent_phone", l: "Parent mobile", val: s.parent_phone || "", attrs: 'inputmode="numeric" maxlength="10" data-pattern="^[6-9]\\d{9}$" data-msg="Enter a 10-digit Indian mobile number."' })}
    ${fld({ n: "status", l: "Status", req: true, val: s.status || "Active", opts: ["Active", "Discontinued", "Alumni"] })}
    ${s.person_id ? fld({ n: "is_active", l: "Sign-in", val: p.is_active === false ? "0" : "1", opts: [["1", "Allowed"], ["0", "Disabled"]] }) : ""}
    ${fld({ n: "address", l: "Address", type: "textarea", val: s.address || "", full: true })}
  </form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="stu-form" data-busy="Saving…">Save</button>` });
};
FORM.student = async (v, btn) => { let newId = null;
  const person = { full_name: v.full_name, email: v.email.toLowerCase(), role: "student", phone: v.phone || null, department_id: deptOfSection(v.section_id) || null };
  if (v.id) person.is_active = v.is_active !== "0";
  const prof = { register_no: v.register_no.toUpperCase(), roll_no: v.roll_no || null, section_id: v.section_id, semester: v.semester ? Number(v.semester) : null, batch: v.batch || null, dob: v.dob || null, gender: v.gender || null, parent_name: v.parent_name || null, parent_phone: v.parent_phone || null, address: v.address || null, status: v.status };
  const done = await busyBtn(btn);
  try {
    if (v.id) { await q(sb.from("people").update(person).eq("id", v.id)); await q(sb.from("student_profiles").update(prof).eq("person_id", v.id)); }
    else { newId = (await q(sb.from("people").insert(person).select("id").single())).id; const id = newId; try { await q(sb.from("student_profiles").insert({ ...prof, person_id: id })); } catch (e) { await sb.from("people").delete().eq("id", id); throw e; } }
  } finally { done(); }
  if (v.login_password) return afterPw(v.id || newId, v, "student");
  closeModal(); toast(v.id ? "Student updated" : "Student added. Set a password so they can sign in."); refresh();
};
ACT["stu-del"] = t => confirmBox("Delete this student?", "Their attendance, marks, leave and fee records are deleted too. To keep records, edit the student and set the status to Discontinued instead.", "Delete permanently", async () => { await q(sb.rpc("admin_delete_person", { p_person: t.dataset.id })); toast("Student deleted", "info"); refresh(); });
ACT["stu-import"] = () => {
  if (!L.sections.length) { toast("Create classes first.", "bad"); return; }
  openModal({ title: "Import students from CSV", wide: true, body: `<form id="imp-form" data-form="import" novalidate class="form-grid">
    ${fld({ n: "section_id", l: "Class", req: true, opts: secOpts() })}
    ${fld({ n: "semester", l: "Semester", type: "number", attrs: 'min="1" max="12"' })}
    ${fld({ n: "batch", l: "Batch", ph: "e.g. 2025-2028" })}
    <div class="field full" data-f="csvfile"><label for="f-csvfile">CSV file (optional)</label><input class="input" type="file" id="f-csvfile" accept=".csv,.txt" data-change="csvload"><span class="hint">Or paste the rows below.</span><span class="msg"></span></div>
    ${fld({ n: "rows", l: "Rows: register_no, full_name, email, phone (phone optional)", type: "textarea", req: true, full: true, ph: "24UCS001, Priya S, priya.s@example.com, 9876543210\n24UCS002, Arun K, arun.k@example.com", attrs: 'style="min-height:180px;font-family:var(--f-mono,monospace)"' })}
  </form><p class="muted" style="font-size:.8rem">A header row is skipped automatically. Every email and register number must be new.</p>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="imp-form" data-busy="Importing…">Import</button>` });
};
document.addEventListener("change", e => {
  if (e.target.dataset.change !== "csvload") return; const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader(); rd.onload = () => { const ta = $("#f-rows"); if (ta) ta.value = String(rd.result).trim(); }; rd.readAsText(f);
});
function parseCSVLine(line) { const out = []; let cur = "", qt = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (qt) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') qt = false; else cur += ch; } else if (ch === '"') qt = true; else if (ch === "," || ch === "\t" || ch === ";") { out.push(cur.trim()); cur = ""; } else cur += ch; } out.push(cur.trim()); return out; }
FORM.import = async (v, btn) => {
  const lines = v.rows.split(/\r?\n/).map(l => l.trim()).filter(Boolean), errs = [], recs = [], seenE = new Set(), seenR = new Set();
  lines.forEach((l, i) => {
    const [reg, name, email, phone] = parseCSVLine(l);
    if (i === 0 && /register|reg|name/i.test(reg + name) && !/@/.test(email || "")) return;
    const n = i + 1;
    if (!/^[A-Za-z0-9]{4,20}$/.test(reg || "")) return errs.push(`Line ${n}: register number "${reg || ""}" is invalid.`);
    if (!name || name.length < 2) return errs.push(`Line ${n}: name is missing.`);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email || "")) return errs.push(`Line ${n}: email "${email || ""}" is invalid.`);
    if (phone && !/^[6-9]\d{9}$/.test(phone)) return errs.push(`Line ${n}: phone "${phone}" must be a 10-digit mobile number.`);
    const e = email.toLowerCase(), r = reg.toUpperCase();
    if (seenE.has(e) || seenR.has(r)) return errs.push(`Line ${n}: duplicate email or register number in the list.`);
    seenE.add(e); seenR.add(r); recs.push({ reg: r, name, email: e, phone: phone || null });
  });
  if (errs.length) { openModal({ title: "Fix these rows first", body: `<div class="alert bad">${icon("alert")}<div><p>${errs.slice(0, 30).map(esc).join("<br>")}${errs.length > 30 ? `<br>…and ${errs.length - 30} more` : ""}</p></div></div><p class="muted">Nothing was imported.</p>`, foot: `<button class="btn btn-primary" data-act="stu-import">Back to import</button>` }); return; }
  if (!recs.length) throw new Error("No rows to import.");
  const dept = deptOfSection(v.section_id) || null, done = await busyBtn(btn); let added = 0;
  try {
    for (let i = 0; i < recs.length; i += 200) {
      const chunk = recs.slice(i, i + 200);
      const people = await q(sb.from("people").insert(chunk.map(r => ({ full_name: r.name, email: r.email, phone: r.phone, role: "student", department_id: dept }))).select("id,email"));
      const idOf = Object.fromEntries(people.map(p => [p.email, p.id]));
      try { await q(sb.from("student_profiles").insert(chunk.map(r => ({ person_id: idOf[r.email], register_no: r.reg, section_id: v.section_id, semester: v.semester ? Number(v.semester) : null, batch: v.batch || null })))); }
      catch (e) { await sb.from("people").delete().in("id", people.map(p => p.id)); throw e; }
      added += chunk.length;
    }
  } catch (e) { done(); throw new Error(`${added ? `${added} students were imported, then the import stopped. ` : ""}${errMsg(e)}`); }
  done(); closeModal(); toast(`${added} students imported`); refresh();
};

/* ---------- Timetables ---------- */
LOAD.admin.timetables = () => need(["allTT"]);
VIEWS.admin.timetables = () => {
  if (!L.sections.length) return `${pageHead("Timetables", "")}<section class="card">${empty("Create classes and teaching allocations first.", "grid")}</section>`;
  const sec = L.sections.some(s => s.id === S.ui.tSec) ? S.ui.tSec : L.sections[0].id, rows = (S.data.allTT || []).filter(r => r.section_id === sec), allocs = L.allocations.filter(a => a.section_id === sec);
  return `${pageHead("Timetables", "Day Order I–VI × Periods I–VI. Click a cell to set the subject.")}
  <section class="card stack"><div class="field" style="max-width:360px"><label for="t-sec">Class</label><select class="input" id="t-sec" data-ui="tSec">${L.sections.map(s => `<option value="${s.id}" ${s.id === sec ? "selected" : ""}>${esc(sectionLabel(s))}</option>`).join("")}</select></div>
  ${!allocs.length ? `<div class="alert warn">${icon("alert")}<div><p>No subjects are allocated to this class yet. Add them under Teaching Allocation.</p></div></div>` : ""}
  ${ttGrid(rows, (n, p) => { const r = rows.find(x => x.day_order === n && x.period === p + 1), cs = r && byId(L.allocations, r.class_subject_id); return `<button class="tt-cell ${cs ? "" : "free"}" style="width:100%;text-align:left;cursor:pointer" data-act="tt-cell" data-sec="${sec}" data-d="${n}" data-p="${p + 1}" ${allocs.length ? "" : "disabled"}>${cs ? `<b>${esc(subjectOf(cs)?.name || "")}</b><span>${esc(staffName(cs.faculty_id))}</span>${r.room ? `<span>${esc(r.room)}</span>` : ""}` : "+ Add"}</button>`; }, byId(L.sections, sec)?.year)}</section>`;
};
ACT["tt-cell"] = t => {
  const { sec, d, p } = t.dataset, r = (S.data.allTT || []).find(x => x.section_id === sec && x.day_order === Number(d) && x.period === Number(p)) || {};
  openModal({ title: `${esc(sectionLabel(sec))} · Day Order ${ROMAN[d]} · Period ${ROMAN[p]}`, body: `<form id="tt-form" data-form="ttcell" novalidate class="stack"><input type="hidden" name="sec" value="${sec}"><input type="hidden" name="d" value="${d}"><input type="hidden" name="p" value="${p}">
    ${fld({ n: "cs", l: "Subject", val: r.class_subject_id || "", opts: L.allocations.filter(a => a.section_id === sec).map(a => [a.id, `${subjectOf(a)?.name || ""} – ${staffName(a.faculty_id)}`]), hint: "Choose “Select…” to make this a free period." })}
    ${fld({ n: "room", l: "Room (optional)", val: r.room || "", ph: byId(L.sections, sec)?.room || "" })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="tt-form">Save</button>` });
};
FORM.ttcell = async (v, btn) => {
  const d = Number(v.d), p = Number(v.p);
  if (v.cs) { const fac = byId(L.allocations, v.cs).faculty_id; const clash = (S.data.allTT || []).find(x => x.day_order === d && x.period === p && x.section_id !== v.sec && byId(L.allocations, x.class_subject_id)?.faculty_id === fac); if (clash) throw new Error(`${staffName(fac)} already teaches ${sectionLabel(clash.section_id)} in this period.`); }
  const done = await busyBtn(btn);
  try { if (v.cs) await q(sb.from("timetables").upsert({ section_id: v.sec, day_order: d, period: p, class_subject_id: v.cs, room: v.room || null }, { onConflict: "section_id,day_order,period" })); else await q(sb.from("timetables").delete().eq("section_id", v.sec).eq("day_order", d).eq("period", p)); } finally { done(); }
  closeModal(); toast("Timetable updated"); refresh();
};

/* ---------- Circulars ---------- */
LOAD.admin.circulars = () => need(["notices"]);
VIEWS.admin.circulars = () => {
  const list = S.data.notices || [];
  return `${pageHead("Circulars and notices", "Published notices appear on every user's Notices page.")}
  <div class="grid g-main">${card("Published", list.length ? `<div class="list">${list.map(n => `<div class="row between" style="flex-wrap:nowrap"><div style="min-width:0"><span class="eyebrow">${NOTICE_LABEL[n.category]}${n.department_id ? " · " + esc(deptName(n.department_id)) : ""}</span><b style="display:block">${esc(n.title)}</b><div class="muted" style="font-size:.78rem">${esc(n.issued_by)} · ${fmtDate(istDay(n.published_at))}</div></div><button class="btn btn-ghost btn-sm" data-act="del-notice" data-id="${n.id}" aria-label="Delete">${icon("trash", "sm")}</button></div>`).join("")}</div>` : empty("No circulars yet."))}
  ${card("New circular", `<form id="circ-form" data-form="circular" novalidate class="stack">
    ${fld({ n: "title", l: "Title", attrs: 'maxlength="160"' })}
    ${fld({ n: "category", l: "Category", val: "general", opts: [["general", "General circular"], ["important", "Important"], ["exam", "Examination"], ["event", "Event"], ["department", "Department only"]] })}
    ${fld({ n: "department_id", l: "Department (for department notices)", opts: deptOpts() })}
    ${fld({ n: "audience", l: "Audience", val: "Everyone", opts: ["Everyone", "Students", "Staff"] })}
    ${fld({ n: "issued_by", l: "Issued by", val: "Principal" })}
    ${fld({ n: "body", l: "Message", type: "textarea" })}
    <button class="btn btn-primary" type="submit">${icon("send", "sm")} Publish</button></form>`)}</div>`;
};
FORM.circular = async (v, btn) => {
  if (v.category === "department" && !v.department_id) throw new Error("Choose the department for a department notice.");
  const done = await busyBtn(btn); try { await q(sb.from("announcements").insert({ title: v.title, body: v.body, category: v.category, department_id: v.category === "department" ? v.department_id : null, audience: v.audience, issued_by: v.issued_by, published_by: S.me.id })); } finally { done(); }
  toast("Circular published"); refresh();
};

/* ---------- Fees (admin / accounts) ---------- */
LOAD.admin.fees = () => need(["fees"]);
const feeMgr = () => S.me?.role === "admin" || canManage("fees");
const feeSel = () => (S.ui.feeSel ||= new Set());
VIEWS.admin.fees = () => {
  const f = S.ui.fSt || "due", qq = (S.ui.crudQ || "").toLowerCase().replace(/\s/g, ""), all = S.data.fees || [], mg = feeMgr();
  const fD = S.ui.feeDept || "", fY = S.ui.feeYear || "", fC = S.ui.feeSec || "", secOf = x => byId(L.sections, feeSp(x)?.section_id);
  const toVerify = all.filter(x => ["pending", "mismatch"].includes(x.verify_status)), misN = all.filter(x => x.verify_status === "mismatch").length;
  const inTab = x => f === "all" || (f === "verify" ? ["pending", "mismatch"].includes(x.verify_status) : x.status === f);
  const list = all.filter(x => inTab(x) && (!fD || feeStu(x)?.department_id === fD) && (!fY || String(secOf(x)?.year) === fY) && (!fC || secOf(x)?.id === fC) && (!qq || ((feeStu(x)?.full_name || "") + (feeSp(x)?.roll_no || "") + (feeSp(x)?.register_no || "") + x.fee_head + (x.upi_txn || "") + (x.receipt_no || "")).toLowerCase().replace(/\s/g, "").includes(qq)));
  const sum = s => all.filter(x => x.status === s).reduce((t, x) => t + Number(x.amount), 0);
  const sel = feeSel(); [...sel].forEach(id => { if (!list.some(x => x.id === id)) sel.delete(id); });
  const shown = list.slice(0, 500), allOn = shown.length && shown.every(x => sel.has(x.id));
  const stCell = x => (x.verify_status === "mismatch" ? badge(`Bank got ${inr(x.bank_amount ?? 0)}`, "bad") + " " : x.verify_status === "pending" ? badge(x.bank_checked_at ? "UTR not in bank report" : "To verify", "warn") + " " : x.verify_status === "rejected" && x.status === "due" ? badge("Proof rejected", "bad") + " " : "") + sbadge(x.status === "due" && x.due_date < TODAY ? "Overdue" : stLabel(x.status));
  const upiCell = x => x.upi_txn ? `<div class="faint mono" style="font-size:.72rem">UTR ${esc(x.upi_txn)}${x.payer_upi ? " · " + esc(x.payer_upi) : ""}</div>` : "";
  const acts = x => `${x.proof_path ? `<button class="btn btn-ghost btn-sm" data-act="open-stored" data-bucket="fee-proofs" data-path="${esc(x.proof_path)}">${icon("eye", "sm")} Screenshot</button>` : ""}${mg && ["pending", "mismatch"].includes(x.verify_status) ? `<button class="btn btn-primary btn-sm" data-act="fee-verify" data-id="${x.id}">Verify</button><button class="btn btn-ghost btn-sm" data-act="fee-reject" data-id="${x.id}">Reject</button>` : ""}${mg && x.status === "due" && !["pending", "mismatch"].includes(x.verify_status) ? `<button class="btn btn-primary btn-sm" data-act="fee-pay" data-id="${x.id}">Record payment</button><button class="btn btn-ghost btn-sm" data-act="fee-waive" data-id="${x.id}">Waive</button>` : ""}${x.status === "paid" ? `<button class="btn btn-ghost btn-sm" data-act="receipt" data-id="${x.id}">${icon("receipt", "sm")} Receipt</button>` : ""}${mg ? `<button class="btn btn-ghost btn-sm" data-act="fee-edit" data-id="${x.id}" aria-label="Edit">${icon("pencil", "sm")} Edit</button><button class="btn btn-ghost btn-sm" data-act="fee-del" data-id="${x.id}" aria-label="Remove">${icon("trash", "sm")}</button>` : ""}`;
  const head = `<button class="btn btn-ghost" data-act="fee-xlsx">${icon("download", "sm")} Excel</button>${mg ? `<button class="btn btn-ghost" data-act="fee-bank">${icon("check", "sm")} Match bank report</button><button class="btn btn-ghost" data-act="fee-bulk">${icon("upload", "sm")} Bulk update</button>` : ""}${S.me?.role === "admin" ? `<button class="btn btn-ghost" data-act="fee-upi">${icon("wallet", "sm")} UPI &amp; receipt</button>` : ""}${mg ? `<button class="btn btn-primary" data-act="fee-new">${icon("plus", "sm")} Add fee</button>` : ""}`;
  return `${pageHead("Fees", mg ? "Add fees, check UPI payments, record payments and issue receipts." : "Fee records (view only).", head)}
  ${upiLocked() ? `<div class="alert bad">${icon("alert")}<div><b>Online payments are stopped</b><p>The college UPI ID in the database (<span class="mono">${esc(S.settings.upi_vpa)}</span>) is not the one fixed in config.js (<span class="mono">${esc(CFG.upiVpa)}</span>). Students cannot pay until they match. If you did not make this change, check UPI &amp; receipt → change history now.</p></div></div>` : ""}
  ${misN ? `<div class="alert bad">${icon("alert")}<div><b>${misN} payment${misN > 1 ? "s" : ""} with amount mismatch</b><p>The bank received a different amount from the fee total. Open the To verify tab.</p></div></div>` : ""}
  <div class="grid g3">${stat("Pending", inr(sum("due")), `${all.filter(x => x.status === "due").length} records`, "alert", "warn")}${stat("Collected", inr(sum("paid")), `${all.filter(x => x.status === "paid").length} paid`, "ok", "ok")}${stat("UPI to verify", String(toVerify.length), toVerify.length ? inr(toVerify.reduce((t, x) => t + Number(x.amount), 0)) : "All checked", "receipt", toVerify.length ? "warn" : "ok")}</div>
  <section class="card stack"><div class="row between">${chips("fSt", [["due", "Pending"], ["verify", `To verify${toVerify.length ? " (" + toVerify.length + ")" : ""}`], ["paid", "Paid"], ["waived", "Waived"], ["all", "All"]], f)}${searchBox("Search name, roll no., UTR")}</div>
  <div class="row" style="gap:8px;flex-wrap:wrap"><select class="input" data-ui="feeDept" aria-label="Department" style="max-width:220px"><option value="">All departments</option>${deptOpts().map(([k, l]) => `<option value="${k}" ${fD === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select><select class="input" data-ui="feeYear" aria-label="Year" style="max-width:140px"><option value="">All years</option>${[1, 2, 3, 4].map(y => `<option value="${y}" ${fY === String(y) ? "selected" : ""}>${ROMAN[y]} year</option>`).join("")}</select><select class="input" data-ui="feeSec" aria-label="Class" style="max-width:240px"><option value="">All classes</option>${secOpts().map(([k, l]) => `<option value="${k}" ${fC === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select><span class="muted" style="align-self:center">${list.length} records · ${inr(list.reduce((t, x) => t + Number(x.amount), 0))}</span></div>
  ${mg ? `<div class="fee-bulkbar" id="fee-bulkbar" ${sel.size ? "" : "hidden"}><b id="fee-selcount">${sel.size} selected</b><div class="row" style="gap:6px;flex-wrap:wrap">${f === "verify" ? `<button class="btn btn-primary btn-sm" data-act="fee-bulkdo" data-do="verify">Verify</button>` : ""}<button class="btn btn-primary btn-sm" data-act="fee-bulkdo" data-do="paid">Mark paid</button><button class="btn btn-ghost btn-sm" data-act="fee-bulkdo" data-do="due">Mark pending</button><button class="btn btn-ghost btn-sm" data-act="fee-bulkdo" data-do="waive">Waive</button><button class="btn btn-ghost btn-sm" data-act="fee-bulkdo" data-do="date">Change due date</button><button class="btn btn-ghost btn-sm" data-act="fee-bulkdo" data-do="amount">Change amount</button><button class="btn btn-bad btn-sm" data-act="fee-bulkdo" data-do="delete">${icon("trash", "sm")} Delete</button><button class="btn btn-ghost btn-sm" data-act="fee-selclear">Clear</button></div></div>` : ""}
  ${mg && shown.length ? `<label class="row" style="gap:8px;font-size:.84rem;width:fit-content;cursor:pointer"><input type="checkbox" data-feeall="1" ${allOn ? "checked" : ""}> Select all ${shown.length} matching</label>` : ""}
  ${table([...(mg ? [""] : []), "Student", "Particulars", ">Amount", "Due", "Status", ""], shown.map(x => { const st = feeStu(x); return `<tr>${mg ? `<td><input type="checkbox" data-feesel="${x.id}" ${sel.has(x.id) ? "checked" : ""} aria-label="Select"></td>` : ""}<td><b>${esc(st?.full_name || "")}</b><div class="faint mono" style="font-size:.74rem">Roll ${esc(feeRoll(x) || "–")}${secOf(x) ? " · " + esc(sectionLabel(secOf(x))) : ""}</div></td><td>${esc(x.fee_head)}${upiCell(x)}${x.review_note ? `<div class="faint" style="font-size:.72rem">${esc(x.review_note)}</div>` : ""}</td><td class="r num">${inr(x.amount)}</td><td class="num">${fmtDate(x.due_date)}</td><td>${stCell(x)}${x.receipt_no ? `<div class="faint mono" style="font-size:.72rem">${esc(x.receipt_no)}</div>` : ""}</td><td class="r"><div class="row fee-acts" style="justify-content:flex-end">${acts(x)}</div></td></tr>`; }), all.length ? "No matches." : "No fee records yet.")}${list.length > 500 ? `<p class="muted">Showing the first 500. Use the filters or search to narrow down.</p>` : ""}</section>`;
};
/* selection without re-drawing the page */
function feeBar() { const n = feeSel().size, bar = document.getElementById("fee-bulkbar"); if (bar) { bar.hidden = !n; document.getElementById("fee-selcount").textContent = `${n} selected`; } }
document.addEventListener("change", e => {
  const id = e.target.dataset?.feesel;
  if (id) { e.target.checked ? feeSel().add(id) : feeSel().delete(id); feeBar(); return; }
  if (e.target.dataset?.feeall) { const on = e.target.checked; document.querySelectorAll("[data-feesel]").forEach(c => { c.checked = on; on ? feeSel().add(c.dataset.feesel) : feeSel().delete(c.dataset.feesel); }); feeBar(); }
});
ACT["fee-selclear"] = () => { feeSel().clear(); rerender(); };
async function feeUpdateIds(ids, row) { for (let i = 0; i < ids.length; i += 200) await q(sb.from("fee_records").update(row).in("id", ids.slice(i, i + 200))); }
ACT["fee-bulkdo"] = t => {
  const ids = [...feeSel()], n = ids.length, d = t.dataset.do; if (!n) return;
  const recs = (S.data.fees || []).filter(x => feeSel().has(x.id)), total = recs.reduce((s, x) => s + Number(x.amount), 0), lbl = `${n} fee record${n > 1 ? "s" : ""} (${inr(total)})`;
  const after = msg => { feeSel().clear(); closeModal(); toast(msg); refresh(); };
  if (d === "verify") return confirmBox("Verify these UPI payments?", `${lbl}. Check the screenshots and UTR numbers against the bank statement first.`, "Verify", async () => { const p = recs.filter(x => ["pending", "mismatch"].includes(x.verify_status)).map(x => x.id); await q(sb.rpc("fee_verify", { p_ids: p, p_ok: true, p_note: null })); after(`${p.length} payment${p.length === 1 ? "" : "s"} verified`); }, false);
  if (d === "waive") return confirmBox("Waive these fees?", `${lbl}. Students will no longer owe them.`, "Waive", async () => { await feeUpdateIds(ids, { status: "waived", payment_mode: null, paid_on: null, receipt_no: null }); after("Fees waived"); }, false);
  if (d === "due") return confirmBox("Mark these as pending?", `${lbl}. Any receipts on them are cancelled.`, "Mark pending", async () => { await feeUpdateIds(ids, { status: "due", payment_mode: null, paid_on: null, receipt_no: null, verify_status: null }); after("Marked pending"); }, false);
  if (d === "delete") return confirmBox("Delete these fee records?", `${lbl}. They are deleted for good, with their receipts. This cannot be undone.`, "Delete", async () => { for (let i = 0; i < n; i += 200) await q(sb.from("fee_records").delete().in("id", ids.slice(i, i + 200))); after("Deleted"); });
  const body = d === "paid" ? `${fld({ n: "mode", l: "Payment mode", req: true, opts: ["Cash", "UPI", "Card", "Bank transfer", "Demand draft", "Cheque"] })}${fld({ n: "paid_on", l: "Paid on", type: "date", req: true, val: TODAY })}<p class="muted">Each record gets its own receipt number.</p>`
    : d === "date" ? fld({ n: "due_date", l: "New due date", type: "date", req: true }) : fld({ n: "amount", l: "New amount (₹)", type: "number", req: true, attrs: 'min="1" step="0.01"' });
  openModal({ title: { paid: "Mark paid", date: "Change due date", amount: "Change amount" }[d] + ` · ${n} selected`, body: `<form id="feeb-form" data-form="feebulkdo" novalidate class="stack"><input type="hidden" name="do" value="${d}">${body}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="feeb-form" data-busy="Saving…">Save</button>` });
};
FORM.feebulkdo = async (v, btn) => {
  const ids = [...feeSel()], d = v.do;
  const row = d === "paid" ? { status: "paid", payment_mode: v.mode, paid_on: v.paid_on } : d === "date" ? { due_date: v.due_date } : { amount: Number(v.amount) };
  if (d === "amount" && !(row.amount > 0)) throw new Error("Enter an amount above zero.");
  const done = await busyBtn(btn);
  try { await feeUpdateIds(d === "paid" ? (S.data.fees || []).filter(x => feeSel().has(x.id) && x.status !== "paid").map(x => x.id) : ids, row); } finally { done(); }
  feeSel().clear(); closeModal(); toast("Updated"); refresh();
};

/* Verify / reject a UPI payment (all fees under the same UTR together) */
const feeDl = rows => `<dl style="display:grid;grid-template-columns:minmax(110px,auto) 1fr;gap:10px 16px;margin:0">${rows.map(([k, v]) => `<dt class="muted">${k}</dt><dd style="margin:0;font-weight:600;min-width:0;overflow-wrap:anywhere">${v || '<span class="faint">–</span>'}</dd>`).join("")}</dl>`;
const feeGroup = id => { const x = (S.data.fees || []).find(f => f.id === id); return x ? (S.data.fees || []).filter(f => ["pending", "mismatch"].includes(f.verify_status) && f.student_id === x.student_id && (f.upi_txn || "") === (x.upi_txn || "")) : []; };
ACT["fee-verify"] = t => { const g = feeGroup(t.dataset.id); if (!g.length) return; const x = g[0];
  openModal({ title: "Verify UPI payment", body: `<div class="stack">${feeDl([["Student", `${esc(feeStu(x)?.full_name || "")} · Roll ${esc(feeRoll(x))}`], ["Fees", g.map(f => `${esc(f.fee_head)} (${inr(f.amount)})`).join("<br>")], ["Total", `<b>${inr(g.reduce((s, f) => s + Number(f.amount), 0))}</b>`], ["UTR / Txn ID", `<span class="mono">${esc(x.upi_txn || "")}</span>`], ["Paid from", esc(x.payer_upi || "")], ["Bank report", x.bank_amount != null ? `${inr(x.bank_amount)} received${Number(x.bank_amount) !== g.reduce((s, f) => s + Number(f.amount), 0) ? ' <span class="badge bad">does not match</span>' : ""}` : x.bank_checked_at ? '<span class="badge warn">UTR not found in bank report</span>' : "Not matched yet"], ["Submitted", x.submitted_at ? fmtDate(x.submitted_at.slice(0, 10)) : ""]])}
    ${x.proof_path ? `<button class="btn btn-ghost" data-act="open-stored" data-bucket="fee-proofs" data-path="${esc(x.proof_path)}">${icon("eye", "sm")} Open screenshot</button>` : ""}<p class="muted">Match the UTR and amount with the HDFC SmartHub Vyapar / bank statement before verifying.</p></div>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-ghost" data-act="fee-reject" data-id="${x.id}">Reject</button><button class="btn btn-primary" data-act="fee-verify-yes" data-id="${x.id}">Verify</button>` }); };
ACT["fee-verify-yes"] = async t => { const g = feeGroup(t.dataset.id); try { await q(sb.rpc("fee_verify", { p_ids: g.map(f => f.id), p_ok: true, p_note: null })); closeModal(); toast("Payment verified"); refresh(); } catch (e) { toast(errMsg(e), "bad"); } };
ACT["fee-reject"] = t => openModal({ title: "Reject UPI payment", body: `<form id="frej-form" data-form="feereject" novalidate class="stack"><input type="hidden" name="id" value="${t.dataset.id}"><p class="muted">The fee goes back to pending, the receipt is cancelled, and the student sees your reason.</p>${fld({ n: "note", l: "Reason", type: "textarea", req: true, ph: "e.g. UTR not found in bank statement", attrs: 'maxlength="200"' })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-bad" type="submit" form="frej-form">Reject</button>` });
FORM.feereject = async (v, btn) => { const g = feeGroup(v.id); const done = await busyBtn(btn); try { await q(sb.rpc("fee_verify", { p_ids: g.map(f => f.id), p_ok: false, p_note: v.note })); } finally { done(); } closeModal(); toast("Payment rejected", "info"); refresh(); };

/* UPI and receipt settings (admin) */
ACT["fee-upi"] = async () => { const s = S.settings || {};
  let hist = []; try { hist = await q(sb.from("upi_change_log").select("*, by:people!upi_change_log_changed_by_fkey(full_name)").order("changed_at", { ascending: false }).limit(10)); } catch (e) { console.warn(e); }
  openModal({ title: "UPI & receipt settings", body: `<form id="fupi-form" data-form="feeupi" novalidate class="form-grid">
  <div class="alert warn full">${icon("shield")}<div><p>Changing the UPI ID sends student money to the new account. Only the administrator can change it, every change is logged below, and ${CFG.upiVpa ? `payments stop until <span class="mono">config.js</span> on the website is also changed to the new ID.` : `you can also fix it in <span class="mono">config.js</span> (upiVpa) so a database change alone cannot redirect payments.`}</p></div></div>
  ${fld({ n: "upi_vpa", l: "College UPI ID", req: true, val: UPI_VPA(), full: true, hint: "From the HDFC PayZapp / SmartHub QR stand (TID 62539388).", attrs: 'data-pattern="^[A-Za-z0-9._-]{2,}@[A-Za-z0-9.-]{2,}$" data-msg="Enter a UPI ID like name@hdfcbank."' })}
  ${fld({ n: "upi_vpa2", l: "Type the college UPI ID again", req: true, full: true, attrs: 'autocomplete="off"', hint: "Must match the box above." })}
  ${fld({ n: "upi_name", l: "Payee name shown in UPI apps", req: true, val: UPI_NAME(), full: true })}
  ${fld({ n: "receipt_address", l: "Address on receipt", val: s.receipt_address || "", full: true })}
  ${fld({ n: "auto", l: "When a student submits a UPI payment", req: true, val: s.fee_auto_receipt === false ? "0" : "1", full: true, opts: [["1", "Give a provisional receipt at once, accounts verifies later"], ["0", "Give the receipt only after accounts verifies"]] })}
  <div class="field full"><label>UPI ID change history</label>${hist.length ? `<div class="tbl-wrap"><table><tr><th>When</th><th>By</th><th>From</th><th>To</th></tr>${hist.map(h => `<tr><td>${fmtDate(h.changed_at.slice(0, 10))}</td><td>${esc(one(h.by)?.full_name || "–")}</td><td class="mono" style="font-size:.74rem">${esc(h.old_vpa || "")}</td><td class="mono" style="font-size:.74rem">${esc(h.new_vpa || "")}</td></tr>`).join("")}</table></div>` : `<span class="muted">No changes since the UPI ID was first set.</span>`}</div></form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="fupi-form" data-busy="Saving…">Save</button>` }); };
FORM.feeupi = async (v, btn) => { if (v.upi_vpa.trim().toLowerCase() !== v.upi_vpa2.trim().toLowerCase()) throw new Error("The two UPI IDs do not match."); const done = await busyBtn(btn); try { S.settings = await q(sb.from("settings").update({ upi_vpa: v.upi_vpa.trim(), upi_name: v.upi_name.trim(), receipt_address: v.receipt_address || null, fee_auto_receipt: v.auto === "1" }).eq("id", S.settings.id).select().single()); } finally { done(); } closeModal(); toast("Saved"); rerender(); };

/* Match the HDFC SmartHub Vyapar report or bank statement with submitted UPI payments */
const BANK_COLS = { utr: ["utr", "utrno", "utrnumber", "rrn", "rrnno", "rrnnumber", "bankrrn", "upirrn", "custrrn", "upitransactionid", "upitxnid", "upirefno", "transactionreference", "chqrefno", "refno", "referenceno", "referencenumber", "chequerefno"],
  amount: ["amount", "txnamount", "transactionamount", "amountrs", "amountinr", "netamount", "depositamt", "depositamount", "deposit", "credit", "creditamount", "cramount", "settledamount"],
  payer: ["payervpa", "customervpa", "payerupiid", "remittervpa", "payervpaid", "fromvpa", "vpa", "upiid"],
  date: ["date", "txndate", "transactiondate", "valuedt", "valuedate", "settlementdate"],
  status: ["status", "txnstatus", "transactionstatus"], narration: ["narration", "description", "particulars", "remarks", "transactiondetails"] };
const utrNorm = v => { let u = String(v || "").replace(/\s/g, "").toUpperCase(); if (/^\d{13,}$/.test(u)) u = u.slice(-12); return u; };
ACT["fee-bank"] = () => openModal({ title: "Match bank report", wide: true, body: `<div class="stack">
  <p class="muted">Upload the <b>HDFC SmartHub Vyapar</b> transaction report or the <b>bank statement</b> (Excel or CSV) for the days students paid. Each submitted UPI payment is matched by its UTR / RRN number:</p>
  <ul class="muted" style="margin:0;padding-left:18px;font-size:.86rem"><li><b>Same UTR, same amount</b> → verified automatically.</li><li><b>Same UTR, different amount</b> → marked <b>Amount mismatch</b>; the receipt is cancelled until you decide.</li><li><b>UTR not in the report</b> → stays in To verify (possible fake screenshot, or the report is for other dates).</li><li><b>Money in the report that no student claimed</b> → listed so you can find who paid.</li></ul>
  <label class="dropzone" for="bank-file">${icon("upload", "lg")}<b>Choose bank report</b><span class="muted">.xlsx, .xls or .csv</span><input type="file" id="bank-file" accept=".xlsx,.xls,.csv" hidden data-change="feebank"></label>
  <div id="bank-out"></div></div>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Close</button>` });
document.addEventListener("change", async e => {
  if (e.target.dataset?.change !== "feebank") return; const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  const out = document.getElementById("bank-out"); out.innerHTML = `<p class="muted"><span class="spin"></span> Reading ${esc(file.name)}…</p>`;
  try {
    const { rows, found } = await readSheet(file, BANK_COLS);
    if (!found.includes("amount")) throw new Error("Could not find an Amount (or Deposit / Credit) column in the report.");
    if (!found.includes("utr") && !found.includes("narration")) throw new Error("Could not find a UTR / RRN / Reference column in the report.");
    const send = [];
    rows.forEach(r => {
      if (r.status && /fail|declin|revers|refund|pending|timeout/i.test(r.status)) return;
      let u = utrNorm(r.utr); if (!/^[A-Z0-9]{6,35}$/.test(u) || /^0+$/.test(u)) u = "";
      if (!u && r.narration) { const m = String(r.narration).match(/(?<!\d)\d{12}(?!\d)/); if (m) u = m[0]; }
      const amt = Number(String(r.amount || "").replace(/[^0-9.]/g, "")); if (!u || !(amt > 0)) return;
      let payer = r.payer || ""; if (!payer && r.narration) { const m = String(r.narration).match(/[A-Za-z0-9._]{2,}@[A-Za-z0-9]{2,}/); if (m) payer = m[0]; }
      send.push({ utr: u, amount: amt, payer, date: cellStr(r.date) });
    });
    if (!send.length) throw new Error("No successful payments with a UTR and amount were found in this file.");
    const res = await q(sb.rpc("fee_bank_match", { p_rows: send }));
    S.ui.bankRes = res;
    const sec = (title, tone, list, cols, row) => list.length ? `<div class="alert ${tone}" style="display:block"><b>${title} (${list.length})</b><div class="tbl-wrap" style="max-height:200px;overflow:auto;margin-top:6px"><table><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr>${list.slice(0, 300).map(x => `<tr>${row(x).map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div></div>` : "";
    out.innerHTML = `<div class="stack"><p class="muted">${send.length} successful payments read from the report.</p>
      ${sec("Verified — UTR and amount match", "ok", res.verified, ["Student", "UTR", "Amount"], x => [esc(x.student || ""), `<span class="mono">${esc(x.utr)}</span>`, inr(x.amount)])}
      ${sec("Amount mismatch — receipt cancelled", "bad", res.mismatch, ["Student", "UTR", "Bank received", "Fee total"], x => [esc(x.student || ""), `<span class="mono">${esc(x.utr)}</span>`, inr(x.bank), inr(x.expected)])}
      ${sec("UTR not found in this report", "warn", res.not_found, ["Student", "UTR", "Fee total", "Paid from"], x => [esc(x.student || ""), `<span class="mono">${esc(x.utr)}</span>`, inr(x.expected), esc(x.payer || "")])}
      ${sec("Money received but no student claimed it", "info", res.unclaimed, ["UTR", "Amount", "Payer", "Date"], x => [`<span class="mono">${esc(x.utr)}</span>`, inr(x.amount), esc(x.payer || ""), esc(x.date || "")])}
      ${!res.verified.length && !res.mismatch.length && !res.not_found.length ? `<p class="muted">No student payments were waiting for a check.</p>` : ""}
      <button class="btn btn-ghost btn-sm" data-act="fee-bankxl" style="width:fit-content">${icon("download", "sm")} Download this result</button></div>`;
    refresh();
  } catch (err) { console.error(err); out.innerHTML = `<div class="alert bad">${icon("xc")}<div><p>${esc(errMsg(err))}</p></div></div>`; }
});
ACT["fee-bankxl"] = () => { const r = S.ui.bankRes || {}; saveXlsx(`bank-match-${TODAY}.xlsx`, [["Result", "Student", "UTR", "Bank amount", "Fee total", "Payer UPI", "Date"],
  ...(r.verified || []).map(x => ["Verified", x.student, x.utr, x.amount, x.amount, "", ""]), ...(r.mismatch || []).map(x => ["Amount mismatch", x.student, x.utr, x.bank, x.expected, "", ""]),
  ...(r.not_found || []).map(x => ["UTR not in report", x.student, x.utr, "", x.expected, x.payer || "", ""]), ...(r.unclaimed || []).map(x => ["Not claimed by any student", "", x.utr, Number(x.amount), "", x.payer || "", x.date || ""])], "match"); };

/* Excel export (also the file to edit for a bulk update) */
const FEE_XL_HEAD = ["Roll No", "Name", "Class", "Particulars", "Amount", "Due date", "Status", "Payment mode", "Paid on", "Receipt no", "UPI txn ID", "Payer UPI"];
ACT["fee-xlsx"] = () => { const st = { due: "Pending", paid: "Paid", waived: "Waived" };
  const rows = (S.data.fees || []).map(x => [feeRoll(x), feeStu(x)?.full_name || "", feeSp(x)?.section_id ? sectionLabel(feeSp(x).section_id) : "", x.fee_head, Number(x.amount), x.due_date || "", st[x.status] || x.status, x.payment_mode || "", x.paid_on || "", x.receipt_no || "", x.upi_txn || "", x.payer_upi || ""]);
  saveXlsx(`fees-${TODAY}.xlsx`, [FEE_XL_HEAD, ...rows], "fees"); };

/* Bulk update from Excel: matched by Roll Number + Particulars; new rows are added */
const FEE_COLS = { roll_no: ["rollno", "roll", "rollnumber", "collegeid", "collegeno", "studentid", "registerno", "regno"], fee_head: ["particulars", "feehead", "fee", "feename", "towards", "description"], amount: ["amount", "amt", "fees", "feeamount", "rs"], due_date: ["duedate", "due", "lastdate"], status: ["status", "feestatus"], payment_mode: ["paymentmode", "mode", "paymode"], paid_on: ["paidon", "paiddate", "dateofpayment", "paymentdate"] };
ACT["fee-bulk"] = () => openModal({ title: "Bulk update fees (Excel)", wide: true, body: `<div class="stack">
  <p class="muted">Each row is matched by <b>Roll No</b> and <b>Particulars</b>. If that student already has that fee, it is updated; if not, it is added. Blank cells keep the current value.</p>
  <div class="note-box"><b>Columns</b><span class="hint">Roll No, Particulars, Amount, Due date, Status (Pending / Paid / Waived), Payment mode, Paid on. Name and Class are only for your reference.</span></div>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn btn-ghost" data-act="fee-xltpl">${icon("download", "sm")} Blank template</button><button class="btn btn-ghost" data-act="fee-xlsx">${icon("download", "sm")} Current fees to edit</button></div>
  <label class="dropzone" for="feebulk-file">${icon("upload", "lg")}<b>Choose Excel file</b><span class="muted">.xlsx, .xls or .csv</span><input type="file" id="feebulk-file" accept=".xlsx,.xls,.csv" hidden data-change="feebulk"></label>
  <div id="feebulk-out"></div></div>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Close</button>` });
ACT["fee-xltpl"] = () => saveXlsx("fees-bulk-template.xlsx", [["Roll No", "Name", "Particulars", "Amount", "Due date", "Status", "Payment mode", "Paid on"], ["26BCS134", "(optional)", "Tuition fee – Semester I", 7500, "2026-12-31", "Pending", "", ""], ["26BCS135", "(optional)", "Tuition fee – Semester I", 7500, "2026-12-31", "Paid", "UPI", "2026-12-10"]], "fees");
document.addEventListener("change", async e => {
  if (e.target.dataset?.change !== "feebulk") return; const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  const out = document.getElementById("feebulk-out"); out.innerHTML = `<p class="muted"><span class="spin"></span> Reading ${esc(file.name)}…</p>`;
  try {
    const { rows, found } = await readSheet(file, FEE_COLS);
    if (!found.includes("roll_no") || !found.includes("fee_head")) throw new Error("The sheet needs a Roll No column and a Particulars column.");
    const stMap = s => { const k = normKey(s); return !k ? "" : ["pending", "due", "unpaid", "notpaid"].includes(k) ? "due" : ["paid", "received", "collected"].includes(k) ? "paid" : ["waived", "waiver", "concession", "exempt"].includes(k) ? "waived" : "?" + s; };
    const bad = [], send = [];
    rows.forEach(r => { const st = stMap(r.status); if (st.startsWith("?")) { bad.push({ row: r._n, roll_no: r.roll_no, error: `Status "${st.slice(1)}" is not Pending, Paid or Waived` }); return; }
      const amt = r.amount ? Number(String(r.amount).replace(/[₹,\s]|rs\.?/gi, "")) : null; if (r.amount && !(amt > 0)) { bad.push({ row: r._n, roll_no: r.roll_no, error: "Amount is not a number above zero" }); return; }
      send.push({ _n: r._n, roll_no: r.roll_no, fee_head: r.fee_head, amount: amt, due_date: normDate(r.due_date) || "", status: st, payment_mode: r.payment_mode || "", paid_on: normDate(r.paid_on) || "" }); });
    if (!send.length && !bad.length) throw new Error("No rows found under the header.");
    out.innerHTML = `<p class="muted"><span class="spin"></span> Updating ${send.length} rows…</p>`;
    let ins = 0, upd = 0; const errs = [...bad];
    for (let i = 0; i < send.length; i += 1000) { const r = await q(sb.rpc("fees_bulk_update", { p_rows: send.slice(i, i + 1000) })); ins += r.inserted; upd += r.updated; errs.push(...(r.errors || [])); }
    S.ui.feeBulkErrs = errs;
    out.innerHTML = `<div class="alert ${errs.length ? "warn" : "ok"}">${icon(errs.length ? "alert" : "ok")}<div><b>${upd} updated · ${ins} added${errs.length ? ` · ${errs.length} with problems` : ""}</b>${errs.length ? `<div class="tbl-wrap" style="max-height:220px;overflow:auto;margin-top:8px"><table><tr><th>Row</th><th>Roll No</th><th>Problem</th></tr>${errs.slice(0, 200).map(x => `<tr><td>${x.row}</td><td class="mono">${esc(x.roll_no || "")}</td><td>${esc(x.error)}</td></tr>`).join("")}</table></div><button class="btn btn-ghost btn-sm" data-act="fee-bulkerrs" style="margin-top:8px">${icon("download", "sm")} Download problems</button>` : ""}</div></div>`;
    if (ins || upd) refresh();
  } catch (err) { console.error(err); out.innerHTML = `<div class="alert bad">${icon("xc")}<div><p>${esc(errMsg(err))}</p></div></div>`; }
});
ACT["fee-bulkerrs"] = () => saveXlsx(`fee-upload-problems-${TODAY}.xlsx`, [["Row", "Roll No", "Problem"], ...(S.ui.feeBulkErrs || []).map(x => [x.row, x.roll_no || "", x.error])], "problems");

const FEE_TARGETS = [["class", "One class"], ["dept", "A whole department"], ["deptyear", "A department and year"], ["year", "One year, all departments"], ["all", "Every student in the college"], ["one", "One student (by roll number)"]];
const feeSections = v => L.sections.filter(s => v.target === "all" || (v.target === "class" ? s.id === v.section_id : (["dept", "deptyear"].includes(v.target) ? courseOf(s)?.department_id === v.department_id : true) && (["deptyear", "year"].includes(v.target) ? String(s.year) === String(v.year) : true)));
function feeToggle() {
  const t = document.querySelector('#fee-form select[name="target"]'); if (!t) return;
  const show = (n, on) => { const el = document.querySelector(`#fee-form [name="${n}"]`)?.closest(".field"); if (el) el.hidden = !on; };
  show("department_id", ["dept", "deptyear"].includes(t.value)); show("year", ["deptyear", "year"].includes(t.value)); show("section_id", t.value === "class"); show("roll_no", t.value === "one");
  const hint = document.getElementById("fee-scope"); if (hint) { const f = Object.fromEntries(new FormData(document.getElementById("fee-form"))); const n = t.value === "one" ? 0 : feeSections(f).length; hint.textContent = t.value === "one" ? "" : `This covers ${n} class${n === 1 ? "" : "es"}.`; }
}
document.addEventListener("change", e => { if (e.target.closest?.("#fee-form")) feeToggle(); });
ACT["fee-new"] = () => { openModal({ title: "Add fee", wide: true, body: `<form id="fee-form" data-form="fee" novalidate class="form-grid">
  ${fld({ n: "target", l: "Apply to", req: true, val: "class", opts: FEE_TARGETS })}
  ${fld({ n: "department_id", l: "Department", opts: deptOpts() })}
  ${fld({ n: "year", l: "Year", opts: [1, 2, 3, 4].map(y => [y, `${ROMAN[y]} year`]) })}
  ${fld({ n: "section_id", l: "Class", opts: secOpts() })}
  ${fld({ n: "roll_no", l: "Roll number", ph: "e.g. 26BCS134", attrs: 'autocomplete="off"' })}
  <div class="field full"><span class="hint" id="fee-scope"></span></div>
  ${fld({ n: "fee_head", l: "Particulars", req: true, ph: "e.g. Tuition fee – Semester III" })}
  ${fld({ n: "amount", l: "Amount (₹)", type: "number", req: true, attrs: 'min="1" step="0.01"' })}
  ${fld({ n: "due_date", l: "Due date", type: "date", req: true })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="fee-form" data-busy="Saving…">Add</button>` }); feeToggle(); };
async function studentByRoll(roll) {
  const k = String(roll || "").replace(/\s/g, "").toUpperCase(); if (!k) throw new Error("Enter the roll number.");
  let r = await q(sb.from("student_profiles").select("person_id,roll_no,register_no,person:people!student_profiles_person_id_fkey(full_name)").ilike("roll_no", likeEsc(k)).limit(3));
  if (!r.length) r = await q(sb.from("student_profiles").select("person_id,roll_no,register_no,person:people!student_profiles_person_id_fkey(full_name)").ilike("register_no", likeEsc(k)).limit(3));
  if (!r.length) throw new Error(`No student has roll number ${k}.`);
  if (r.length > 1) throw new Error(`${r.length} students share roll number ${k}. Fix the roll numbers in Students first.`);
  return r[0];
}
FORM.fee = async (v, btn) => {
  let ids, label;
  if (v.target === "one") { const r = await studentByRoll(v.roll_no); ids = [r.person_id]; label = `${one(r.person)?.full_name || ""} (Roll ${(r.roll_no || r.register_no || "").toUpperCase()})`; }
  else {
    if (v.target === "class" && !v.section_id) throw new Error("Choose a class.");
    if (["dept", "deptyear"].includes(v.target) && !v.department_id) throw new Error("Choose a department.");
    if (["deptyear", "year"].includes(v.target) && !v.year) throw new Error("Choose a year.");
    const secs = feeSections(v).map(s => s.id); if (!secs.length) throw new Error("No class matches that choice.");
    const rows = []; for (let i = 0; i < secs.length; i += 40) rows.push(...await fetchAll(() => sb.from("student_profiles").select("person_id").in("section_id", secs.slice(i, i + 40)).eq("status", "Active")));
    ids = [...new Set(rows.map(r => r.person_id))]; if (!ids.length) throw new Error("There are no active students in that choice.");
    label = `${ids.length} student${ids.length > 1 ? "s" : ""} in ${secs.length} class${secs.length > 1 ? "es" : ""}`;
  }
  const go = async () => { await q(sb.rpc("fees_bulk_insert", { p_rows: ids.map(id => ({ student_id: id, fee_head: v.fee_head, amount: Number(v.amount), due_date: v.due_date })) })); closeModal(); toast(`Fee added for ${ids.length > 1 ? ids.length + " students" : label}`); refresh(); };
  closeModal(); confirmBox("Add this fee?", `${esc(v.fee_head)} · ${inr(Number(v.amount))}${ids.length > 1 ? " each" : ""} · due ${fmtDate(v.due_date)}<br>For ${esc(label)}.${ids.length > 1 ? ` Total ${inr(Number(v.amount) * ids.length)}.` : ""}`, "Add fee", go, false);
};
ACT["fee-pay"] = t => openModal({ title: "Record payment", body: `<form id="pay-form" data-form="pay" novalidate class="stack"><input type="hidden" name="id" value="${t.dataset.id}">${fld({ n: "mode", l: "Payment mode", req: true, opts: ["Cash", "UPI", "Card", "Bank transfer", "Demand draft", "Cheque"] })}${fld({ n: "txn", l: "UPI / cheque / DD number (optional)", attrs: 'maxlength="35"' })}${fld({ n: "paid_on", l: "Paid on", type: "date", req: true, val: TODAY })}<p class="muted">A receipt number is generated automatically.</p></form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="pay-form">Save</button>` });
FORM.pay = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("fee_records").update({ status: "paid", payment_mode: v.mode, paid_on: v.paid_on, upi_txn: v.txn ? v.txn.replace(/\s/g, "").toUpperCase() : null, verify_status: "verified", verified_by: S.me.id, verified_at: new Date().toISOString() }).eq("id", v.id)); } finally { done(); } closeModal(); toast("Payment recorded"); refresh(); };
ACT["fee-waive"] = t => confirmBox("Waive this fee?", "The student will no longer owe it.", "Waive", async () => { await q(sb.from("fee_records").update({ status: "waived" }).eq("id", t.dataset.id)); toast("Fee waived", "info"); refresh(); }, false);
ACT["fee-del"] = t => confirmBox("Remove this fee record?", "It is deleted for good, whether pending, paid or waived. A paid record loses its receipt too.", "Delete", async () => { await q(sb.from("fee_records").delete().eq("id", t.dataset.id)); toast("Deleted", "info"); refresh(); });

ACT["fee-edit"] = t => { const x = (S.data.fees || []).find(f => f.id === t.dataset.id); if (!x) return; const st = feeStu(x);
  openModal({ title: "Edit fee", body: `<form id="feee-form" data-form="feeedit" novalidate class="form-grid"><input type="hidden" name="id" value="${x.id}">
  <div class="field full"><label>Student</label><div><b>${esc(st?.full_name || "")}</b> <span class="muted">Roll ${esc(feeRoll(x))}</span></div></div>
  ${fld({ n: "fee_head", l: "Particulars", req: true, val: x.fee_head, full: true })}${fld({ n: "amount", l: "Amount (₹)", type: "number", req: true, val: x.amount, attrs: 'min="1" step="0.01"' })}${fld({ n: "due_date", l: "Due date", type: "date", req: true, val: x.due_date })}
  ${fld({ n: "status", l: "Status", req: true, val: x.status, opts: [["due", "Pending"], ["paid", "Paid"], ["waived", "Waived"]] })}${fld({ n: "payment_mode", l: "Payment mode", val: x.payment_mode || "", opts: ["Cash", "UPI", "Card", "Bank transfer", "Demand draft", "Cheque"], hint: "Only for Paid." })}${fld({ n: "paid_on", l: "Paid on", type: "date", val: x.paid_on || "", hint: "Only for Paid." })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="feee-form" data-busy="Saving…">Save</button>` }); };
FORM.feeedit = async (v, btn) => {
  if (!(Number(v.amount) > 0)) throw new Error("Enter an amount above zero.");
  const paid = v.status === "paid", row = { fee_head: v.fee_head, amount: Number(v.amount), due_date: v.due_date, status: v.status, payment_mode: paid ? (v.payment_mode || "Cash") : null, paid_on: paid ? (v.paid_on || TODAY) : null };
  if (!paid) Object.assign(row, { receipt_no: null, verify_status: null });
  const done = await busyBtn(btn); try { await q(sb.from("fee_records").update(row).eq("id", v.id)); } finally { done(); }
  closeModal(); toast("Fee updated", "ok"); refresh();
};

/* ---------- Help desk ---------- */
LOAD.admin.helpdesk = () => need(["requests"]);
VIEWS.admin.helpdesk = () => {
  const f = S.ui.hdSt || "open", all = S.data.requests || [], list = all.filter(r => f === "all" || (f === "open" ? ["submitted", "in_progress"].includes(r.status) : !["submitted", "in_progress"].includes(r.status)));
  return `${pageHead("Help desk", "Student complaints, certificate requests and queries.")}
  <section class="card stack">${chips("hdSt", [["open", `Open (${all.filter(r => ["submitted", "in_progress"].includes(r.status)).length})`], ["closed", "Closed"], ["all", "All"]], f)}
  ${table(["Ref", "Student", "Request", "Sent to", "Date", "Status", ""], list.map(r => { const st = one(r.student); return `<tr><td class="mono" style="font-size:.78rem">${esc(r.ref_no)}</td><td><b>${esc(st?.full_name || "")}</b><div class="faint mono" style="font-size:.74rem">${esc(one(st?.student_profiles)?.register_no || "")}</div></td><td><span class="eyebrow">${esc(r.request_type)}</span><div><b>${esc(r.subject)}</b></div><div class="muted" style="font-size:.78rem;max-width:340px">${esc(r.details)}</div></td><td>${esc(r.assigned_to || "")}</td><td class="num">${fmtShort(istDay(r.created_at))}</td><td>${sbadge(stLabel(r.status))}</td><td class="r"><button class="btn btn-ghost btn-sm" data-act="hd-update" data-id="${r.id}">Update</button></td></tr>`; }), "No requests here.")}</section>`;
};
ACT["hd-update"] = t => {
  const r = S.data.requests.find(x => x.id === t.dataset.id), opts = r.request_type === "certificate" ? ["submitted", "in_progress", "ready", "rejected"] : ["submitted", "in_progress", "resolved", "rejected"];
  openModal({ title: `${esc(r.ref_no)} · ${esc(r.subject)}`, body: `<form id="hd-form" data-form="hd" novalidate class="stack"><input type="hidden" name="id" value="${r.id}"><p style="white-space:pre-wrap">${esc(r.details)}</p>${fld({ n: "status", l: "Status", req: true, val: r.status, opts: opts.map(o => [o, o === "ready" ? "Ready to collect" : stLabel(o)]) })}${fld({ n: "response", l: "Reply to student", type: "textarea", val: r.response || "", attrs: 'maxlength="1000"' })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="hd-form">Save</button>` });
};
FORM.hd = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("student_requests").update({ status: v.status, response: v.response || null }).eq("id", v.id)); } finally { done(); } closeModal(); toast("Request updated"); refresh(); };

/* ---------- Attendance overview ---------- */
LOAD.admin.attendance = () => need(["classAtt"]);
VIEWS.admin.attendance = () => {
  const dep = S.ui.atDep || "all";
  const rows = (S.data.classAtt || []).map(x => ({ ...x, cs: byId(L.allocations, x.class_subject_id) })).filter(x => x.cs && secInScope(x.cs.section_id) && (dep === "all" || deptOfSection(x.cs.section_id) === dep)).sort((a, b) => csLabel(a.cs).localeCompare(csLabel(b.cs)));
  return `${pageHead("Attendance overview", `Classes averaging below ${minAtt()}% are highlighted.`, rows.length ? `<button class="btn btn-ghost" data-act="att-csv">${icon("download", "sm")} Download CSV</button>` : "")}
  <section class="card stack"><div class="field" style="max-width:300px"><select class="input" data-ui="atDep" aria-label="Department"><option value="all">All departments</option>${deptsInScope().map(d => `<option value="${d.id}" ${d.id === dep ? "selected" : ""}>${esc(d.name)}</option>`).join("")}</select></div>
  ${table(["Class · Subject", "Faculty", ">Hours", ">Students", "Average"], rows.map(x => { const p = Number(x.conducted) ? pct(Number(x.attended), Number(x.conducted)) : null; return `<tr style="${p != null && p < minAtt() ? "background:var(--bad-soft)" : ""}"><td><b>${esc(csLabel(x.cs))}</b></td><td>${esc(staffName(x.cs.faculty_id))}</td><td class="r num">${x.sessions}</td><td class="r num">${x.students}</td><td style="min-width:140px">${p == null ? "–" : `<div class="row" style="flex-wrap:nowrap"><div style="flex:1">${bar(p, toneAtt(p))}</div><b class="num">${p}%</b></div>`}</td></tr>`; }), "No attendance recorded yet.")}</section>`;
};
ACT["att-csv"] = () => downloadText(`attendance-overview-${TODAY}.csv`, toCSV([["Class", "Subject", "Faculty", "Hours", "Students", "Attended", "Conducted", "Average %"], ...(S.data.classAtt || []).map(x => { const cs = byId(L.allocations, x.class_subject_id); return cs ? [sectionLabel(cs.section_id), subjectOf(cs)?.name || "", staffName(cs.faculty_id), x.sessions, x.students, x.attended, x.conducted, Number(x.conducted) ? pct(Number(x.attended), Number(x.conducted)) : ""] : null; }).filter(Boolean)]));

/* ---------- Start ---------- */

/* =====================================================================
   ADMIN · Excel bulk upload, bulk update and passwords
   ===================================================================== */
NAV.admin[2][1].push(["bulk", "Bulk Upload (Excel)", "upload"], ["passwords", "Passwords & Logins", "shield"]);

const XL_OK = () => !!window.XLSX;
const normKey = h => String(h || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const STU_COLS = {
  register_no: ["registerno", "regno", "register", "registernumber", "regnumber", "rollregister", "unireg", "uniregno", "universityregno", "universityregisterno", "universityregisternumber", "uregno"],
  full_name: ["fullname", "name", "studentname", "nameofthestudent"],
  email: ["email", "emailid", "mail", "emailaddress", "mailid"],
  phone: ["phone", "mobile", "mobileno", "phoneno", "mobilenumber", "phonenumber", "studentmobile", "stumobileno", "stumobile", "studentmobileno", "contact"],
  roll_no: ["rollno", "roll", "rollnumber", "collegeid", "collegeno", "studentid", "admissionno"],
  umis_no: ["umisno", "umis", "umisnumber", "umisid"],
  community: ["community", "caste", "communitycategory"],
  class: ["class", "classname", "classsection", "yrdegreebranchsection", "yrdegreebranch", "degreebranchsection", "yeardegreebranchsection", "classdetails"],
  course_code: ["course", "coursecode", "programme", "program", "programmecode"],
  year: ["year", "yr", "studyyear"],
  section: ["section", "sec"],
  semester: ["semester", "sem"],
  batch: ["batch", "batchyear"],
  dob: ["dob", "dateofbirth", "birthdate"],
  gender: ["gender", "sex"],
  blood_group: ["bloodgroup", "blood"],
  parent_name: ["parentname", "fathername", "guardian", "guardianname", "parent", "mothername"],
  parent_phone: ["parentphone", "parentmobile", "fatherphone", "fathermobile", "guardianphone", "parentno", "parentmobileno", "parentsmobileno", "parentcontact"],
  address: ["address", "residentialaddress"],
  stu_status: ["status", "studentstatus"],
  password: ["password", "pwd", "pass", "loginpassword"],
};
const STAFF_COLS = {
  full_name: ["fullname", "name", "staffname", "facultyname"],
  email: ["email", "emailid", "mail", "emailaddress", "mailid"],
  role: ["role", "type", "stafftype", "position"],
  department: ["department", "dept", "departmentcode", "deptcode", "departmentname"],
  employee_id: ["employeeid", "empid", "staffid", "employeecode", "empcode", "employeeno", "staffcode"],
  designation: ["designation", "title", "post"],
  phone: ["phone", "mobile", "mobileno", "phoneno", "mobilenumber", "contact"],
  password: ["password", "pwd", "pass", "loginpassword"],
};
const PW_COLS = { email: STU_COLS.email, password: STU_COLS.password };
const TEMPLATES = {
  students: { cols: ["register_no", "full_name", "email", "phone", "roll_no", "class", "semester", "batch", "dob", "gender", "blood_group", "parent_name", "parent_phone", "address", "umis_no", "community", "status", "password"],
    sample: ["24UCS001", "Priya S", "priya.s@tcas.net.in", "9876543210", "01", "", 1, "2024-2027", "2006-05-14", "Female", "B+", "S. Kumar", "9840012345", "Chromepet, Chennai", "9994880300", "BC", "Active", ""] },
  staff: { cols: ["full_name", "email", "role", "department", "employee_id", "designation", "phone", "password"],
    sample: ["Dr. R. Lakshmi", "lakshmi@tcas.net.in", "HOD", "CS", "TCAS101", "Associate Professor", "9876501234", ""] },
  passwords: { cols: ["email", "password"], sample: ["priya.s@tcas.net.in", "Welcome@2026"] },
};

/* ---------- helpers ---------- */
const ROMAN_NUM = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6 };
const toRomanYear = y => ROMAN[Number(y)] || String(y);
const secKey = s => String(s || "").toUpperCase().replace(/\b([1-6])\b/g, (_, d) => ROMAN[Number(d)]).replace(/[^A-Z0-9]/g, "");
const nkey = t => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const titleCase = t => String(t || "").toLowerCase().replace(/\b([a-z])/g, m => m.toUpperCase()).replace(/\bB\.sc\b/gi, "B.Sc").replace(/\bM\.sc\b/gi, "M.Sc").replace(/\bB\.com\b/gi, "B.Com").replace(/\bM\.com\b/gi, "M.Com").replace(/\bBca\b/g, "BCA").replace(/\bBba\b/g, "BBA").replace(/\bMca\b/g, "MCA");
function parseClass(text) {
  const t = String(text || "").trim().replace(/\s+/g, " ");
  const m = t.match(/^(VI|IV|V|I{1,3}|[1-6])(?:\s*(?:ST|ND|RD|TH))?(?:\s*(?:YEAR|YR))?[\s.\-]+(.+?)(?:\s*[-–(]\s*(?:SEC(?:TION)?\s*)?([A-Za-z])\)?)?$/i);
  if (!m) return null;
  const year = ROMAN_NUM[m[1].toUpperCase()] || Number(m[1]);
  return year ? { year, course: m[2].trim(), section: m[3] ? m[3].toUpperCase() : null } : null;
}
const subjKey = t => String(t || "").toUpperCase().replace(/\b(DEPARTMENT|DEPT|OF|IN|AND|THE|HONS|HONOURS)\b/g, " ").replace(/\b(B|M)\.?\s?(SC|COM|A|CA|BA|PHIL|ED)\b\.?/g, " ").replace(/[^A-Z0-9]/g, "");
function findCourse(text) {
  const k = nkey(text), sk = subjKey(text);
  const exact = L.courses.find(c => nkey(c.name) === k || nkey(c.code) === k); if (exact) return exact;
  if (!sk) return null;
  const hits = L.courses.filter(c => subjKey(c.name) === sk || subjKey(c.code) === sk || subjKey(c.code.split("-").slice(1).join("")) === sk);
  return hits.length === 1 ? hits[0] : null;
}
function findSection(row, fallback) {
  if (row.class) {
    const k = secKey(row.class);
    const hit = L.sections.find(s => secKey(sectionLabel(s)) === k || secKey(sectionLabel(s).replace("–", "")) === k);
    if (hit) return hit.id;
    const pc = parseClass(row.class);
    if (!pc) return { error: `Class "${row.class}" should start with the year, e.g. "I B.Sc. Microbiology" or "II BSC-CS – A".` };
    let c = findCourse(pc.course);
    if (!pc.section) { const t2 = pc.course.match(/^(.*\S)\s+([A-Za-z])$/); if (t2 && (findCourse(t2[1]) || !c)) { pc.course = t2[1]; pc.section = t2[2].toUpperCase(); c = findCourse(pc.course); } }
    if (c) {
      const secs = L.sections.filter(s => s.course_id === c.id && s.year === pc.year);
      const sec = pc.section ? secs.find(s => s.section === pc.section) : secs.length === 1 ? secs[0] : (secs.find(s => !s.section) || secs.find(s => s.section === "A"));
      if (sec) return sec.id;
    }
    return { missing: true, year: pc.year, section: pc.section || "", courseText: pc.course, course_id: c?.id || null, key: `${pc.year}|${nkey(c ? c.code : pc.course)}|${pc.section || ""}`, label: String(row.class).trim() };
  }
  if (row.course_code || row.year || row.section) {
    const c = findCourse(row.course_code);
    const yr = ROMAN_NUM[String(row.year || "").trim().toUpperCase()] || Number(row.year);
    const sec = String(row.section || "").trim().toUpperCase().replace(/^(NONE|NIL|NA|N\/A|-)$/, "");
    const hit = c && (L.sections.find(s => s.course_id === c.id && s.year === yr && s.section === sec) || (!sec && L.sections.filter(s => s.course_id === c.id && s.year === yr).length === 1 && L.sections.find(s => s.course_id === c.id && s.year === yr)));
    if (hit) return hit.id;
    if (!yr || !row.course_code) return { error: `No class for course "${row.course_code || ""}", year "${row.year || ""}", section "${sec || "none"}".` };
    return { missing: true, year: yr, section: sec, courseText: row.course_code, course_id: c?.id || null, key: `${yr}|${nkey(c ? c.code : row.course_code)}|${sec}`, label: `${toRomanYear(yr)} ${row.course_code}${sec ? " – " + sec : ""}` };
  }
  return fallback || null;
}
function guessCodes(courseText) {
  const t = String(courseText || "").toUpperCase().replace(/\s+/g, " ").trim();
  const m = t.match(/^((?:B|M)\.?\s?(?:SC|COM|A|CA|BA|PHIL|ED)\.?)\s*(.*)$/);
  const degree = m ? nkey(m[1]) : "", subject = (m ? m[2] : t).replace(/[^A-Z ]/g, " ").trim();
  const words = subject.split(/\s+/).filter(w => w && !["AND", "OF", "IN", "WITH", "THE"].includes(w));
  const ab = words.length > 1 ? words.map(w => w[0]).join("").slice(0, 6) : (words[0] || "GEN").slice(0, 3);
  return { courseCode: (degree ? degree + "-" : "") + ab, courseName: titleCase(courseText), deptCode: ab.replace(/[^A-Z]/g, "").padEnd(2, "X").slice(0, 8), deptName: titleCase(subject || courseText), years: /^M/.test(degree) ? 2 : 3 };
}
function cellStr(v) {
  if (v == null) return "";
  if (v instanceof Date) return iso(v);
  return String(v).trim();
}
function normDate(v) {
  if (!v) return null;
  if (v instanceof Date && !isNaN(v)) return iso(v);
  const s = String(v).trim(); let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))) return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  if (/^\d{5}$/.test(s)) { const d = new Date(Date.UTC(1899, 11, 30) + Number(s) * 86400000); return d.toISOString().slice(0, 10); }
  return "INVALID";
}
function normPhone(v) { if (!v) return ""; const first = String(v).split(/[\n,\/;&]|\s{2,}/).map(x => x.replace(/\D/g, "")).find(x => x.length >= 10); let d = first || String(v).replace(/\D/g, ""); if (d.length === 12 && d.startsWith("91")) d = d.slice(2); if (d.length === 11 && d.startsWith("0")) d = d.slice(1); return d; }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function parseCSV(text) {
  const out = []; let row = [], cur = "", q = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); out.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); out.push(row); }
  return out;
}
async function readSheet(file, colMap) {
  let aoa, sheetName = "CSV";
  if (!XL_OK()) {
    if (!/\.csv$/i.test(file.name)) throw new Error("The Excel reader did not load. Check the internet connection and reload, or save the sheet as .csv and upload that.");
    aoa = parseCSV(await file.text());
  } else {
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
    sheetName = wb.SheetNames[0];
    aoa = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, raw: true, defval: "" });
  }
  let hi = aoa.findIndex(r => r.some(c => { const k = normKey(c); return Object.values(colMap).some(a => a.includes(k)); }));
  if (hi < 0) throw new Error("Could not find a header row. Download the template and keep its first row of column names.");
  const head = aoa[hi].map(normKey), idx = {};
  Object.entries(colMap).forEach(([field, aliases]) => { const i = head.findIndex(h => aliases.includes(h)); if (i >= 0) idx[field] = i; });
  const rows = [];
  for (let r = hi + 1; r < aoa.length; r++) {
    const line = aoa[r]; if (!line || line.every(c => cellStr(c) === "")) continue;
    const o = { _n: r + 1 }; Object.entries(idx).forEach(([f, i]) => (o[f] = line[i] instanceof Date ? line[i] : cellStr(line[i]))); rows.push(o);
  }
  return { rows, found: Object.keys(idx), sheet: sheetName };
}
function saveXlsx(name, aoa, sheet = "Sheet1") {
  if (!XL_OK()) { downloadText(name.replace(/\.xlsx$/, ".csv"), toCSV(aoa)); return; }
  const ws = XLSX.utils.aoa_to_sheet(aoa.map(r => r.map(xlSafe))); ws["!cols"] = aoa[0].map((h, i) => ({ wch: Math.min(40, Math.max(String(h).length, ...aoa.slice(1, 50).map(r => String(r[i] ?? "").length)) + 2) }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, sheet); XLSX.writeFile(wb, name);
}
async function allPeople() { return fetchAll(() => sb.from("people").select("id,email,role,full_name,auth_user_id,is_active").order("email")); }
async function allProfiles() { return fetchAll(() => sb.from("student_profiles").select("person_id,register_no").order("register_no")); }
async function runPool(items, n, fn) { let i = 0; const workers = Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } }); await Promise.all(workers); }
function progress(done, total, label) { const el = $("#bulk-prog"); if (!el) return; el.hidden = false; el.innerHTML = `<div class="row between" style="font-size:.84rem"><b>${esc(label)}</b><span class="num">${done} / ${total}</span></div>${bar(total ? Math.round(done / total * 100) : 0, "ok")}`; }
const strongPw = () => { const a = "ABCDEFGHJKLMNPQRSTUVWXYZ", b = "abcdefghijkmnpqrstuvwxyz", d = "23456789", s = "@#$%&*"; const pick = x => x[crypto.getRandomValues(new Uint32Array(1))[0] % x.length]; const core = Array.from({ length: 6 }, () => pick(a + b + d)).join(""); return pick(a) + pick(b) + core + pick(d) + pick(s); };
async function setPasswords(items, onProgress) {
  const out = [];
  for (let i = 0; i < items.length; i += 200) {
    const chunk = items.slice(i, i + 200);
    const res = await q(sb.rpc("admin_set_passwords", { p_items: chunk.map(x => ({ person_id: x.person_id, password: x.password })) }));
    out.push(...res); onProgress && onProgress(Math.min(i + 200, items.length), items.length);
  }
  return out;
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div"); box.className = "confetti"; const colors = ["#8ED3F0", "#0B2545", "#F7E24B", "#FACC15", "#F472B6", "#A78BFA"];
  for (let i = 0; i < 70; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = colors[i % colors.length]; p.style.animationDelay = Math.random() * 0.35 + "s"; p.style.animationDuration = 1.6 + Math.random() * 1.4 + "s"; p.style.setProperty("--dx", (Math.random() * 200 - 100) + "px"); p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3500);
}

/* ---------- Bulk upload page ---------- */
LOAD.admin.bulk = () => need(["students"]);
VIEWS.admin.bulk = () => {
  const tab = S.ui.bulkTab || "students", B = S.ui.bulk && S.ui.bulk.kind === tab ? S.ui.bulk : null;
  const tpl = TEMPLATES[tab];
  const help = tab === "students"
    ? `<p class="muted">One row per student. <b>register_no, full_name, email</b> are required for new students. The <b>college sheet format</b> (S. No., COLLEGE ID, Name, DoB, Gender, Uni Reg No, UMIS No, Community, Yr, Degree, Branch &amp; Section, Stu Mobile No, e-mail ID, Address, Parent Mobile No) is read as it is: College ID becomes the roll number, Uni Reg No the register number, and the class is picked from the year, degree, branch and section (a missing class is offered for creation). If a student\'s e-mail is missing, mistyped or shared, the login e-mail is made from the College ID, such as 26bcs101@tcas.net.in. If an email already exists, that student is <b>updated</b> with the filled cells (empty cells are left unchanged). Use the <b>class</b> column (exact name from the Classes page) or pick one class below for the whole sheet. The <b>password</b> column is optional: when filled, the student can sign in straight away.</p>`
    : `<p class="muted">One row per staff member. <b>full_name, email, role</b> (Faculty, HOD or Admin), <b>department</b> (code such as CS) and <b>employee_id</b> are required for new staff. Existing emails are <b>updated</b>. Choosing HOD also makes the person head of that department. The <b>password</b> column is optional.</p>`;
  return `${pageHead("Bulk upload (Excel)", "Add or update many people at once from an Excel (.xlsx), .xls or .csv file.")}
  ${!XL_OK() ? `<div class="alert bad">${icon("alert")}<div><p>The Excel reader could not load. Check the internet connection and reload.</p></div></div>` : ""}
  <section class="card stack">${tabs("bulkTab", [["students", "Students"], ["staff", "Staff and HODs"]], tab)}
    <div class="steps-row">
      <div class="step-card"><span class="step-no">1</span><div><b>Get the template</b><p class="muted">Or export the current list, edit it and upload it back to update in bulk.</p><div class="row"><button class="btn btn-ghost btn-sm" data-act="xl-template" data-kind="${tab}">${icon("download", "sm")} Blank template</button>${tab === "students" ? `<button class="btn btn-ghost btn-sm" data-act="xl-college">${icon("download", "sm")} College sheet format</button>` : ""}<button class="btn btn-ghost btn-sm" data-act="xl-export" data-kind="${tab}">${icon("download", "sm")} Export current ${tab === "students" ? "students" : "staff"}</button></div></div></div>
      <div class="step-card"><span class="step-no">2</span><div><b>Fill it in Excel</b><p class="muted">Columns: <span class="mono" style="font-size:.76rem">${tpl.cols.join(", ")}</span></p></div></div>
      <div class="step-card"><span class="step-no">3</span><div><b>Upload and check</b><p class="muted">Every row is checked before anything is saved.</p></div></div>
    </div>
    ${help}
    <div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      ${tab === "students" ? `<div class="field"><label for="bk-sec">Class for rows without a class column</label><select class="input" id="bk-sec" data-ui="bulkSec"><option value="">— Use the class column —</option>${L.sections.map(s => `<option value="${s.id}" ${s.id === S.ui.bulkSec ? "selected" : ""}>${esc(sectionLabel(s))}</option>`).join("")}</select></div>` : ""}
      <label class="dropzone" for="bk-file">${icon("upload", "lg")}<b>Choose Excel file</b><span class="muted">.xlsx, .xls or .csv</span><input type="file" id="bk-file" accept=".xlsx,.xls,.csv" hidden data-change="bulkfile" data-kind="${tab}"></label>
    </div>
    <div id="bulk-prog" class="stack" hidden></div>
  </section>
  ${B ? bulkPreview(B) : ""}`;
};
function missingCard(M) {
  const deptSel = (k, m) => `<select class="input" id="mk-dept-${k}" data-mk="${k}" data-mkdept="1"><option value="__new">+ New department</option>${L.departments.map(d => `<option value="${d.id}" ${nkey(d.name) === nkey(m.deptName) || nkey(d.code) === nkey(m.deptCode) ? "selected" : ""}>${esc(d.name)} (${esc(d.code)})</option>`).join("")}</select>`;
  return `<div class="newclass stack"><div class="row" style="gap:10px">${icon("plus")}<div><b>New classes will be created</b><p class="muted" style="margin:0">These classes are not in the app yet. Check the names below; they are created when you click Save.</p></div></div>
  ${Object.entries(M).map(([key, m], i) => { const k = "c" + i; m._k = k; const deptFound = L.departments.some(d => nkey(d.name) === nkey(m.deptName) || nkey(d.code) === nkey(m.deptCode)); return `<div class="newclass-item"><div class="row between"><b>${esc(m.label)}</b><span class="muted">${m.rows} student${m.rows === 1 ? "" : "s"} · Year ${toRomanYear(m.year)} · Section ${esc(m.section || "None")}</span></div>
    ${m.course_id ? `<p class="muted" style="margin:6px 0 0">Course <b>${esc(byId(L.courses, m.course_id)?.name || "")}</b> exists; only the class is added.</p>` : `<div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-top:10px">
      <div class="field full"><label for="mk-course-${k}">Course</label><select class="input" id="mk-course-${k}" data-mk="${k}" data-mkcourse="1"><option value="__new">+ Create a new course</option>${L.courses.map(c => `<option value="${c.id}">Use existing: ${esc(c.name)} (${esc(c.code)})</option>`).join("")}</select></div>
      <div class="field mk-nc-${k}"><label for="mk-cc-${k}">Course code</label><input class="input" id="mk-cc-${k}" value="${esc(m.courseCode)}" maxlength="16" style="text-transform:uppercase"></div>
      <div class="field mk-nc-${k}"><label for="mk-cn-${k}">Course name</label><input class="input" id="mk-cn-${k}" value="${esc(m.courseName)}"></div>
      <div class="field mk-nc-${k}"><label for="mk-dept-${k}">Department</label>${deptSel(k, m)}</div>
      <div class="field mk-nc-${k} mk-new-${k}" ${deptFound ? "hidden" : ""}><label for="mk-dc-${k}">New dept code</label><input class="input" id="mk-dc-${k}" value="${esc(m.deptCode)}" maxlength="8" style="text-transform:uppercase"></div>
      <div class="field mk-nc-${k} mk-new-${k}" ${deptFound ? "hidden" : ""}><label for="mk-dn-${k}">New dept name</label><input class="input" id="mk-dn-${k}" value="${esc(m.deptName)}"></div></div>`}</div>`; }).join("")}</div>`;
}
document.addEventListener("change", e => {
  const k = e.target.dataset?.mkcourse && e.target.dataset.mk; if (!k) return;
  const isNew = e.target.value === "__new";
  $$(".mk-nc-" + k).forEach(el => { el.hidden = !isNew || (el.classList.contains("mk-new-" + k) && $("#mk-dept-" + k)?.value !== "__new"); });
});
document.addEventListener("change", e => { const k = e.target.dataset?.mkdept && e.target.dataset.mk; if (!k) return; $$(".mk-new-" + k).forEach(el => (el.hidden = e.target.value !== "__new")); });
async function createMissingClasses(M) {
  const map = {};
  for (const [key, m] of Object.entries(M)) {
    const k = m._k; let courseId = m.course_id;
    const pick = $("#mk-course-" + k)?.value; if (!courseId && pick && pick !== "__new") courseId = pick;
    if (!courseId) {
      const code = ($("#mk-cc-" + k)?.value || m.courseCode).trim().toUpperCase(), name = ($("#mk-cn-" + k)?.value || m.courseName).trim();
      if (!code || name.length < 3) throw new Error(`Enter a course code and name for "${m.label}".`);
      let deptId = $("#mk-dept-" + k)?.value || "__new";
      if (deptId === "__new") {
        const dc = ($("#mk-dc-" + k)?.value || m.deptCode).trim().toUpperCase(), dn = ($("#mk-dn-" + k)?.value || m.deptName).trim();
        if (!/^[A-Z]{2,8}$/.test(dc)) throw new Error(`Department code for "${m.label}" must be 2–8 capital letters.`);
        const ex = L.departments.find(d => d.code === dc);
        deptId = ex ? ex.id : (await q(sb.from("departments").insert({ code: dc, name: dn || dc }).select("id").single())).id;
        await loadLookups();
      }
      const exC = L.courses.find(c => c.code === code);
      courseId = exC ? exC.id : (await q(sb.from("courses").insert({ code, name, department_id: deptId, duration_years: m.years || 3 }).select("id").single())).id;
      await loadLookups();
    }
    const exS = L.sections.find(s => s.course_id === courseId && s.year === m.year && s.section === m.section);
    map[key] = exS ? exS.id : (await q(sb.from("class_sections").insert({ course_id: courseId, year: m.year, section: m.section }).select("id").single())).id;
  }
  await loadLookups();
  return map;
}
function bulkPreview(B) {
  const ok = B.rows.filter(r => r.status !== "error"), bad = B.rows.filter(r => r.status === "error");
  const nNew = ok.filter(r => r.status === "new").length, nUpd = ok.filter(r => r.status === "update").length;
  const isStu = B.kind === "students";
  return `<section class="card stack"><div class="row between"><div><h3>${esc(B.file)}</h3><p class="muted">${B.rows.length} rows · <b style="color:var(--ok)">${nNew} new</b> · <b style="color:var(--sky-ink)">${nUpd} to update</b> · <b style="color:var(--bad)">${bad.length} with errors</b></p></div>
    <div class="row">${bad.length ? `<button class="btn btn-ghost btn-sm" data-act="xl-errors">${icon("download", "sm")} Error list</button>` : ""}<button class="btn btn-ghost btn-sm" data-act="bulk-clear">Clear</button>${B.done ? "" : `<button class="btn btn-primary" data-act="bulk-run" ${ok.length ? "" : "disabled"}>${icon("upload", "sm")} Save ${ok.length} row${ok.length === 1 ? "" : "s"}</button>`}</div></div>
    ${bad.length && !B.done ? `<div class="alert warn">${icon("alert")}<div><p>Rows with errors are skipped. Fix them in Excel and upload again later, or save the good rows now.</p></div></div>` : ""}
    ${!B.done && B.missing && Object.keys(B.missing).length ? missingCard(B.missing) : ""}
    ${B.done ? `<div class="alert ok">${icon("ok")}<div><b>Upload finished</b><p>${B.done}</p></div></div>` : ""}
    ${table(["Row", isStu ? "Register No." : "Employee ID", "Name", "Email", isStu ? "Class" : "Role · Dept", "Result"], B.rows.slice(0, 1000).map(r => `<tr class="${r.status === "error" ? "row-bad" : ""}"><td class="num">${r._n}</td><td class="mono">${esc(isStu ? r.register_no || "" : r.employee_id || "")}</td><td><b>${esc(r.full_name || "")}</b></td><td>${esc(r.email || "")}</td><td>${isStu ? esc(r._sec ? sectionLabel(r._sec) : r._missing ? r.class + " (new)" : r._secKeep ? "(unchanged)" : "") : esc((r._role ? ROLE_LABEL[r._role] : "") + (r._dept ? " · " + (byId(L.departments, r._dept)?.code || "") : ""))}</td><td>${r.status === "error" ? `<span class="badge bad">Error</span> <span style="font-size:.8rem">${esc(r.msg)}</span>` : r.result ? (r.result.startsWith("Failed") ? `<span class="badge bad">Failed</span> <span style="font-size:.8rem">${esc(r.result)}</span>` : `<span class="badge ok">${esc(r.result)}</span>`) : r.status === "new" ? badge("New", "ok") : badge("Update", "info")}${r.password && !r.result ? ` ${badge("+ password", "navy")}` : ""}</td></tr>`), "No rows found in the file.")}
  </section>`;
}
ACT["xl-template"] = t => { const T = TEMPLATES[t.dataset.kind]; saveXlsx(`tagore-connect-${t.dataset.kind}-template.xlsx`, [T.cols, T.sample], t.dataset.kind); };
ACT["xl-college"] = () => saveXlsx("TAGORE-DATA-student-sheet-format.xlsx", [["S. No.", "COLLEGE ID", "Name", "DoB", "Gender", "Uni Reg No", "UMIS No", "Community", "Yr, Degree, Branch & Section", "Stu Mobile No", "e-mail ID", "Address", "Parent Mobile No"], [1, "26BCS101", "AJAY KUMARAN S", "2009-03-03", "Male", "222607664", "9994880300", "BC", "I B.Sc. Computer Science A", "9445307648", "student@gmail.com", "No. 16, Bharathiyar Street, Chennai", "9445307648"]], "STU ON ROLL");
ACT["xl-export"] = async t => {
  try {
    if (t.dataset.kind === "students") {
      const st = S.data.students || await FETCH.students();
      saveXlsx(`students-${TODAY}.xlsx`, [TEMPLATES.students.cols, ...st.map(s => { const p = one(s.person) || {}; return [s.register_no, p.full_name, p.email, p.phone || "", s.roll_no || "", s.section_id ? sectionLabel(s.section_id) : "", s.semester || "", s.batch || "", s.dob || "", s.gender || "", s.blood_group || "", s.parent_name || "", s.parent_phone || "", s.address || "", s.umis_no || "", s.community || "", s.status || "Active", ""]; })], "students");
    } else {
      saveXlsx(`staff-${TODAY}.xlsx`, [TEMPLATES.staff.cols, ...L.staff.map(p => { const fp = byId(L.fprofiles, p.id) || {}; return [p.full_name, p.email, ROLE_LABEL[p.role], byId(L.departments, p.department_id)?.code || "", fp.employee_id || "", fp.designation || "", p.phone || "", ""]; })], "staff");
    }
  } catch (e) { toast(errMsg(e), "bad"); }
};
ACT["bulk-clear"] = () => { S.ui.bulk = null; rerender(); };
ACT["xl-errors"] = () => { const B = S.ui.bulk; saveXlsx(`upload-errors-${TODAY}.xlsx`, [["Row", "Name", "Email", "Problem"], ...B.rows.filter(r => r.status === "error" || (r.result || "").startsWith("Failed")).map(r => [r._n, r.full_name || "", r.email || "", r.msg || r.result])], "errors"); };

document.addEventListener("change", async e => {
  if (e.target.dataset.change !== "bulkfile") return;
  const f = e.target.files[0], kind = e.target.dataset.kind; e.target.value = ""; if (!f) return;
  if (f.size > 10 * 1048576) { toast("File is larger than 10 MB.", "bad"); return; }
  try {
    toast("Reading " + f.name + "…", "info");
    const { rows, found } = await readSheet(f, kind === "students" ? STU_COLS : STAFF_COLS);
    if (!rows.length) throw new Error("The sheet has no data rows.");
    if (rows.length > 5000) throw new Error("Upload at most 5,000 rows at a time.");
    const [people, profs] = await Promise.all([allPeople(), kind === "students" ? allProfiles() : Promise.resolve([])]);
    const byEmail = Object.fromEntries(people.filter(p => p.email).map(p => [p.email.toLowerCase(), p]));
    const regOwner = Object.fromEntries(profs.map(p => [p.register_no.toUpperCase(), p.person_id]));
    const empOwner = Object.fromEntries(L.fprofiles.map(p => [String(p.employee_id).toUpperCase(), p.person_id]));
    const seenE = new Set(), seenID = new Set(), missing = {};
    rows.forEach(r => {
      const err = m => { r.status = "error"; r.msg = m; };
      r.email = (r.email || "").toLowerCase();
      if (kind === "students") {
        /* a student sheet may have personal e-mails that are missing, mistyped or shared: keep the good ones, otherwise make the login from the College ID */
        const raw = String(r.email || "").trim(); r.personal_email = EMAIL_RE.test(raw) ? raw : "";
        if (!EMAIL_RE.test(raw) || seenE.has(raw) || (byEmail[raw] && byEmail[raw].role !== "student")) { const base = nkey(r.roll_no || r.register_no).toLowerCase(); if (base) { r.email = base + "@tcas.net.in"; r._gen = true; } }
      }
      if (!r.email) return err("Email is missing.");
      if (!EMAIL_RE.test(r.email)) return err("Email is not valid.");
      if (seenE.has(r.email)) return err("This email appears twice in the file."); seenE.add(r.email);
      let ex = byEmail[r.email]; r._existing = ex?.id || null; r.status = ex ? "update" : "new"; if (r._gen) r.msg = "Login e-mail made from the College ID" + (r.personal_email ? " (the sheet e-mail is already used)" : " (the e-mail in the sheet is missing or not valid)");
      if (r.phone) { r.phone = normPhone(r.phone); if (!/^[6-9]\d{9}$/.test(r.phone)) return err("Mobile must be a 10-digit Indian number."); }
      if (r.password && String(r.password).length < 8) return err("Password must be at least 8 characters.");
      if (kind === "students") {
        if (ex && ex.role !== "student") return err(`This email belongs to a staff member (${ROLE_LABEL[ex.role]}).`);
        if (!r.register_no && !ex && r.roll_no) { r.register_no = String(r.roll_no).replace(/\s/g, "").toUpperCase(); r._regFromRoll = true; }
        if (r.register_no) { r.register_no = r.register_no.replace(/\s/g, "").toUpperCase(); if (!/^[A-Z0-9]{4,20}$/.test(r.register_no)) return err("Register number must be 4–20 letters or digits."); const own = regOwner[r.register_no]; if (own && own !== ex?.id) return err("Register number already belongs to another student."); if (seenID.has(r.register_no)) return err("Register number appears twice in the file."); seenID.add(r.register_no); }
        if (!ex) { if (!r.register_no) return err("Register number is required for a new student."); if (!r.full_name || r.full_name.length < 2) return err("Name is required."); }
        const sec = findSection(r, S.ui.bulkSec);
        if (sec && sec.error) return err(sec.error);
        if (sec && sec.missing) { missing[sec.key] = missing[sec.key] || { ...sec, rows: 0 }; missing[sec.key].rows++; r._missing = sec.key; }
        if (!sec && !ex) return err("No class: add a class column or choose a class above.");
        if (sec && !sec.missing) r._sec = sec; else if (!sec) r._secKeep = true;
        if (r.dob) { r.dob = normDate(r.dob); if (r.dob === "INVALID") return err("Date of birth must be like 2006-05-14 or 14/05/2006."); }
        if (r.parent_phone) { r.parent_phone = normPhone(r.parent_phone); if (!/^[6-9]\d{9}$/.test(r.parent_phone)) return err("Parent mobile must be a 10-digit number."); }
        if (r.blood_group) { const bg = r.blood_group.toUpperCase().replace(/\s/g, "").replace(/(VE|IVE|POSITIVE)$/, "").replace(/NEGATIVE$/, "-").replace(/\+$/, "+"); const mm = bg.match(/^(AB|A|B|O)(\+|-|POS|NEG)?/); r.blood_group = mm ? mm[1] + (mm[2] === "-" || mm[2] === "NEG" ? "-" : "+") : r.blood_group; }
        if (r.umis_no) r.umis_no = String(r.umis_no).replace(/\s/g, ""); if (r.community) r.community = String(r.community).trim().toUpperCase();
        if (r.gender) { const g = r.gender.toLowerCase(); r.gender = g.startsWith("f") ? "Female" : g.startsWith("m") ? "Male" : "Other"; }
        if (r.stu_status) { const v = r.stu_status.toLowerCase(); r.stu_status = v.startsWith("alum") ? "Alumni" : v.startsWith("dis") ? "Discontinued" : v.startsWith("act") ? "Active" : "BAD"; if (r.stu_status === "BAD") return err("Status must be Active, Discontinued or Alumni."); }
        if (r.semester && !(Number(r.semester) >= 1 && Number(r.semester) <= 12)) return err("Semester must be 1–12.");
      } else {
        if (ex && ex.role === "student") return err("This email belongs to a student.");
        const rl = (r.role || "").toLowerCase();
        r._role = /hod|head/.test(rl) ? "hod" : /admin/.test(rl) ? "admin" : rl ? "faculty" : ex ? ex.role : "";
        if (!r._role) return err("Role is required (Faculty, HOD or Admin).");
        if (r.department) { const d = L.departments.find(x => x.code.toUpperCase() === r.department.toUpperCase() || x.name.toUpperCase() === r.department.toUpperCase()); if (!d) return err(`Department "${r.department}" not found. Use a code from the Departments page.`); r._dept = d.id; }
        if (!ex && r.full_name) { const nm = nkey(r.full_name), cand = people.filter(p => !p.email && p.role !== "student" && nkey(p.full_name) === nm && (!r._dept || p.department_id === r._dept)); if (cand.length === 1) { ex = cand[0]; r._existing = ex.id; r.status = "update"; r.msg = "Adds email to the existing staff member"; } }
        if (!ex) { if (!r.full_name || r.full_name.length < 2) return err("Name is required."); if (r._role !== "admin" && !r._dept) return err("Department is required for Faculty and HOD."); if (r._role !== "admin" && !r.employee_id) return err("Employee ID is required."); }
        if (r.employee_id) { const own = empOwner[r.employee_id.toUpperCase()]; if (own && own !== ex?.id) return err("Employee ID already belongs to another staff member."); if (seenID.has(r.employee_id.toUpperCase())) return err("Employee ID appears twice in the file."); seenID.add(r.employee_id.toUpperCase()); }
        if (ex && ex.id === S.me.id && r._role !== "admin") return err("You cannot change your own role.");
      }
    });
    Object.values(missing).forEach(m => Object.assign(m, guessCodes(m.courseText)));
    S.ui.bulk = { kind, file: f.name, rows, found, missing }; rerender();
    const bad = rows.filter(r => r.status === "error").length;
    toast(`${rows.length} rows read${bad ? `, ${bad} with errors` : ""}. Check the list, then click Save.`, bad ? "info" : "ok");
  } catch (err) { toast(errMsg(err), "bad"); }
});

ACT["bulk-run"] = async t => {
  const B = S.ui.bulk; if (!B) return;
  const rows = B.rows.filter(r => r.status !== "error"), done = await busyBtn(t);
  let created = 0, updated = 0, failed = 0; const pw = [];
  const fail = (r, e) => { r.result = "Failed: " + errMsg(e); failed++; };
  try {
    if (B.kind === "students") {
      if (B.missing && Object.keys(B.missing).length) {
        progress(0, rows.length, "Creating new classes");
        const map = await createMissingClasses(B.missing);
        rows.forEach(r => { if (r._missing) r._sec = map[r._missing]; });
        B.missing = {};
      }
      const fresh = rows.filter(r => r.status === "new"), upd = rows.filter(r => r.status === "update");
      const prof = r => { const o = {}; ["roll_no", "batch", "dob", "gender", "blood_group", "parent_name", "parent_phone", "address", "umis_no", "community", "personal_email"].forEach(k => { if (r[k]) o[k] = r[k]; }); if (r.semester) o.semester = Number(r.semester); if (r.stu_status) o.status = r.stu_status; if (r._sec) o.section_id = r._sec; if (r.register_no) o.register_no = r.register_no; return o; };
      const insertOne = async r => { const p = await q(sb.from("people").insert({ full_name: r.full_name, email: r.email, phone: r.phone || null, role: "student", department_id: deptOfSection(r._sec) || null }).select("id").single()); try { await q(sb.from("student_profiles").insert({ ...prof(r), person_id: p.id })); } catch (e) { await sb.from("people").delete().eq("id", p.id); throw e; } r._existing = p.id; r.result = "Added"; created++; };
      for (let i = 0; i < fresh.length; i += 200) {
        const chunk = fresh.slice(i, i + 200);
        try {
          const ppl = await q(sb.from("people").insert(chunk.map(r => ({ full_name: r.full_name, email: r.email, phone: r.phone || null, role: "student", department_id: deptOfSection(r._sec) || null }))).select("id,email"));
          const idOf = Object.fromEntries(ppl.map(p => [p.email, p.id]));
          try { await q(sb.from("student_profiles").insert(chunk.map(r => ({ ...prof(r), person_id: idOf[r.email] })))); chunk.forEach(r => { r._existing = idOf[r.email]; r.result = "Added"; }); created += chunk.length; }
          catch (e) { await sb.from("people").delete().in("id", ppl.map(p => p.id)); throw e; }
        } catch (e) { for (const r of chunk) { try { await insertOne(r); } catch (e2) { fail(r, e2); } } }
        progress(Math.min(i + 200, fresh.length), rows.length, "Adding new students");
      }
      let n = 0;
      await runPool(upd, 6, async r => {
        try {
          const pp = {}; if (r.full_name) pp.full_name = r.full_name; if (r.phone) pp.phone = r.phone; if (r._sec) pp.department_id = deptOfSection(r._sec) || null;
          if (Object.keys(pp).length) await q(sb.from("people").update(pp).eq("id", r._existing));
          const pr = prof(r); if (Object.keys(pr).length) { const ex = await q(sb.from("student_profiles").update(pr).eq("person_id", r._existing).select("person_id")); if (!ex.length) { if (!r.register_no) throw new Error("No student record yet: add register_no."); await q(sb.from("student_profiles").insert({ ...pr, person_id: r._existing })); } }
          r.result = "Updated"; updated++;
        } catch (e) { fail(r, e); }
        progress(fresh.length + ++n, rows.length, "Updating existing students");
      });
    } else {
      let n = 0;
      await runPool(rows, 4, async r => {
        try {
          let id = r._existing;
          const pp = { role: r._role }; if (r.full_name) pp.full_name = r.full_name; if (r.phone) pp.phone = r.phone; if (r._dept) pp.department_id = r._dept;
          if (id) await q(sb.from("people").update(r.email ? { ...pp, email: r.email } : pp).eq("id", id));
          else { id = (await q(sb.from("people").insert({ ...pp, email: r.email, department_id: r._dept || null }).select("id").single())).id; r._existing = id; }
          if (r.employee_id || r.designation) {
            const cur = byId(L.fprofiles, id);
            if (cur) await q(sb.from("faculty_profiles").update({ ...(r.employee_id ? { employee_id: r.employee_id } : {}), ...(r.designation ? { designation: r.designation } : {}) }).eq("person_id", id));
            else if (r.employee_id) await q(sb.from("faculty_profiles").insert({ person_id: id, employee_id: r.employee_id, designation: r.designation || (r._role === "hod" ? "Head of Department" : r._role === "admin" ? "Administrator" : "Faculty") }));
          }
          if (r._role === "hod" && (r._dept || byId(L.staff, id)?.department_id)) await q(sb.from("departments").update({ hod_id: id }).eq("id", r._dept || byId(L.staff, id).department_id));
          r.result = r.status === "new" ? "Added" : "Updated"; r.status === "new" ? created++ : updated++;
        } catch (e) { fail(r, e); }
        progress(++n, rows.length, "Saving staff");
      });
      await loadLookups();
    }
    rows.filter(r => r.password && r._existing && !(r.result || "").startsWith("Failed")).forEach(r => pw.push({ person_id: r._existing, password: String(r.password), r }));
    let pwOk = 0;
    if (pw.length) {
      const res = await setPasswords(pw, (d, tt) => progress(d, tt, "Setting passwords"));
      res.forEach((x, i) => { if (x.ok) { pwOk++; pw[i].r.result += " + login ready"; } else pw[i].r.result += ` (password not set: ${x.error})`; });
    }
    B.done = `${created} added, ${updated} updated${failed ? `, ${failed} failed` : ""}${pw.length ? `. Sign-in accounts ready for ${pwOk} of ${pw.length}.` : "."}`;
    if (created + updated) confetti();
    toast(B.done, failed ? "info" : "ok");
  } catch (e) { toast(errMsg(e), "bad"); }
  finally { done(); }
  S.data.students = null; await refresh();
};

/* ---------- Passwords & logins ---------- */
LOAD.admin.passwords = () => need(["students"]);
function pwTargets(group) {
  const staff = L.staff.filter(p => p.id !== S.me.id).map(p => ({ id: p.id, name: p.full_name, email: p.email, idno: byId(L.fprofiles, p.id)?.employee_id || "", role: p.role, active: p.is_active, account: !!p.auth_user_id, where: deptName(p.department_id) }));
  const studs = (S.data.students || []).map(s => { const p = one(s.person) || {}; return { id: s.person_id, name: p.full_name || "", email: p.email || "", idno: s.register_no, role: "student", active: p.is_active !== false, account: !!p.auth_user_id, where: s.section_id ? sectionLabel(s.section_id) : "", sec: s.section_id }; });
  if (group === "staff") return staff.filter(p => !PRIV.includes(p.role));
  if (group === "faculty") return staff.filter(p => p.role === "faculty");
  if (group === "hod") return staff.filter(p => p.role === "hod");
  if (group === "admin") return staff.filter(p => PRIV.includes(p.role));
  if (group === "students") return studs;
  if (group && group.startsWith("sec:")) return studs.filter(s => s.sec === group.slice(4));
  return [...staff, ...studs];
}
VIEWS.admin.passwords = () => {
  const g = S.ui.pwGroup || "staff", mode = S.ui.pwMode || "pattern", onlyNew = S.ui.pwOnlyNew !== "0";
  const all = pwTargets(g).filter(p => p.active), list = onlyNew ? all.filter(p => !p.account) : all;
  const qq = (S.ui.crudQ || "").toLowerCase(), everyone = pwTargets("all").filter(p => !qq || (p.name + p.email + p.idno).toLowerCase().includes(qq));
  const R = S.data.pwResult;
  return `${pageHead("Passwords & logins", "Create sign-in accounts and set or reset passwords. People can sign in immediately; no email confirmation is needed.")}
  <div class="alert info">${icon("info")}<div><p>Passwords are stored encrypted and <b>cannot be viewed later</b>. Download the login sheet right after setting them, and ask people to change their password with “Forgot password?” if needed.</p></div></div>
  <div class="grid g2">
    ${card("Bulk: set passwords for a group", `<div class="stack">
      <div class="field"><label for="pw-g">Who</label><select class="input" id="pw-g" data-ui="pwGroup"><option value="staff" ${g === "staff" ? "selected" : ""}>All faculty and HODs</option><option value="faculty" ${g === "faculty" ? "selected" : ""}>Faculty only</option><option value="hod" ${g === "hod" ? "selected" : ""}>HODs only</option><option value="students" ${g === "students" ? "selected" : ""}>All students</option>${L.sections.map(s => `<option value="sec:${s.id}" ${g === "sec:" + s.id ? "selected" : ""}>Students of ${esc(sectionLabel(s))}</option>`).join("")}</select></div>
      <div class="field"><label for="pw-o">Include</label><select class="input" id="pw-o" data-ui="pwOnlyNew"><option value="1" ${onlyNew ? "selected" : ""}>Only people without a sign-in account yet</option><option value="0" ${!onlyNew ? "selected" : ""}>Everyone in the group (resets existing passwords)</option></select></div>
      <div class="field"><label for="pw-m">Password</label><select class="input" id="pw-m" data-ui="pwMode"><option value="pattern" ${mode === "pattern" ? "selected" : ""}>Prefix + Register No. / Employee ID</option><option value="same" ${mode === "same" ? "selected" : ""}>Same password for everyone</option><option value="random" ${mode === "random" ? "selected" : ""}>A different random password for each person</option></select></div>
      ${mode === "pattern" ? `<div class="field"><label for="pw-prefix">Prefix</label><input class="input" id="pw-prefix" value="${esc(S.ui.pwPrefix ?? "Tcas@")}" maxlength="20" data-ui="pwPrefix"><span class="hint">Example: ${esc((S.ui.pwPrefix ?? "Tcas@") + (list[0]?.idno || "24UCS001"))}</span></div>` : ""}
      ${mode === "same" ? `<div class="field"><label for="pw-same">Password for everyone</label><input class="input" id="pw-same" type="text" minlength="8" placeholder="At least 8 characters" autocomplete="off"></div>` : ""}
      <div class="row between"><span class="muted"><b>${list.length}</b> ${list.length === 1 ? "person" : "people"} will get a password</span><button class="btn btn-primary" data-act="pw-bulk" ${list.length ? "" : "disabled"}>${icon("shield", "sm")} Set passwords</button></div>
      <div id="bulk-prog" class="stack" hidden></div></div>`)}
    ${card("Bulk: passwords from Excel", `<div class="stack"><p class="muted">Upload a sheet with two columns: <span class="mono">email</span> and <span class="mono">password</span> (at least 8 characters). Works for staff and students.</p>
      <div class="row"><button class="btn btn-ghost btn-sm" data-act="xl-template" data-kind="passwords">${icon("download", "sm")} Template</button></div>
      <label class="dropzone" for="pw-file">${icon("upload", "lg")}<b>Choose Excel file</b><span class="muted">.xlsx, .xls or .csv</span><input type="file" id="pw-file" accept=".xlsx,.xls,.csv" hidden data-change="pwfile"></label></div>`)}
  </div>
  ${R ? `<section class="card stack"><div class="row between"><div><h3>Result</h3><p class="muted">${R.ok} of ${R.items.length} passwords set${R.items.length - R.ok ? `, ${R.items.length - R.ok} failed` : ""}.</p></div><button class="btn btn-primary" data-act="pw-sheet">${icon("download", "sm")} Download login sheet (Excel)</button></div>
    ${table(["Name", "Email", "ID", "Password", "Status"], R.items.slice(0, 300).map(x => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.email)}</td><td class="mono">${esc(x.idno || "")}</td><td class="mono">${x.ok ? esc(x.password) : "–"}</td><td>${x.ok ? badge(x.result === "created" ? "Account created" : "Password reset", "ok") : `<span class="badge bad">Failed</span> <span style="font-size:.8rem">${esc(x.error)}</span>`}</td></tr>`))}</section>` : ""}
  <section class="card stack"><div class="row between"><h3>Individual passwords</h3>${searchBox("Search name, email or ID")}</div>
    ${table(["Name", "Role", "ID", "Class / Dept", "Account", ""], everyone.slice(0, 300).map(p => `<tr style="${p.active ? "" : "opacity:.55"}"><td><b>${esc(p.name)}</b><div class="faint" style="font-size:.74rem">${esc(p.email)}</div></td><td>${badge(ROLE_LABEL[p.role], p.role === "student" ? "plain" : p.role === "hod" ? "warn" : p.role === "admin" ? "navy" : "info")}</td><td class="mono">${esc(p.idno || "")}</td><td>${esc(p.where || "")}</td><td>${!p.active ? sbadge("Disabled") : p.account ? badge("Can sign in", "ok") : badge("No account yet", "plain")}</td><td class="r">${p.active ? `<button class="btn btn-ghost btn-sm" data-act="pw-one" data-id="${p.id}">${icon("shield", "sm")} ${p.account ? "Reset" : "Create login"}</button>` : ""}</td></tr>`), "No people yet. Add staff and students first.")}
    ${everyone.length > 300 ? `<p class="muted">Showing 300 of ${everyone.length}. Use search to find someone.</p>` : ""}</section>`;
};
ACT["pw-bulk"] = async t => {
  const g = S.ui.pwGroup || "staff", mode = S.ui.pwMode || "pattern", onlyNew = S.ui.pwOnlyNew !== "0";
  const list = pwTargets(g).filter(p => p.active && (!onlyNew || !p.account));
  const prefix = $("#pw-prefix")?.value ?? "Tcas@", same = $("#pw-same")?.value || "";
  if (mode === "same" && same.length < 8) { toast("Enter a password of at least 8 characters.", "bad"); return; }
  const items = list.map(p => ({ person_id: p.id, ...p, password: mode === "same" ? same : mode === "random" ? strongPw() : prefix + (p.idno || p.email.split("@")[0]) }));
  const short = items.filter(x => x.password.length < 8);
  if (short.length) { toast(`${short.length} password(s) would be shorter than 8 characters. Use a longer prefix.`, "bad"); return; }
  confirmBox(`Set passwords for ${items.length} ${items.length === 1 ? "person" : "people"}?`, onlyNew ? "Sign-in accounts will be created for them." : "Existing passwords in this group will be replaced.", "Set passwords", async () => {
    const res = await setPasswords(items, (d, tt) => progress(d, tt, "Setting passwords"));
    const out = items.map((x, i) => ({ ...x, ...res[i] })); S.data.pwResult = { items: out, ok: out.filter(x => x.ok).length };
    toast(`${S.data.pwResult.ok} passwords set`); if (S.data.pwResult.ok) confetti();
    const keep = S.data.pwResult; S.data.students = null; await refresh(); S.data.pwResult = keep; await loadLookups(); rerender();
  }, false);
};
ACT["pw-sheet"] = () => { const R = S.data.pwResult; saveXlsx(`login-sheet-${TODAY}.xlsx`, [["Name", "Role", "Email (login)", "ID", "Password", "Status"], ...R.items.map(x => [x.name, ROLE_LABEL[x.role] || "", x.email, x.idno || "", x.ok ? x.password : "", x.ok ? "Ready" : "Failed: " + x.error])], "logins"); };
ACT["pw-one"] = t => {
  if (t.dataset.id && privBlock(t.dataset.id)) return;
  const p = pwTargets("all").find(x => x.id === t.dataset.id) || { id: t.dataset.id, name: "", email: "" };
  openModal({ title: `Sign-in details · ${esc(p.name)}`, body: `<form id="pw-form" data-form="pwone" novalidate class="stack"><input type="hidden" name="id" value="${p.id}"><input type="hidden" name="old_email" value="${esc(p.email)}">
    ${fld({ n: "email", l: "Sign-in email", type: "email", req: true, val: p.email, hint: "Change it here if the person should use a different email." })}
    <div class="field" data-f="password"><label for="f-password">New password <span class="req">*</span></label><div class="row" style="flex-wrap:nowrap"><input class="input" id="f-password" name="password" type="text" required minlength="8" autocomplete="off" value="${strongPw()}"><button type="button" class="btn btn-ghost" data-act="pw-gen">Generate</button></div><span class="hint">At least 8 characters. Share it with the person privately.</span><span class="msg"></span></div></form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="pw-form" data-busy="Saving…">Save</button>` });
};
ACT["pw-gen"] = () => { const i = $("#f-password"); if (i) { i.value = strongPw(); i.select(); } };
FORM.pwone = async (v, btn) => {
  const done = await busyBtn(btn); let res; const email = v.email.trim().toLowerCase();
  try {
    if (email !== String(v.old_email || "").toLowerCase()) await q(sb.from("people").update({ email }).eq("id", v.id));
    res = await q(sb.rpc("admin_set_password", { p_person: v.id, p_password: v.password }));
  } finally { done(); }
  const p = pwTargets("all").find(x => x.id === v.id) || {};
  showCreds(p.name, email, v.password, res);
  S.data.students = null; await loadLookups(); refresh();
};
ACT["copy-cred"] = t => copyText(t.dataset.t);
document.addEventListener("change", async e => {
  if (e.target.dataset.change !== "pwfile") return;
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const { rows } = await readSheet(f, PW_COLS); const people = await allPeople(); const byEmail = Object.fromEntries(people.filter(p => p.email).map(p => [p.email.toLowerCase(), p]));
    const items = [], errs = [];
    rows.forEach(r => { const em = (r.email || "").toLowerCase(), p = byEmail[em]; if (!p) errs.push(`Row ${r._n}: ${esc(em) || "(no email)"} is not registered.`); else if (!r.password || String(r.password).length < 8) errs.push(`Row ${r._n}: password for ${esc(em)} is shorter than 8 characters.`); else if (p.id === S.me.id) errs.push(`Row ${r._n}: skip your own account here.`); else items.push({ person_id: p.id, name: p.full_name, email: p.email, role: p.role, idno: "", password: String(r.password) }); });
    if (!items.length) throw new Error(errs[0] || "No valid rows found.");
    confirmBox(`Set ${items.length} passwords from ${esc(f.name)}?`, errs.length ? `${errs.length} row(s) will be skipped: ${errs.slice(0, 3).join(" ")}` : "Existing passwords for these people will be replaced.", "Set passwords", async () => {
      const res = await setPasswords(items, (d, tt) => progress(d, tt, "Setting passwords"));
      const out = items.map((x, i) => ({ ...x, ...res[i] })); S.data.pwResult = { items: out, ok: out.filter(x => x.ok).length };
      toast(`${S.data.pwResult.ok} passwords set`); if (S.data.pwResult.ok) confetti(); const keep = S.data.pwResult; S.data.students = null; await refresh(); S.data.pwResult = keep; rerender();
    }, false);
  } catch (err) { toast(errMsg(err), "bad"); }
});

/* ================= Exam halls: University exam seating lists ================= */
FETCH.halls = () => q(sb.from("exam_halls").select("*").order("exam_date").order("session"));

const HALL_BLOCKS = { M: "Main Block", L: "Library Block", N: "New Block" };
const HALL_FLOORS = { G: "Ground Floor", F: "First Floor", S: "Second Floor", T: "Third Floor" };
const hNorm = s => String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]/g, "");
const hTitle = s => (!s || s !== s.toUpperCase()) ? s : s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());

/* --- register numbers inside a row: ranges "312609000-312609014" and single numbers --- */
function hGrab(s) {
  s = String(s == null ? "" : s); const rngs = [];
  s = s.replace(/(\d{6,})\s*[-–—]\s*(\d{6,})/g, (_, a, b) => { rngs.push([+a, +b]); return " "; });
  return { nums: (s.match(/\d{6,}/g) || []).map(Number), rngs };
}
function hRegs(f, t) {
  const F = hGrab(f), T = hGrab(t), ranges = F.rngs.concat(T.rngs); let singles;
  if (T.nums.length) {
    if (F.nums.length) { const lo = F.nums[F.nums.length - 1], hi = T.nums[0]; ranges.push([Math.min(lo, hi), Math.max(lo, hi)]); singles = F.nums.slice(0, -1).concat(T.nums.slice(1)); }
    else singles = T.nums;
  } else singles = F.nums;
  return { ranges, singles };
}
const hRow = a => ({ n: a[0], d: a[1], s: a[2], f: String(a[3] ?? ""), t: String(a[4] ?? ""), b: a[5], fl: a[6], h: a[7], c: a[8] });
const hOrd = se => se.exam_date + "|" + (se.session === "AN" ? "1" : "0");

/* Session end (India time): last time in the Timing text, else 1 PM forenoon / 5 PM afternoon */
function hEnd(se) {
  let h = se.session === "AN" ? 17 : 13, m = 0;
  const all = String(se.timing || "").match(/\d{1,2}\s*[.:]\s*\d{2}\s*[AaPp]\.?[Mm]/g);
  if (all) { const t = all[all.length - 1].match(/(\d{1,2})\s*[.:]\s*(\d{2})\s*([AaPp])/); h = (+t[1]) % 12 + (t[3].toLowerCase() === "p" ? 12 : 0); m = +t[2]; }
  return Date.parse(`${se.exam_date}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
}
const hOver = se => { const e = hEnd(se); return !isNaN(e) && Date.now() >= e; };

/* Single numbers win, then exact range ends, then the narrowest range containing the number */
function hallLookup(num, sessions, includePast) {
  const out = [];
  (sessions || []).forEach(se => {
    if (!includePast && hOver(se)) return;
    const singles = [], ends = [], inner = [];
    (se.rows || []).forEach(a => {
      const r = hRow(a), p = hRegs(r.f, r.t);
      if (p.singles.includes(num)) singles.push({ r, w: 0 });
      p.ranges.forEach(g => { if (num === g[0] || num === g[1]) ends.push({ r, w: g[1] - g[0] }); else if (num > g[0] && num < g[1]) inner.push({ r, w: g[1] - g[0] }); });
    });
    let best = null, amb = false;
    if (singles.length) best = singles; else if (ends.length) best = ends;
    else if (inner.length) { inner.sort((x, y) => x.w - y.w); best = [inner[0]]; amb = inner.some(x => x.r.h !== inner[0].r.h); }
    if (best) { const seen = {}, rows = []; best.forEach(x => { const k = x.r.n + "|" + x.r.h; if (!seen[k]) { seen[k] = 1; rows.push(x.r); } }); out.push({ se, rows, amb }); }
  });
  return out.sort((a, b) => hOrd(a.se) < hOrd(b.se) ? -1 : 1);
}
const regDigits = v => { const m = String(v || "").match(/\d{6,}/); return m ? Number(m[0]) : 0; };

function hallTag(se) {
  if (hOver(se)) return badge("Completed", "");
  const n = Math.round((parseISO(se.exam_date) - parseISO(TODAY)) / 864e5);
  if (n === 0) { const first = String(se.timing || "").split(/[–—-]/)[0].trim(); return badge(first ? "Today · " + first : "Today", "warn"); }
  return badge(n === 1 ? "Tomorrow" : `In ${n} days`, "info");
}
function hallResults(num, found) {
  if (!found.length) return `<div class="alert info">${icon("info")}<div><p>No exam hall found for <b class="mono">${num}</b> in the published lists. Check the number on your hall ticket, or see the notice board.</p></div></div>`;
  return `<div class="hall-list">${found.map(m => m.rows.map(r => `<article class="hall-res">
    <div class="row between"><div><b class="hall-date">${fmtDate(m.se.exam_date)}</b><div class="muted" style="font-size:.8rem">${m.se.session === "AN" ? "Afternoon" : "Forenoon"}${m.se.timing ? " · " + esc(m.se.timing) : ""}</div></div>${hallTag(m.se)}</div>
    <div class="hall-spot"><span>Hall number</span><b class="mono">${esc(r.h)}</b></div>
    <dl class="hall-facts"><div><dt>Block</dt><dd>${esc(r.b || "–")}</dd></div><div><dt>Floor</dt><dd>${esc(r.fl || "–")}</dd></div><div><dt>Degree</dt><dd>${esc(r.d || "–")}</dd></div><div><dt>Subject code</dt><dd class="mono">${esc(r.s || "–")}</dd></div></dl>
    ${m.amb ? `<p class="faint" style="font-size:.78rem">This register number falls in more than one printed range. Confirm the hall on the notice board.</p>` : ""}
  </article>`).join("")).join("")}</div>`;
}
const hallSearchForm = (val = "") => `<form class="row" data-form="hallfind" novalidate style="align-items:flex-end">
  <div class="field" style="flex:1;min-width:200px;margin:0"><label for="f-reg">Register number</label><input class="input mono" id="f-reg" name="reg" inputmode="numeric" autocomplete="off" value="${esc(val)}" placeholder="e.g. 312609005"></div>
  <button class="btn btn-primary" type="submit">${icon("search", "sm")} Find hall</button></form>`;
FORM.hallfind = async v => { S.ui.hallQ = String(v.reg || "").trim(); rerender(); };
function hallFinderBody(defaultReg) {
  const qv = S.ui.hallQ != null ? S.ui.hallQ : (defaultReg || ""), num = regDigits(qv), list = S.data.halls || [];
  const out = !qv ? `<p class="muted">Type a register number to see the hall, block and floor.</p>` : !num ? `<p class="faint">Enter the register number printed on the hall ticket (at least 6 digits).</p>` : hallResults(num, hallLookup(num, list, false));
  return `${hallSearchForm(qv)}${list.length ? "" : `<p class="faint">No seating list has been published yet.</p>`}${out}`;
}

/* --- Student --- */
NAV.student[1][1].splice(3, 0, ["halls", "Exam Hall", "pin"]);
LOAD.student.halls = () => need(["halls"]);
VIEWS.student.halls = () => `${pageHead("Exam hall", "Your university exam hall, block and floor, from the seating list published by the college office.")}
  <section class="card stack">${hallFinderBody(S.sp?.register_no)}</section>`;
{ const _ld = LOAD.student.dashboard, _vd = VIEWS.student.dashboard;
  LOAD.student.dashboard = async () => { await Promise.all([_ld(), need(["halls"]).catch(() => {})]); };
  VIEWS.student.dashboard = () => {
    const html = _vd(), num = regDigits(S.sp?.register_no); if (!num) return html;
    const f = hallLookup(num, S.data.halls || [], false).filter(m => m.se.exam_date === TODAY || m.se.exam_date === addDays(TODAY, 1))[0];
    if (!f) return html;
    const r = f.rows[0], banner = `<a class="hall-banner" href="#halls">${icon("pin")}<div><b>${f.se.exam_date === TODAY ? "Today" : "Tomorrow"} · ${f.se.session === "AN" ? "Afternoon" : "Forenoon"}: Hall ${esc(r.h)}</b><span>${esc([r.b, r.fl].filter(Boolean).join(", "))}${r.s ? " · " + esc(r.s) : ""}</span></div>${icon("right", "sm")}</a>`;
    return pdTop(html, banner);
  }; }

/* --- Faculty and HOD: look up any student --- */
NAV.faculty[2][1].push(["halls", "Exam Halls", "pin"]);
NAV.hod[2][1].push(["halls", "Exam Halls", "pin"]);
LOAD.faculty.halls = LOAD.hod.halls = () => need(["halls"]);
VIEWS.faculty.halls = VIEWS.hod.halls = () => `${pageHead("Exam halls", "Find the university exam hall of any student by register number.")}<section class="card stack">${hallFinderBody("")}</section>${hallSessionsCard(false)}`;

/* --- Admin: upload seating lists inside Examinations --- */
function hallSessionsCard(admin) {
  const list = (S.data.halls || []).slice().sort((a, b) => hOrd(a) < hOrd(b) ? 1 : -1);
  return card("Published seating lists", list.length ? table(["Date", "Session", "Examination", ">Halls", ">Students", ""], list.map(se => `<tr style="${hOver(se) ? "opacity:.6" : ""}"><td class="num"><b>${fmtDate(se.exam_date)}</b></td><td>${se.session === "AN" ? "Afternoon" : "Forenoon"}<div class="faint" style="font-size:.74rem">${esc(se.timing || "")}</div></td><td>${esc(se.title || "")}<div class="faint" style="font-size:.74rem">${esc(se.centre || "")}</div></td><td class="r num">${new Set((se.rows || []).map(a => a[7])).size}</td><td class="r num">${(se.rows || []).reduce((s, a) => s + (parseInt(a[8], 10) || 0), 0)}</td><td class="r"><div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn-ghost btn-sm" data-act="hall-view" data-id="${se.id}" title="View list">${icon("eye", "sm")}</button>${admin ? `<button class="btn btn-ghost btn-sm" data-act="hall-del" data-id="${se.id}" title="Remove">${icon("trash", "sm")}</button>` : ""}</div></td></tr>`), "") : empty("No seating lists published yet."));
}
const hallRowsTable = rows => table(["S.No", "Degree", "Subject code", "Register numbers", "Block", "Floor", "Hall", ">Total"], rows.map(a => { const r = hRow(a); return `<tr><td class="num">${esc(r.n)}</td><td>${esc(r.d)}</td><td class="mono">${esc(r.s)}</td><td class="mono" style="font-size:.74rem;white-space:normal;max-width:340px">${esc(r.f)}${r.t ? " – " + esc(r.t) : ""}</td><td>${esc(r.b || "")}</td><td>${esc(r.fl || "")}</td><td class="mono"><b>${esc(r.h)}</b></td><td class="r num">${esc(r.c)}</td></tr>`; }), "");
ACT["hall-view"] = t => { const se = byId(S.data.halls || [], t.dataset.id); if (!se) return; openModal({ title: `${fmtDate(se.exam_date)} · ${se.session === "AN" ? "Afternoon" : "Forenoon"}`, body: `<p class="muted">${esc(se.title || "")} · ${esc(se.centre || "")}</p>${hallRowsTable(se.rows || [])}`, wide: true }); };
ACT["hall-del"] = t => { const se = byId(S.data.halls || [], t.dataset.id); if (!se) return; confirmBox("Remove this seating list?", `Students will no longer find their hall for ${fmtDate(se.exam_date)} (${se.session === "AN" ? "afternoon" : "forenoon"}).`, "Remove", async () => { await q(sb.from("exam_halls").delete().eq("id", se.id)); toast("Seating list removed", "info"); await refresh(); }); };

function hallAdminView() {
  const last = (S.data.halls || []).slice().sort((a, b) => hOrd(a) < hOrd(b) ? 1 : -1)[0] || {};
  return `<div class="grid g2 hall-admin">
  ${card("Upload seating list", `<form class="stack" data-form="hallpublish" id="hall-form" novalidate>
    <p class="muted" style="font-size:.84rem">Excel (.xlsx, .xls or .csv) with columns <b>S.No, Degree &amp; Branch, Subject Code, Register From, Register To, Block, Floor, Hall Number, Total</b>. The notice-board layout with a two-line From / To heading also works, and so does the seating layout with one register number per row and the hall number beside it. Date and session are read from a file name like <span class="mono">24.11.26_FN.xlsx</span>. Uploading a list for a date and session already published replaces it.</p>
    <div class="grid g2">
      ${fld({ n: "exam_date", l: "Exam date", type: "date", req: true, val: "" })}
      ${fld({ n: "session", l: "Session", req: true, val: "FN", opts: [["FN", "Forenoon"], ["AN", "Afternoon"]] })}
      ${fld({ n: "timing", l: "Timing", val: "10.00 AM – 1.00 PM" })}
      ${fld({ n: "title", l: "Examination name", val: last.title || "University of Madras Examinations" })}
      ${fld({ n: "centre", l: "Centre code and name", val: last.centre || "Tagore College of Arts and Science", full: true })}
    </div>
    <label class="dropzone" for="hall-file">${icon("upload", "lg")}<b>Choose Excel file</b><span class="muted">.xlsx, .xls or .csv</span><input type="file" id="hall-file" accept=".xlsx,.xls,.csv" hidden></label>
    <div id="hall-preview"></div>
  </form>`)}
  ${card("Find a student's hall", hallFinderBody(""))}
  </div>${hallSessionsCard(true)}`;
}
{ const _v = VIEWS.admin.exams;
  LOAD.admin.exams = () => need(["exams", "halls"]);
  VIEWS.admin.exams = () => {
    const tab = S.ui.examTab || "halls";
    const bar = `<section class="card" style="padding:8px">${tabs("examTab", [["halls", "Exam halls (seating)"], ["timetable", "Exam timetable"]], tab)}</section>`;
    if (tab === "timetable") return _v().replace(/(<\/div>)/, "$1" + bar);
    return `${pageHead("Examinations", "Publish university seating lists so every student can find their exam hall, block and floor. Exam timetables are in the second tab.")}${bar}${hallAdminView()}`;
  }; }

/* --- Reading seating Excel files --- */
function hMapCols(labels) {
  const m = {};
  labels.forEach((raw, i) => {
    const h = hNorm(raw); if (!h) return;
    if (h === "sno" || h === "slno" || h === "serialno") { if (m.n == null) m.n = i; }
    else if (h.includes("grand")) { }
    else if (h.includes("total")) { if (m.c == null) m.c = i; }
    else if (h.includes("subject") || h.includes("papercode")) { if (m.s == null) m.s = i; }
    else if (h.includes("degree") || h.includes("branch") || h.includes("course")) { if (m.d == null) m.d = i; }
    else if (h.includes("hall")) { if (m.h == null) m.h = i; }
    else if (h.includes("from")) { if (m.f == null) m.f = i; }
    else if (h === "to" || (h.slice(-2) === "to" && !h.includes("photo"))) { if (m.t == null) m.t = i; }
    else if (h.includes("block") || h.includes("floor")) { if (h.includes("block") && m.b == null) m.b = i; if (h.includes("floor") && m.fl == null) m.fl = i; }
  });
  return m;
}
const hColsOk = m => m.f != null && m.t != null && m.h != null;
function hParseRows(rows) {
  let hd = null;
  for (let r = 0; r < Math.min(rows.length, 25) && !hd; r++) {
    let m = hMapCols(rows[r]); if (hColsOk(m)) { hd = { m, start: r + 1 }; break; }
    const nxt = rows[r + 1] || [], len = Math.max(rows[r].length, nxt.length), lab = [];
    for (let c = 0; c < len; c++) lab.push(String(rows[r][c] ?? "") + " " + String(nxt[c] ?? ""));
    m = hMapCols(lab); if (hColsOk(m)) hd = { m, start: r + 2 };
  }
  if (!hd) return null;
  const m = hd.m, out = [], warn = [], last = { d: "", s: "" };
  for (let i = hd.start; i < rows.length; i++) {
    const R = rows[i], g = k => m[k] == null ? "" : String(R[m[k]] ?? "").trim();
    const hall = g("h"), f = g("f"), t = g("t");
    if (!hall) { if (/\d{6,}/.test(f + " " + t)) warn.push(`Row ${i + 1} has register numbers but no hall number, so it was left out.`); continue; }
    if (!/\d{6,}/.test(f + " " + t)) { warn.push(`Row ${i + 1} (${hall}) has no register numbers, so it was left out.`); continue; }
    const d = g("d") || last.d, s = g("s") || last.s; last.d = d; last.s = s;
    let b = g("b"), fl = g("fl");
    if (m.b != null && (m.fl == null || m.fl === m.b)) { const parts = b.split(/\s*[\/\n]+\s*/); b = parts[0] || ""; fl = parts[1] || ""; }
    if (!b && !fl) { const pl = hPlace(hall); b = pl[0]; fl = pl[1]; }
    out.push([parseInt(g("n"), 10) || out.length + 1, d, s, f, t, hTitle(b), hTitle(fl), hall, parseInt(g("c"), 10) || 0]);
  }
  return { rows: out, warn };
}
function hPlace(code) { const m = /^[A-Za-z]([A-Za-z])[Bb]([A-Za-z])\d/.exec(String(code).trim()); return m ? [HALL_BLOCKS[m[1].toUpperCase()] || "", HALL_FLOORS[m[2].toUpperCase()] || ""] : ["", ""]; }
const hRegOf = v => { const m = String(v ?? "").match(/\d{6,}/); return m ? Number(m[0]) : 0; };
const hHallLike = v => { const s = String(v ?? "").trim(); return !!s && s.length <= 12 && !/\s/.test(s) && /\d/.test(s) && !/^\d{6,}$/.test(s); };
function hSquash(nums) {
  const a = nums.slice().sort((x, y) => x - y).filter((x, i, arr) => i === 0 || x !== arr[i - 1]), out = []; let i = 0;
  while (i < a.length) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; if (j - i >= 2) out.push(a[i] + "-" + a[j]); else for (let k = i; k <= j; k++) out.push(String(a[k])); i = j + 1; }
  return out.join(", ");
}
function hParseSeatSheet(ws) {
  if (!ws || !ws["!ref"]) return null;
  const rg = XLSX.utils.decode_range(ws["!ref"]), cell = (r, c) => { const x = ws[XLSX.utils.encode_cell({ r, c })]; return x ? x.v : ""; }, ends = {};
  (ws["!merges"] || []).forEach(m => { ends[m.s.r + ":" + m.s.c] = m.e.r; });
  const groups = [];
  for (let c = rg.s.c; c < rg.e.c; c++) {
    let first = -1; for (let r = rg.s.r; r <= rg.e.r; r++) if (hRegOf(cell(r, c))) { first = r; break; }
    if (first < 0) continue;
    let halls = 0; for (let r = first; r <= rg.e.r; r++) if (hHallLike(cell(r, c + 1))) halls++;
    if (!halls) continue; groups.push({ c, first }); c++;
  }
  if (!groups.length) return null;
  const out = [], warn = [], seen = {}, noPlace = {};
  groups.forEach(g => {
    const heads = []; for (let r = rg.s.r; r < g.first; r++) { const hv = cell(r, g.c); if (typeof hv === "string" && hv.trim()) heads.push(hv.replace(/\s+/g, " ").trim()); }
    const degree = heads[0] || "", subject = heads[1] || "", cover = {};
    for (let r = g.first; r <= rg.e.r; r++) { const hc = cell(r, g.c + 1); if (!hHallLike(hc)) continue; const e = ends[r + ":" + (g.c + 1)] || r; for (let x = r; x <= e; x++) cover[x] = String(hc).trim(); }
    const order = [], by = {};
    for (let r = g.first; r <= rg.e.r; r++) {
      const reg = hRegOf(cell(r, g.c)); if (!reg) continue; const hl = cover[r];
      if (!hl) { warn.push(`Register number ${reg} (row ${r + 1}) has no hall number, so it was left out.`); continue; }
      if (seen[reg]) warn.push(`Register number ${reg} appears more than once.`); seen[reg] = 1;
      if (!by[hl]) { by[hl] = []; order.push(hl); } by[hl].push(reg);
    }
    order.forEach(hl => { const pl = hPlace(hl); if (!pl[0] || !pl[1]) noPlace[hl] = 1; out.push([out.length + 1, degree, subject, hSquash(by[hl]), "", pl[0], pl[1], hl, by[hl].length]); });
  });
  Object.keys(noPlace).forEach(h => warn.push(`Hall ${h}: the block or floor could not be read from the hall code.`));
  return { rows: out, warn };
}
function hFileMeta(name) {
  const s = String(name || ""), out = {};
  const d = /(?:^|\D)(\d{1,2})[.\/](\d{1,2})[.\/](\d{4}|\d{2})(?!\d)/.exec(s) || /(?:^|\D)(\d{1,2})-(\d{1,2})-(\d{4})(?!\d)/.exec(s);
  if (d) { const dd = +d[1], mm = +d[2], yy = d[3].length === 2 ? 2000 + +d[3] : +d[3]; if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12) out.date = `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`; }
  const qq = /(?:^|[^A-Za-z])(FN|AN)(?![A-Za-z])/i.exec(s); if (qq) out.ses = qq[1].toUpperCase();
  return out;
}
async function hReadFile(file) {
  if (!window.XLSX) {
    if (!/\.csv$/i.test(file.name)) throw new Error("The Excel reader did not load. Check the internet connection and reload, or save the sheet as .csv.");
    const res = hParseRows(parseCSV(await file.text())); return res && res.rows.length ? res : null;
  }
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
  for (const n of wb.SheetNames) { const res = hParseRows(XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: "", blankrows: false })); if (res && res.rows.length) return { ...res, sheetName: n }; }
  for (const n of wb.SheetNames) { const res = hParseSeatSheet(wb.Sheets[n]); if (res && res.rows.length) return { ...res, sheetName: n }; }
  return null;
}
document.addEventListener("change", async e => {
  if (e.target.id !== "hall-file") return;
  const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
  const box = $("#hall-preview"); box.innerHTML = `<p class="muted">Reading ${esc(f.name)}…</p>`;
  try {
    const res = await hReadFile(f);
    if (!res) { S.ui.hallDraft = null; box.innerHTML = `<div class="alert bad">${icon("alert")}<div><p>No hall list found in that file. Check that the headings include <b>Register From, Register To</b> and <b>Hall Number</b>, or that each degree block has register numbers with the hall number beside them.</p></div></div>`; return; }
    S.ui.hallDraft = { ...res, fileName: f.name };
    const meta = hFileMeta(f.name + " " + (res.sheetName || ""));
    if (meta.date) $("#f-exam_date").value = meta.date;
    if (meta.ses) { $("#f-session").value = meta.ses; $("#f-timing").value = meta.ses === "AN" ? "2.00 PM – 5.00 PM" : "10.00 AM – 1.00 PM"; }
    const tot = res.rows.reduce((s, a) => s + (parseInt(a[8], 10) || 0), 0);
    box.innerHTML = `<div class="stack"><div class="alert ok">${icon("ok")}<div><p><b>${esc(f.name)}</b>: ${res.rows.length} rows, ${new Set(res.rows.map(a => a[7])).size} halls, ${tot} students.</p></div></div>
      ${res.warn.length ? `<ul class="warn-list">${res.warn.slice(0, 8).map(w => `<li>${esc(w)}</li>`).join("")}${res.warn.length > 8 ? `<li>…and ${res.warn.length - 8} more</li>` : ""}</ul>` : ""}
      <div style="max-height:320px;overflow:auto">${hallRowsTable(res.rows)}</div>
      <div class="row"><button class="btn btn-primary" type="submit">${icon("send", "sm")} Publish seating list</button><button class="btn btn-ghost" type="button" data-act="hall-clear">Cancel</button></div></div>`;
  } catch (err) { box.innerHTML = `<div class="alert bad">${icon("alert")}<div><p>${esc(err.message || "That file could not be read.")}</p></div></div>`; }
});
ACT["hall-clear"] = () => { S.ui.hallDraft = null; const b = $("#hall-preview"); if (b) b.innerHTML = ""; };
FORM.hallpublish = async (v, btn) => {
  const d = S.ui.hallDraft; if (!d) throw new Error("Choose the Excel file first.");
  if (!v.exam_date) throw new Error("Choose the exam date.");
  const done = await busyBtn(btn);
  try { await q(sb.from("exam_halls").upsert({ exam_date: v.exam_date, session: v.session, timing: v.timing || null, title: v.title || null, centre: v.centre || null, rows: d.rows }, { onConflict: "exam_date,session" })); }
  finally { done(); }
  S.ui.hallDraft = null; toast(`Seating list published for ${fmtDate(v.exam_date)} (${v.session === "AN" ? "afternoon" : "forenoon"})`); await refresh();
};
document.addEventListener("change", e => { if (e.target.id === "f-session" && e.target.closest("#hall-form")) { const t = $("#f-timing"); if (t && /^(10\.00 AM – 1\.00 PM|2\.00 PM – 5\.00 PM)?$/.test(t.value)) t.value = e.target.value === "AN" ? "2.00 PM – 5.00 PM" : "10.00 AM – 1.00 PM"; } });

/* ================= Circulars and events first on every dashboard, with photos and videos ================= */
const MEDIA_BUCKET = "campus-media";
const mediaUrl = p => sb.storage.from(MEDIA_BUCKET).getPublicUrl(p).data.publicUrl;
const mediaOf = x => Array.isArray(x?.media) ? x.media.filter(m => m && m.path) : [];
const mediaEl = (m, cls = "") => m.type === "video"
  ? `<video class="${cls}" poster="video-cover.jpg" src="${esc(mediaUrl(m.path))}" muted playsinline preload="metadata"></video>`
  : `<img class="${cls}" src="${esc(mediaUrl(m.path))}" alt="${esc(m.name || "")}" loading="lazy">`;
const mediaGallery = list => list.length ? `<div class="m-gallery">${list.map(m => m.type === "video"
  ? `<video poster="video-cover.jpg" src="${esc(mediaUrl(m.path))}" controls playsinline preload="metadata"></video>`
  : `<a href="${esc(mediaUrl(m.path))}" target="_blank" rel="noopener"><img src="${esc(mediaUrl(m.path))}" alt="${esc(m.name || "")}" loading="lazy"></a>`).join("")}</div>` : "";

/* --- Admin picker: uploads at once, keeps the list until the form is saved --- */
function mediaPicker(key, existing) {
  if (S.ui.mediaFor !== key) { S.ui.mediaFor = key; S.ui.media = mediaOf({ media: existing }).map(m => ({ ...m })); S.ui.mediaNew = []; }
  return `<div class="field full m-pick"><label>Photos and videos <span class="faint" style="font-weight:500">(optional)</span></label>
    <div class="m-thumbs" id="m-thumbs">${mediaThumbs()}</div>
    <label class="btn btn-ghost btn-sm m-add" for="m-input">${icon("upload", "sm")} Add photos / videos</label>
    <input type="file" id="m-input" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" multiple hidden>
    <div class="hint">Photos up to 10 MB, videos up to 50 MB (MP4 works on every phone). The first one is used as the cover.</div></div>`;
}
function mediaThumbs() {
  return (S.ui.media || []).map((m, i) => `<div class="m-thumb">${mediaEl(m)}${m.type === "video" ? `<span class="m-play">${icon("right", "sm")}</span>` : ""}<button type="button" class="m-x" data-act="media-rm" data-i="${i}" aria-label="Remove">${icon("x", "sm")}</button>${i === 0 ? `<span class="m-cover">Cover</span>` : ""}</div>`).join("")
    + (S.ui.mediaBusy ? `<div class="m-thumb m-busy"><span>Uploading ${S.ui.mediaBusy}…</span></div>` : "");
}
const paintThumbs = () => { const b = $("#m-thumbs"); if (b) b.innerHTML = mediaThumbs(); };
document.addEventListener("change", async e => {
  if (e.target.id !== "m-input") return;
  const files = [...(e.target.files || [])]; e.target.value = "";
  for (const f of files) {
    const video = f.type.startsWith("video/");
    if (!video && !f.type.startsWith("image/")) { toast(`${f.name}: only photos and videos can be added.`, "bad"); continue; }
    if (f.size > (video ? 50 : 10) * 1048576) { toast(`${f.name} is too large (${(f.size / 1048576).toFixed(1)} MB). Limit: ${video ? "50 MB for videos" : "10 MB for photos"}.`, "bad"); continue; }
    S.ui.mediaBusy = f.name; paintThumbs();
    try {
      const path = `${video ? "videos" : "photos"}/${new Date().toISOString().slice(0, 7)}/${Date.now()}-${safeName(f.name)}`;
      const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, f, { contentType: f.type || undefined, upsert: false });
      if (error) throw error;
      S.ui.media.push({ path, type: video ? "video" : "image", name: f.name }); S.ui.mediaNew.push(path);
    } catch (err) { toast(`${f.name}: ${errMsg(err)}`, "bad"); }
    S.ui.mediaBusy = null; paintThumbs();
  }
});
ACT["media-rm"] = t => { const m = S.ui.media.splice(Number(t.dataset.i), 1)[0]; if (m && S.ui.mediaNew.includes(m.path)) sb.storage.from(MEDIA_BUCKET).remove([m.path]).catch(() => {}); paintThumbs(); };
const takeMedia = () => { if (S.ui.mediaBusy) throw new Error("Wait for the upload to finish."); const m = (S.ui.media || []).map(({ path, type, name }) => ({ path, type, name })); S.ui.mediaFor = null; return m; };

/* Events form: add the picker and save the list */
{ const ev = CRUD.events, f0 = ev.fields, t0 = ev.toRow;
  ev.fields = r => f0(r) + mediaPicker("event:" + (r.id || "new"), r.media);
  ev.toRow = v => ({ ...t0(v), media: takeMedia() }); }
{ const o = ACT["crud-new"], e0 = ACT["crud-edit"];
  ACT["crud-new"] = t => { if (t.dataset.kind === "events") S.ui.mediaFor = null; o(t); };
  ACT["crud-edit"] = t => { if (t.dataset.kind === "events") S.ui.mediaFor = null; e0(t); }; }

/* Circular form: picker + save, and an edit button to change photos later */
{ const v0 = VIEWS.admin.circulars;
  VIEWS.admin.circulars = () => v0()
    .replace(`<button class="btn btn-primary" type="submit">${icon("send", "sm")} Publish</button></form>`, `${mediaPicker("circ:new", [])}<button class="btn btn-primary" type="submit">${icon("send", "sm")} Publish</button></form>`)
    .replace(/<button class="btn btn-ghost btn-sm" data-act="del-notice" data-id="([^"]+)"/g, (m, id) => { const n = (S.data.notices || []).find(x => x.id === id), k = mediaOf(n).length; return `<button class="btn btn-ghost btn-sm" data-act="circ-media" data-id="${id}" title="Photos and videos">${icon("upload", "sm")}${k ? `<span class="m-count">${k}</span>` : ""}</button>` + m; }); }
FORM.circular = async (v, btn) => {
  const media = takeMedia(), body = (v.body || "").trim();
  if (!(v.title || "").trim() && !body && !media.length) { S.ui.mediaFor = "circ:new"; S.ui.media = media; throw new Error("Add a title, a message or at least one photo."); }
  let title = (v.title || "").trim() || (body ? body.split("\n")[0].slice(0, 80) : "") || (media.some(m => m.type === "video") ? "New video" : "New photos");
  if (title.length < 5) title = (title + " – Circular").slice(0, 160);
  const cat = v.category || "general", dept = cat === "department" ? (v.department_id || null) : null;
  const done = await busyBtn(btn);
  try { await q(sb.from("announcements").insert({ title, body, category: cat === "department" && !dept ? "general" : cat, department_id: dept, audience: v.audience || "Everyone", issued_by: (v.issued_by || "").trim() || "College Office", published_by: S.me.id, media })); }
  catch (e) { S.ui.mediaFor = "circ:new"; S.ui.media = media; throw e; } finally { done(); }
  toast("Circular published"); refresh();
};
ACT["circ-media"] = t => { const n = (S.data.notices || []).find(x => x.id === t.dataset.id); if (!n) return; S.ui.mediaFor = null;
  openModal({ title: `Photos and videos · ${esc(n.title)}`, body: `<form id="circm-form" data-form="circmedia" novalidate class="form-grid"><input type="hidden" name="id" value="${n.id}">${mediaPicker("circ:" + n.id, n.media)}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="circm-form" data-busy="Saving…">Save</button>` }); };
FORM.circmedia = async (v, btn) => { const media = takeMedia(), done = await busyBtn(btn); try { await q(sb.from("announcements").update({ media }).eq("id", v.id)); } finally { done(); } closeModal(); toast("Photos and videos saved"); refresh(); };

/* Notice popup: show the photos and videos under the message */
{ const o = ACT["open-notice"];
  ACT["open-notice"] = t => { o(t); const n = (S.data.notices || []).find(x => x.id === t.dataset.id), g = mediaGallery(mediaOf(n)); const b = document.querySelector("#modal-root .modal-b"); if (b && g) b.insertAdjacentHTML("beforeend", g); }; }

/* --- The feed shown first on every dashboard --- */
function feedTop() {
  const role = S.me.role, notesAll = (S.data.notices || []).filter(n => role !== "student" || n.audience !== "Staff")
    .filter(n => n.category !== "department" || !n.department_id || role === "admin" || n.department_id === (S.me.department_id || deptOfSection(S.sp?.section_id)));
  const notes = notesAll.slice(0, 4), evs = (S.data.events || []).filter(e => e.event_date >= TODAY).sort((a, b) => a.event_date.localeCompare(b.event_date)).slice(0, 4);
  const noteHref = role === "admin" ? "#circulars" : role === "hod" ? "#notices" : "#notices", evHref = role === "admin" ? "#events" : role === "student" ? "#events" : "";
  const read = role === "student" && typeof readSet === "function" ? readSet() : new Set();
  const noteCard = n => { const m = mediaOf(n)[0]; return `<button class="f-note ${read.has(n.id) ? "" : "unread"}" data-act="open-notice" data-id="${n.id}">
      ${m ? `<span class="f-thumb">${mediaEl(m)}${m.type === "video" ? `<span class="m-play">${icon("right", "sm")}</span>` : ""}${mediaOf(n).length > 1 ? `<span class="m-more">+${mediaOf(n).length - 1}</span>` : ""}</span>` : `<span class="ic ${n.category}">${icon(NOTICE_IC[n.category])}</span>`}
      <span class="f-txt"><span class="eyebrow">${NOTICE_LABEL[n.category]} · ${fmtShort(istDay(n.published_at))}</span><b>${esc(n.title)}</b><span class="muted">${esc(n.body.slice(0, 110))}${n.body.length > 110 ? "…" : ""}</span></span></button>`; };
  const evCard = e => { const m = mediaOf(e)[0], d = parseISO(e.event_date); return `<button class="f-event" data-act="feed-event" data-id="${e.id}">
      <span class="f-cover">${m ? mediaEl(m) : `<span class="f-cover-blank">${icon("star", "lg")}</span>`}${m && m.type === "video" ? `<span class="m-play">${icon("right", "sm")}</span>` : ""}
        <span class="f-date"><b>${d.getDate()}</b>${d.toLocaleDateString("en-IN", { month: "short" })}</span></span>
      <span class="f-txt"><span class="eyebrow">${esc(e.category)}</span><b>${esc(e.title)}</b><span class="muted">${e.venue ? esc(e.venue) + " · " : ""}${fmtDate(e.event_date)}</span></span></button>`; };
  return `<section class="feed">
    <div class="card f-col"><div class="row between"><h2>${icon("mega")} Circulars</h2><a class="btn btn-ghost btn-sm" href="${noteHref}">View all</a></div>
      ${notes.length ? `<div class="f-list">${notes.map(noteCard).join("")}</div>` : empty("No circulars yet.")}</div>
    <div class="card f-col"><div class="row between"><h2>${icon("star")} Upcoming events</h2>${evHref ? `<a class="btn btn-ghost btn-sm" href="${evHref}">View all</a>` : ""}</div>
      ${evs.length ? `<div class="f-events">${evs.map(evCard).join("")}</div>` : empty("No upcoming events.")}</div>
  </section>`;
}
ACT["feed-event"] = t => { const e = (S.data.events || []).find(x => x.id === t.dataset.id); if (!e) return;
  openModal({ title: esc(e.title), wide: mediaOf(e).length > 0, body: `<div class="row">${badge(e.category, "info")}<span class="muted">${fmtDate(e.event_date)}${e.venue ? " · " + esc(e.venue) : ""}</span></div>
    <p style="font-size:.95rem;line-height:1.65;white-space:pre-wrap">${esc(e.description || "")}</p>${mediaGallery(mediaOf(e))}
    ${e.registration_deadline ? `<p class="muted">Registration closes ${fmtDate(e.registration_deadline)}.</p>` : ""}`,
    foot: S.me.role === "student" ? `<a class="btn btn-primary" href="#events" data-act="close-modal">Go to Events to register</a>` : "" }); };

for (const role of ["student", "faculty", "hod", "admin"]) {
  const l0 = LOAD[role].dashboard, v0 = VIEWS[role].dashboard;
  LOAD[role].dashboard = async () => { await Promise.all([l0(), need(["notices", "events"]).catch(() => {})]); };
  VIEWS[role].dashboard = () => pdTop(v0(), feedTop()); /* circulars and events first, under the welcome card */
}

/* ================= Day order chosen by staff, login activity, animated feed ================= */

/* ---------- Day order: staff can choose it; students only see it ---------- */
L.dayOrders = {};
async function loadDayOrders() {
  try {
    const from = addDays(TODAY, -150);
    const rows = await q(sb.from("day_orders").select("*").gte("date", from).order("date"));
    L.dayOrders = {}; L.dayOrderRows = rows || [];
    (rows || []).forEach(r => (L.dayOrders[r.date] = Number(r.day_order)));
  } catch (e) { L.dayOrders = {}; L.dayOrderRows = []; }
}
{ const _ll = loadLookups; loadLookups = async () => { await Promise.all([_ll(), loadDayOrders()]); }; }

const doBaseWorking = d => d.getDay() !== 0 && !(S.settings?.holidays || []).includes(iso(d));
const doWorking = d => { const k = iso(d), m = L.dayOrders || {}; return k in m ? m[k] > 0 : doBaseWorking(d); };
isWorking = doWorking;
dayOrderFor = function (date) {
  if (!S.settings) return 0;
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()), k = iso(d), m = L.dayOrders || {};
  if (k in m) return m[k];
  if (!doBaseWorking(d)) return 0;
  // Count from the most recent day order chosen by staff, or else from the college calendar start
  let anchor = null;
  for (const ds in m) if (m[ds] > 0 && ds < k && (!anchor || ds > anchor[0])) anchor = [ds, m[ds]];
  const base = S.settings.day_order_start;
  let start, startDO;
  if (anchor && (!base || anchor[0] >= base || base > k)) { start = parseISO(anchor[0]); startDO = anchor[1]; }
  else { start = parseISO(base); startDO = 1; }
  let n = 0; const step = d >= start ? 1 : -1; const cur = new Date(start); let g = 0;
  while (cur.getTime() !== d.getTime() && g++ < 3000) { cur.setDate(cur.getDate() + step); if (doWorking(cur)) n += step; }
  return (((startDO - 1 + n) % 6) + 6) % 6 + 1;
};

const canSetDO = () => ["admin", "hod", "faculty"].includes(S.me?.role);
function doStrip() {
  const today = new Date(NOW), tom = new Date(NOW); tom.setDate(tom.getDate() + 1);
  const t = dayOrderFor(today), n = dayOrderFor(tom), row = (L.dayOrderRows || []).find(r => r.date === TODAY);
  const by = row ? (row.set_by === S.me.id ? "you" : staffName(row.set_by)) : "";
  return `<section class="do-strip">
    <div class="do-now"><span class="do-dial" aria-hidden="true">${t ? ROMAN[t] : "–"}</span>
      <div style="min-width:0"><span class="eyebrow">Today · ${today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}</span>
        <b>${t ? `Day Order ${ROMAN[t]}` : "No classes today"}</b>
        <span class="muted">${row ? `Set by ${esc(by)}${row.note ? " · " + esc(row.note) : ""}` : "Following the college calendar"}</span></div></div>
    <div class="do-next"><span class="eyebrow">Tomorrow</span><b>${n ? `Day Order ${ROMAN[n]}` : "Holiday"}</b></div>
    ${canSetDO() ? `<button class="btn btn-primary btn-sm" data-act="do-change">${icon("pencil", "sm")} Change day order</button>` : ""}
  </section>`;
}
ACT["do-change"] = () => {
  if (!canSetDO()) return;
  const cur = (L.dayOrderRows || []).find(r => r.date === TODAY);
  openModal({ title: "Choose the day order", body: `<form id="do-form" data-form="dayorder" novalidate class="form-grid">
    ${fld({ n: "date", l: "Date", type: "date", val: TODAY, attrs: `min="${addDays(TODAY, -7)}"` })}
    <div class="field full"><label>Day order</label><div class="do-pick" id="do-pick">
      ${[1, 2, 3, 4, 5, 6].map(i => `<label class="do-opt"><input type="radio" name="day_order" value="${i}" ${cur ? (Number(cur.day_order) === i ? "checked" : "") : (todayDO() === i ? "checked" : "")}><span>${ROMAN[i]}</span></label>`).join("")}
      <label class="do-opt off"><input type="radio" name="day_order" value="0" ${cur && Number(cur.day_order) === 0 ? "checked" : ""}><span>No classes</span></label>
    </div><span class="hint">The days after this continue in order (I → VI) from what you choose. Students see it straight away.</span></div>
    ${fld({ n: "note", l: "Note (optional)", val: cur?.note || "", ph: "e.g. Saturday working – follows Monday", full: true, attrs: 'maxlength="120"' })}
  </form>`, foot: `${cur ? `<button class="btn btn-ghost" data-act="do-auto" style="margin-right:auto">Use college calendar</button>` : ""}<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="do-form" data-busy="Saving…">Save</button>` });
  const dIn = document.querySelector('#do-form [name="date"]');
  dIn?.addEventListener("change", () => { const ds = dIn.value; if (!ds) return; const r = (L.dayOrderRows || []).find(x => x.date === ds); const v = r ? Number(r.day_order) : dayOrderFor(parseISO(ds)); document.querySelectorAll('#do-pick input').forEach(x => (x.checked = Number(x.value) === v)); const nt = document.querySelector('#do-form [name="note"]'); if (nt) nt.value = r?.note || ""; });
};
FORM.dayorder = async (v, btn) => {
  if (!v.date) throw new Error("Choose a date.");
  if (v.day_order === undefined || v.day_order === "") throw new Error("Choose a day order.");
  const done = await busyBtn(btn);
  try { await q(sb.from("day_orders").upsert({ date: v.date, day_order: Number(v.day_order), note: (v.note || "").trim() || null, set_by: S.me.id }, { onConflict: "date" })); await loadDayOrders(); } finally { done(); }
  closeModal(); toast(Number(v.day_order) ? `${fmtDate(v.date)} is now Day Order ${ROMAN[v.day_order]}` : `${fmtDate(v.date)} set as no classes`); rerender();
};
ACT["do-auto"] = async () => {
  const ds = document.querySelector('#do-form [name="date"]')?.value || TODAY;
  try { await q(sb.from("day_orders").delete().eq("date", ds)); await loadDayOrders(); closeModal(); toast("Back to the college calendar"); rerender(); } catch (e) { toast(errMsg(e), "bad"); }
};

/* ---------- Login records (one per sign-in session per day) ---------- */
function deviceName() {
  const u = navigator.userAgent || "";
  const os = /Android/i.test(u) ? "Android" : /iPhone|iPad|iPod/i.test(u) ? "iPhone" : /Windows/i.test(u) ? "Windows" : /Mac OS/i.test(u) ? "Mac" : /Linux/i.test(u) ? "Linux" : "Other";
  const br = /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /Chrome\//.test(u) ? "Chrome" : /Firefox\//.test(u) ? "Firefox" : /Safari\//.test(u) ? "Safari" : "Browser";
  const app = matchMedia?.("(display-mode: standalone)").matches ? " · App" : "";
  return `${os} · ${br}${app}`.slice(0, 80);
}
function sessionKey() { try { const p = JSON.parse(atob((S.session?.access_token || "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); return p.session_id || S.session?.user?.id; } catch { return S.session?.user?.id || "x"; } }
async function logLogin() {
  if (!S.me) return;
  const key = "tc-log:" + S.me.id + ":" + sessionKey() + ":" + TODAY;
  try { if (localStorage.getItem(key)) return; } catch {}
  try { await q(sb.from("login_log").insert({ person_id: S.me.id, role: S.me.role, device: deviceName() })); try { localStorage.setItem(key, "1"); } catch {} } catch (e) { console.warn("login log", e); }
}
{ const _lm = loadMe; loadMe = async () => { await _lm(); if (S.me) logLogin(); }; }

const dayRange = ds => [new Date(ds + "T00:00:00+05:30").toISOString(), new Date(ds + "T24:00:00+05:30").toISOString()];
const timeIST = ts => new Date(ts).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
function ago(ts) { const s = Math.max(0, (Date.now() - new Date(ts).getTime()) / 1000); if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago"; if (s < 86400) return Math.floor(s / 3600) + " h ago"; return fmtShort(new Date(new Date(ts).getTime() + 19800000).toISOString().slice(0, 10)); }
const ROLE_LBL = { student: "Student", faculty: "Faculty", hod: "HOD", admin: "Admin", office: "Office" };
const ROLE_TN = { student: "info", faculty: "ok", hod: "warn", admin: "plain", office: "info" };

FETCH.logins = async () => { const [a, b] = dayRange(S.ui.logDate || TODAY);
  return q(sb.from("login_log").select("id,person_id,role,at,device,person:people(full_name,department_id)").gte("at", a).lt("at", b).order("at", { ascending: false }).limit(3000)); };
FETCH.report = async () => {
  const cnt = async (t, f) => { let x = sb.from(t).select("id", { count: "exact", head: true }); x = f(x); const { count, error } = await x; if (error) return null; return count || 0; };
  const [att, abs, lv, hd, due] = await Promise.all([
    cnt("attendance", x => x.eq("date", TODAY)), cnt("attendance", x => x.eq("date", TODAY).eq("status", "absent")),
    cnt("leave_requests", x => x.eq("status", "pending")), cnt("student_requests", x => x.in("status", ["open", "in_progress"])), cnt("fee_records", x => x.eq("status", "due"))]);
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const safe = p => p.then(r => r || []).catch(() => []);
  const [lvR, hdR, rgR] = await Promise.all([
    safe(q(sb.from("leave_requests").select("id,created_at,status,leave_type,from_date,to_date,student:people!leave_requests_student_id_fkey(full_name)").gte("created_at", since).order("created_at", { ascending: false }).limit(15))),
    safe(q(sb.from("student_requests").select("id,created_at,status,request_type,subject,student:people!student_requests_student_id_fkey(full_name)").gte("created_at", since).order("created_at", { ascending: false }).limit(15))),
    safe(q(sb.from("event_registrations").select("id,created_at,event_id,student:people!event_registrations_student_id_fkey(full_name)").gte("created_at", since).order("created_at", { ascending: false }).limit(15)))]);
  return { att, abs, lv, hd, due, lvR, hdR, rgR };
};

function loginBars(rows, totals) {
  const by = {}; const uniq = new Set();
  rows.forEach(r => { if (uniq.has(r.person_id)) return; uniq.add(r.person_id); by[r.role] = (by[r.role] || 0) + 1; });
  return `<div class="lg-bars">${["student", "faculty", "hod", "admin"].map((r, i) => { const n = by[r] || 0, t = totals?.[r] || 0, p = t ? Math.min(100, Math.round(n * 100 / t)) : (n ? 100 : 0);
    return `<div class="lg-bar" style="--i:${i}"><span class="lg-l">${ROLE_LBL[r]}${r === "hod" ? "s" : r === "faculty" ? "" : "s"}</span><span class="lg-track"><i style="--w:${p}%"></i></span><b>${n}${t ? `<small> / ${t}</small>` : ""}</b></div>`; }).join("")}</div>`;
}
const loginRow = r => { const p = one(r.person) || {}; return `<div class="lg-row"><span class="avatar sm">${esc((p.full_name || "?").trim().charAt(0))}</span>
  <div style="min-width:0;flex:1"><b>${esc(p.full_name || "Removed user")}</b><div class="muted" style="font-size:.76rem">${p.department_id ? esc(byId(L.departments, p.department_id)?.code || "") + " · " : ""}${esc(r.device || "")}</div></div>
  ${badge(ROLE_LBL[r.role] || r.role, ROLE_TN[r.role])}<span class="lg-time" title="${esc(new Date(r.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }))}">${timeIST(r.at)}</span></div>`; };

function adminReport() {
  const R = S.data.report || {}, lg = S.data.logins || [], c = S.data.counts || {}, uniq = new Set(lg.map(r => r.person_id)).size;
  const attPct = R.att ? Math.round((R.att - R.abs) * 100 / R.att) : null;
  const tiles = [["Signed in today", uniq, `${lg.length} visit${lg.length === 1 ? "" : "s"}`, "lock", "#logins", ""],
    ["Attendance today", attPct === null ? "–" : attPct + "%", R.att ? `${R.att - R.abs} present · ${R.abs} absent` : "Not marked yet", "check", "#attendance", attPct === null ? "" : toneAtt(attPct)],
    ["Leave pending", R.lv ?? "–", "Waiting for approval", "file", "#attendance", R.lv ? "warn" : "ok"],
    ["Help desk open", R.hd ?? "–", "Open or in progress", "buoy", "#helpdesk", R.hd ? "warn" : "ok"],
    ["Fees due", R.due ?? "–", "Fee records not paid", "wallet", "#fees", R.due ? "bad" : "ok"]];
  const ev = id => (S.data.events || []).find(e => e.id === id)?.title || "an event";
  const ups = [
    ...lg.slice(0, 30).map(r => ({ at: r.at, ic: "lock", tn: "info", t: `<b>${esc(one(r.person)?.full_name || "Someone")}</b> signed in`, s: `${ROLE_LBL[r.role]} · ${esc(r.device || "")}` })),
    ...(R.lvR || []).map(r => ({ at: r.created_at, ic: "file", tn: "warn", t: `<b>${esc(one(r.student)?.full_name || "A student")}</b> applied for ${esc((r.leave_type || "leave").toLowerCase())} leave`, s: `${fmtShort(r.from_date)}${r.to_date && r.to_date !== r.from_date ? " – " + fmtShort(r.to_date) : ""} · ${esc(r.status)}` })),
    ...(R.hdR || []).map(r => ({ at: r.created_at, ic: "buoy", tn: "bad", t: `<b>${esc(one(r.student)?.full_name || "A student")}</b> raised a help desk request`, s: `${esc(r.request_type || "")} · ${esc(r.subject || "")}` })),
    ...(R.rgR || []).map(r => ({ at: r.created_at, ic: "star", tn: "ok", t: `<b>${esc(one(r.student)?.full_name || "A student")}</b> registered for ${esc(ev(r.event_id))}`, s: "Event registration" })),
    ...(S.data.notices || []).slice(0, 6).map(n => ({ at: n.published_at, ic: "mega", tn: "plain", t: `Circular published: <b>${esc(n.title)}</b>`, s: esc(n.issued_by || "") })),
  ].filter(x => x.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 14);
  return `<section class="rep">
    <div class="rep-h"><h2>${icon("chart")} Today's report</h2><span class="live-dot">Live</span><button class="btn btn-ghost btn-sm" data-act="rep-refresh" style="margin-left:auto">${icon("trend", "sm")} Refresh</button></div>
    <div class="rep-tiles">${tiles.map(([l, v, s, ic, h, tn], i) => `<a class="rep-tile ${tn}" href="${h}" style="--i:${i}"><span class="ic">${icon(ic)}</span><small>${l}</small><b data-count="${typeof v === "number" ? v : ""}">${v}</b><span class="muted">${s}</span></a>`).join("")}</div>
    <div class="grid g-main">
      ${card(`${icon("lock")} Who signed in today`, `${loginBars(lg, c)}<div class="lg-list">${lg.length ? lg.slice(0, 8).map(loginRow).join("") : empty("No one has signed in yet today.", "lock")}</div>`, `<a class="btn btn-ghost btn-sm" href="#logins">See all</a>`)}
      ${card(`${icon("clock")} Latest updates`, ups.length ? `<ol class="tl">${ups.map((u, i) => `<li style="--i:${i}"><span class="tl-ic ${u.tn}">${icon(u.ic, "sm")}</span><div style="min-width:0"><p>${u.t}</p><span class="muted">${u.s}</span></div><time>${ago(u.at)}</time></li>`).join("")}</ol>` : empty("Updates from students and staff will appear here."))}
    </div></section>`;
}
ACT["rep-refresh"] = () => refresh();
{ const l0 = LOAD.admin.dashboard, v0 = VIEWS.admin.dashboard;
  LOAD.admin.dashboard = async () => { S.ui.logDate = TODAY; await Promise.all([l0(), need(["report", "logins"]).catch(e => { console.warn(e); S.data.report = S.data.report || {}; S.data.logins = S.data.logins || []; })]); };
  VIEWS.admin.dashboard = () => { const h = v0(), k = h.indexOf('<div class="grid g4">'); return k < 0 ? h + adminReport() : h.slice(0, k) + adminReport() + h.slice(k); }; }

/* Login activity page */
NAV.admin[0][1].push(["logins", "Login Activity", "lock"]);
LOAD.admin.logins = () => { S.ui.logDate = S.ui.logDate || TODAY; return need(["logins", "counts"]); };
VIEWS.admin.logins = () => {
  const all = S.data.logins || [], role = S.ui.logRole || "all", qq = (S.ui.logQ || "").toLowerCase();
  const list = all.filter(r => (role === "all" || r.role === role) && (!qq || (one(r.person)?.full_name || "").toLowerCase().includes(qq)));
  const uniq = new Set(all.map(r => r.person_id)).size;
  return `${pageHead("Login Activity", `Who opened Tagore Connect on ${fmtDate(S.ui.logDate)} and at what time (IST).`)}
  <section class="card stack">
    <div class="row" style="align-items:flex-end"><div class="field" style="max-width:200px"><label for="lg-date">Date</label><input class="input" type="date" id="lg-date" data-ui="logDate" data-reload="1" value="${S.ui.logDate}" max="${TODAY}"></div>
      <div class="field" style="flex:1;min-width:180px"><label for="lg-q">Search name</label><input class="input" id="lg-q" data-ui="logQ" value="${esc(S.ui.logQ || "")}" placeholder="Type a name"></div></div>
    ${tabs("logRole", [["all", `All (${all.length})`], ["student", "Students"], ["faculty", "Faculty"], ["hod", "HODs"], ["admin", "Admin"]], role)}
    <div class="row muted" style="font-size:.85rem">${uniq} ${uniq === 1 ? "person" : "people"} · ${all.length} visit${all.length === 1 ? "" : "s"}</div>
    ${loginBars(all, S.data.counts)}
    ${table(["Name", "Role", "Department", "Time", "Device"], list.map(r => { const p = one(r.person) || {}; return `<tr><td><b>${esc(p.full_name || "Removed user")}</b></td><td>${badge(ROLE_LBL[r.role] || r.role, ROLE_TN[r.role])}</td><td>${esc(byId(L.departments, p.department_id)?.code || "–")}</td><td class="mono">${timeIST(r.at)}</td><td class="muted">${esc(r.device || "")}</td></tr>`; }), "No sign-ins on this day.")}
  </section>`;
};

/* Day order strip on every dashboard, right under the welcome card */
for (const role of ["student", "faculty", "hod", "admin"]) {
  const v0 = VIEWS[role].dashboard;
  VIEWS[role].dashboard = () => { const h = v0(), a = h.indexOf('pd-acts">'); if (a < 0) return pdTop(h, doStrip()); const i = h.indexOf("</section>", a) + 10; return h.slice(0, i) + doStrip() + h.slice(i); };
}

/* ---------- Animated circulars and events ---------- */
const REDUCED = () => matchMedia?.("(prefers-reduced-motion: reduce)").matches;
{ const f0 = feedTop;
  feedTop = function () {
    const role = S.me.role;
    const notes = (S.data.notices || []).filter(n => role !== "student" || n.audience !== "Staff")
      .filter(n => noteForMe(n)).slice(0, 8);
    const evAll = S.data.events || [], evs = [...evAll.filter(e => e.event_date >= TODAY).sort((a, b) => a.event_date.localeCompare(b.event_date)), ...evAll.filter(e => e.event_date < TODAY).sort((a, b) => b.event_date.localeCompare(a.event_date))].slice(0, 8);
    const tick = notes.slice(0, 6).map(n => `<button class="tk-item" data-act="open-notice" data-id="${n.id}"><i class="tk-cat ${n.category}">${esc(NOTICE_LABEL[n.category])}</i>${esc(n.title)}</button>`).join('<span class="tk-sep">✦</span>');
    const ticker = notes.length ? `<div class="ticker" aria-label="Latest circulars"><span class="tk-badge"><i></i>Latest</span><div class="tk-view"><div class="tk-run" style="--dur:${Math.max(18, notes.slice(0, 6).length * 7)}s">${tick}<span class="tk-sep">✦</span><span class="tk-dup" aria-hidden="true">${tick.replace(/<button /g, '<button tabindex="-1" ')}<span class="tk-sep">✦</span></span></div></div></div>` : "";
    const read = role === "student" && typeof readSet === "function" ? readSet() : new Set();
    const noteCard = (n, i) => { const m = mediaOf(n)[0]; return `<button class="nt-card ${read.has(n.id) ? "" : "unread"} c-${n.category}" style="--i:${i}" data-act="open-notice" data-id="${n.id}">
      ${m ? `<span class="nt-thumb">${mediaEl(m)}${m.type === "video" ? `<span class="m-play">${icon("right", "sm")}</span>` : ""}</span>` : `<span class="nt-ic">${icon(NOTICE_IC[n.category])}</span>`}
      <span class="f-txt"><span class="eyebrow">${NOTICE_LABEL[n.category]} · ${fmtShort(istDay(n.published_at))}</span><b>${esc(n.title)}</b><span class="muted">${esc(n.body.slice(0, 90))}${n.body.length > 90 ? "…" : ""}</span></span>
      ${read.has(n.id) || role !== "student" ? "" : `<span class="nt-new">New</span>`}</button>`; };
    const scroll = notes.length > 3;
    const noteHref = role === "admin" ? "#circulars" : "#notices", evHref = role === "admin" || role === "student" ? "#events" : "";
    const slide = (e, i) => { const list = mediaOf(e), m = list.find(x => x.type !== "video") || list[0], film = list.some(x => x.type === "video"), d = parseISO(e.event_date), left = Math.round((d - parseISO(TODAY)) / 864e5);
      return `<button class="ev-slide ${i === 0 ? "on" : ""}" data-act="feed-event" data-id="${e.id}" data-i="${i}" aria-hidden="${i === 0 ? "false" : "true"}" ${i ? 'tabindex="-1"' : ""}>
        ${m && m.type !== "video" ? `<span class="ev-blur" style="background-image:url('${esc(encodeURI(mediaUrl(m.path)).replace(/'/g, "%27"))}')"></span>` : ""}
        <span class="ev-bg ${!m ? "ev-blank c" + (i % 4) : m.type === "video" ? "ev-film" : ""}">${!m ? `<span class="ev-sparks">${icon("star", "lg")}</span>` : m.type === "video" ? "" : mediaEl(m)}${film ? `<span class="ev-play"></span>` : ""}${m?.type === "video" ? `<span class="ev-watch">Tap to watch the video</span>` : ""}</span><span class="ev-shade"></span>
        <span class="ev-date"><b>${d.getDate()}</b>${d.toLocaleDateString("en-IN", { month: "short" })}</span>
        <span class="ev-when ${left < 0 ? "done" : ""}">${left < 0 ? "Completed" : left === 0 ? "Today" : left === 1 ? "Tomorrow" : `In ${left} days`}</span>
        <span class="ev-info"><span class="eyebrow">${esc(e.category)}</span><b>${esc(e.title)}</b><span>${e.venue ? esc(e.venue) + " · " : ""}${fmtDate(e.event_date)}</span></span></button>`; };
    return `<section class="feed feed2">
      ${ticker}
      <div class="card f-col f-notes"><div class="row between"><h2>${icon("mega")} Circulars</h2><a class="btn btn-ghost btn-sm" href="${noteHref}">View all</a></div>
        ${notes.length ? `<div class="nt-view ${scroll ? "scroll" : ""}"><div class="nt-run" style="--dur:${notes.length * 4.5}s">${notes.map(noteCard).join("")}${scroll ? `<div class="nt-dup" aria-hidden="true">${notes.map(noteCard).join("").replace(/<button /g, '<button tabindex="-1" ')}</div>` : ""}</div></div>` : empty("No circulars yet.")}</div>
      <div class="card f-col f-events"><div class="row between"><h2>${icon("star")} Events</h2>${evHref ? `<a class="btn btn-ghost btn-sm" href="${evHref}">View all</a>` : ""}</div>
        ${evs.length ? `<div class="ev-car" id="ev-car" data-n="${evs.length}"><div class="ev-stage">${evs.map(slide).join("")}</div>
          ${evs.length > 1 ? `<button class="ev-nav prev" data-act="ev-go" data-d="-1" aria-label="Previous event">${icon("right", "sm")}</button><button class="ev-nav next" data-act="ev-go" data-d="1" aria-label="Next event">${icon("right", "sm")}</button>
          <div class="ev-dots">${evs.map((e, i) => `<button class="${i ? "" : "on"}" data-act="ev-dot" data-i="${i}" aria-label="Event ${i + 1}"><i></i></button>`).join("")}</div>` : ""}</div>` : empty("No events yet.")}</div>
    </section>`;
  };
}
let _evTimer = null, _evIdx = 0;
function evShow(i) {
  const car = document.getElementById("ev-car"); if (!car) return false;
  const n = Number(car.dataset.n); _evIdx = ((i % n) + n) % n;
  car.querySelectorAll(".ev-slide").forEach((s, k) => { const on = k === _evIdx; s.classList.toggle("on", on); s.setAttribute("aria-hidden", on ? "false" : "true"); s.tabIndex = on ? 0 : -1; });
  car.querySelectorAll(".ev-dots button").forEach((d, k) => d.classList.toggle("on", k === _evIdx));
  return true;
}
function evStart() {
  clearInterval(_evTimer); _evIdx = 0;
  const car = document.getElementById("ev-car"); if (!car || Number(car.dataset.n) < 2 || REDUCED()) return;
  car.addEventListener("mouseenter", () => (car._hold = true)); car.addEventListener("mouseleave", () => (car._hold = false));
  car.addEventListener("focusin", () => (car._hold = true)); car.addEventListener("focusout", () => (car._hold = false));
  _evTimer = setInterval(() => { const c = document.getElementById("ev-car"); if (!c) { clearInterval(_evTimer); return; } if (c._hold || document.hidden) return; evShow(_evIdx + 1); }, 4500);
}
/* swipe left or right on the poster */
let _evX = null, _evY = 0;
document.addEventListener("touchstart", e => { const c = e.target.closest?.("#ev-car"); _evX = c ? e.touches[0].clientX : null; if (c) { _evY = e.touches[0].clientY; c._hold = true; } }, { passive: true });
document.addEventListener("touchend", e => {
  if (_evX == null) return; const car = document.getElementById("ev-car"), dx = e.changedTouches[0].clientX - _evX, dy = e.changedTouches[0].clientY - _evY; _evX = null; if (!car) return;
  car._hold = false;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) evShow(_evIdx + (dx < 0 ? 1 : -1));
}, { passive: true });
ACT["ev-go"] = t => { evShow(_evIdx + Number(t.dataset.d)); };
ACT["ev-dot"] = t => { evShow(Number(t.dataset.i)); };
new MutationObserver(() => { const car = document.getElementById("ev-car"); if (car && !car._wired) { car._wired = true; evStart(); } }).observe(document.body, { childList: true, subtree: true });

/* Count-up numbers on the report tiles */
new MutationObserver(() => { if (REDUCED()) return; document.querySelectorAll(".rep-tile b[data-count]:not([data-done])").forEach(b => { b.dataset.done = 1; const n = Number(b.dataset.count); if (!n) return; const t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 900); b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); }).observe(document.body, { childList: true, subtree: true });

/* Popups open by zooming out of the card that was clicked */
for (const k of ["open-notice", "feed-event"]) {
  const o = ACT[k];
  ACT[k] = t => { const r = t.getBoundingClientRect(); o(t); const m = document.querySelector("#modal-root .modal"); if (!m || REDUCED()) return;
    const mr = m.getBoundingClientRect(); const dx = (r.left + r.width / 2) - (mr.left + mr.width / 2), dy = (r.top + r.height / 2) - (mr.top + mr.height / 2);
    m.style.setProperty("--zx", dx + "px"); m.style.setProperty("--zy", dy + "px"); m.style.setProperty("--zs", Math.max(.15, Math.min(.6, r.width / mr.width)).toFixed(2));
    m.classList.add("zoom-open"); m.closest(".overlay")?.classList.add("ov-fade"); };
}
document.addEventListener("input", e => { if (e.target.id !== "lg-q") return; const el = e.target, pos = el.selectionStart; S.ui.logQ = el.value; rerender(); const n = document.getElementById("lg-q"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } });

/* ---------- Quick links: Webmail for everyone, cPanel for admin only ---------- */
const LINKS = {
  webmail: { url: "https://tcas.net.in:2096/", title: "College Webmail", sub: "Open your @tcas.net.in mailbox", cls: "ql-mail",
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="11" width="38" height="27" rx="5" fill="#fff"/><path d="M7 14l17 13 17-13" fill="none" stroke="#2563EB" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="12" r="7" fill="#F43F5E" stroke="#fff" stroke-width="2.5"/><path d="M34.2 12h5.6M37 9.2v5.6" stroke="#fff" stroke-width="0" /></svg>` },
  cpanel: { url: "https://www.jerusalemengg.ac.in:2083/", title: "cPanel", sub: "Website, email accounts & hosting", cls: "ql-cpanel",
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="8" width="34" height="11" rx="3.5" fill="#fff"/><rect x="7" y="22" width="34" height="11" rx="3.5" fill="#fff" opacity=".92"/><circle cx="13" cy="13.5" r="2" fill="#FF6C2C"/><circle cx="13" cy="27.5" r="2" fill="#22C55E"/><path d="M19 13.5h15M19 27.5h11" stroke="#9A3412" stroke-width="2.4" stroke-linecap="round"/><path d="M24 33v5M16 41h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>` },
};
function quickLinks() {
  const keys = S.me.role === "admin" ? ["cpanel", "webmail"] : ["webmail"];
  return `<section class="ql-row">${keys.map((k, i) => { const l = LINKS[k]; return `<a class="ql ${l.cls}" href="${l.url}" target="_blank" rel="noopener noreferrer" style="--i:${i}">
    <span class="ql-ic">${l.svg}</span><span class="ql-txt"><b>${l.title}</b><span>${l.sub}</span></span>
    ${k === "cpanel" ? `<span class="ql-tag">Admin only</span>` : ""}<span class="ql-go">${icon("right", "sm")}</span></a>`; }).join("")}</section>`;
}
for (const role of ["student", "faculty", "hod", "admin"]) {
  const v0 = VIEWS[role].dashboard;
  VIEWS[role].dashboard = () => v0() + pdSec("College links") + quickLinks();
}

/* ================= Department filters, multi-department circulars, staff leave ================= */

/* ---------- Department filter + search on admin lists ---------- */
const DEPT_OF = {
  courses: c => c.department_id,
  sections: s => courseOf(s)?.department_id,
  subjects: s => byId(L.courses, s.course_id)?.department_id,
  allocations: a => [deptOfSection(a.section_id), byId(L.staff, a.faculty_id)?.department_id],
};
const deptSelect = (key, label = "All departments") => `<div class="field f-dept"><select class="input" data-ui="${key}" aria-label="Filter by department"><option value="">${label}</option>${[...L.departments].sort((a, b) => a.name.localeCompare(b.name)).map(d => `<option value="${d.id}" ${S.ui[key] === d.id ? "selected" : ""}>${esc(d.name.replace(/^Department of /, ""))} (${esc(d.code)})</option>`).join("")}</select></div>`;
const inDept = (d, dv) => !dv || (Array.isArray(d) ? d.includes(dv) : d === dv);
crudPage = function (kind, title, sub, heads, rowFn, searchText, emptyMsg, extra = "") {
  const df = S.me.role === "admin" ? DEPT_OF[kind] : null, key = "dept_" + kind, dv = S.ui[key] || "";
  const qq = (S.ui.crudQ || "").toLowerCase(), all = CRUD[kind].rows();
  const list = all.filter(r => !qq || searchText(r).toLowerCase().includes(qq)).filter(r => !df || inDept(df(r), dv));
  const ph = kind === "allocations" ? "Search faculty name, class or subject" : kind === "subjects" ? "Search subject code or name" : kind === "sections" ? "Search class" : "Search";
  const tools = `<div class="row filter-row">${searchBox(ph)}${df ? deptSelect(key) : ""}${qq || dv ? `<span class="f-count">${list.length} of ${all.length}</span>` : ""}</div>`;
  return `${pageHead(title, sub, `<button class="btn btn-primary" data-act="crud-new" data-kind="${kind}">${icon("plus", "sm")} Add ${CRUD[kind].title}</button>`)}${extra}
  <section class="card stack">${all.length > 6 || df ? tools : ""}${table([...heads, ""], list.map(r => `<tr>${rowFn(r)}<td class="r">${actBtns(kind, r.id)}</td></tr>`), all.length ? "No matches." : emptyMsg)}</section>`;
};
/* Allocations: show which department each class belongs to */
{ const v0 = VIEWS.admin.allocations; VIEWS.admin.allocations = () => v0(); }

/* Staff page: department + role filter */
{ const v0 = VIEWS.admin.staff;
  VIEWS.admin.staff = () => {
    const dv = S.ui.staffDept || "", rv = S.ui.staffRole || "", full = L.staff;
    L.staff = full.filter(p => (!dv || p.department_id === dv) && (!rv || p.role === rv));
    let h; try { h = v0(); } finally { L.staff = full; }
    const sbx = searchBox("Search name, email or employee ID");
    const roleSel = `<div class="field f-dept" style="max-width:190px"><select class="input" data-ui="staffRole" aria-label="Filter by role"><option value="">All roles</option>${[["hod", "HOD"], ["faculty", "Faculty"], ["admin", "Administrator"]].map(([v, t]) => `<option value="${v}" ${rv === v ? "selected" : ""}>${t}</option>`).join("")}</select></div>`;
    const shown = full.filter(p => (!dv || p.department_id === dv) && (!rv || p.role === rv)).length;
    return h.replace(`<div class="row">${sbx}</div>`, `<div class="row filter-row">${sbx}${deptSelect("staffDept")}${roleSel}${dv || rv ? `<span class="f-count">${shown} of ${full.length}</span>` : ""}</div>`);
  }; }

/* Allocation form: pick a department first to narrow classes and subjects */
{ const c = CRUD.allocations, f0 = c.fields;
  c.fields = r => { const hodLock = S.me.role === "hod", d0 = hodLock ? S.me.department_id : r.section_id ? deptOfSection(r.section_id) : (S.ui.dept_allocations || "");
    return `<div class="field full" data-f="_dept"><label for="f-_dept">Department</label><select class="input" id="f-_dept" data-alloc-dept="1" ${hodLock ? "disabled" : ""}><option value="">All departments</option>${L.departments.map(d => `<option value="${d.id}" ${d.id === d0 ? "selected" : ""}>${esc(d.name)} (${esc(d.code)})</option>`).join("")}</select><span class="hint">Shows only that department's classes and subjects. Faculty from the department are listed first.</span></div>` + f0(r); };
  const fill = (sel, opts, groups) => { if (!sel) return; const cur = sel.value; sel.innerHTML = `<option value="">Select…</option>` + (groups ? groups.filter(g => g[1].length).map(([lab, os]) => `<optgroup label="${esc(lab)}">${os.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}</optgroup>`).join("") : opts.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")); if ([...sel.options].some(o => o.value === cur)) sel.value = cur; };
  const apply = () => { const ds = document.getElementById("f-_dept"); if (!ds) return; const dv = ds.value;
    fill(document.getElementById("f-section_id"), L.sections.filter(s => !dv || deptOfSection(s) === dv).map(s => [s.id, sectionLabel(s)]));
    fill(document.getElementById("f-subject_id"), L.subjects.filter(s => !dv || byId(L.courses, s.course_id)?.department_id === dv).map(s => [s.id, `${s.code} – ${s.name} (${byId(L.courses, s.course_id)?.code || ""}, Sem ${s.semester})`]));
    const t = teacherOpts(); fill(document.getElementById("f-faculty_id"), null, dv ? [[deptName(dv), t.filter(o => byId(L.staff, o[0])?.department_id === dv)], ["Other departments", t.filter(o => byId(L.staff, o[0])?.department_id !== dv)]] : [["All faculty", t]]); };
  document.addEventListener("change", e => { if (e.target.dataset?.allocDept) apply(); });
  new MutationObserver(() => { const ds = document.getElementById("f-_dept"); if (ds && !ds._done) { ds._done = 1; apply(); } }).observe(document.body, { childList: true, subtree: true });
  /* When the class changes, keep subjects to that class's course */
  document.addEventListener("change", e => { if (e.target.id !== "f-section_id" || !document.getElementById("f-_dept")) return; const sec = byId(L.sections, e.target.value); if (!sec) return;
    const sel = document.getElementById("f-subject_id"); fill(sel, L.subjects.filter(s => s.course_id === sec.course_id).map(s => [s.id, `${s.code} – ${s.name} (Sem ${s.semester})`])); });
}

/* ---------- Circulars for several departments ---------- */
const noteDepts = n => (n?.department_ids || []).length ? n.department_ids : n?.department_id ? [n.department_id] : [];
const noteForMe = n => { if (S.me.role === "admin") return true; const ids = noteDepts(n); if (!ids.length) return true; const my = S.me.department_id || deptOfSection(S.sp?.section_id); return ids.includes(my); };
const deptCodes = ids => ids.map(id => byId(L.departments, id)?.code || "").filter(Boolean).join(", ");
{ const v0 = VIEWS.admin.circulars;
  VIEWS.admin.circulars = () => {
    let h = v0();
    const pick = `<div class="field" data-f="departments"><label>Departments <span class="faint" style="font-weight:500">— tick one or more, or leave empty for the whole college</span></label>
      <div class="dchips" id="dchips">${[...L.departments].sort((a, b) => a.code.localeCompare(b.code)).map(d => `<label class="dchip" title="${esc(d.name)}"><input type="checkbox" name="dept_multi" value="${d.id}"><span>${esc(d.code)}</span></label>`).join("")}</div>
      <div class="row" style="gap:14px"><button type="button" class="link" data-act="dchips" data-v="1">Select all</button><button type="button" class="link" data-act="dchips" data-v="0">Clear</button><span class="faint" id="dchips-n" style="font-size:.78rem">Whole college</span></div></div>`;
    h = h.replace(/<div class="field [^"]*" data-f="department_id">[\s\S]*?<span class="msg"><\/span><\/div>/, pick);
    for (const n of S.data.notices || []) { const ids = noteDepts(n); if (ids.length > 1) h = h.replace(`${NOTICE_LABEL[n.category]} · ${esc(deptName(n.department_id))}</span><b style="display:block">${esc(n.title)}`, `${NOTICE_LABEL[n.category]} · ${esc(deptCodes(ids))}</span><b style="display:block">${esc(n.title)}`); }
    return h.replace('<option value="department">Department only</option>', '<option value="department">Department notice</option>');
  }; }
const dchipCount = () => { const n = document.querySelectorAll('#dchips input:checked').length, el = document.getElementById("dchips-n"); if (el) el.textContent = n ? `${n} department${n > 1 ? "s" : ""} selected` : "Whole college"; };
ACT.dchips = t => { document.querySelectorAll('#dchips input').forEach(c => (c.checked = t.dataset.v === "1")); dchipCount(); };
document.addEventListener("change", e => { if (e.target.name === "dept_multi") dchipCount(); });
FORM.circular = async (v, btn) => {
  const ids = [...document.querySelectorAll('#circ-form input[name="dept_multi"]:checked')].map(c => c.value);
  const media = takeMedia(), body = (v.body || "").trim();
  const keep = () => { S.ui.mediaFor = "circ:new"; S.ui.media = media; };
  if (!(v.title || "").trim() && !body && !media.length) { keep(); throw new Error("Add a title, a message or at least one photo."); }
  if (v.category === "department" && !ids.length) { keep(); throw new Error("Tick at least one department for a department notice."); }
  let title = (v.title || "").trim() || (body ? body.split("\n")[0].slice(0, 80) : "") || (media.some(m => m.type === "video") ? "New video" : "New photos");
  if (title.length < 5) title = (title + " – Circular").slice(0, 160);
  const cat = v.category || "general";
  const done = await busyBtn(btn);
  try { await q(sb.from("announcements").insert({ title, body, category: cat, department_id: ids[0] || null, department_ids: ids, audience: v.audience || "Everyone", issued_by: (v.issued_by || "").trim() || "College Office", published_by: S.me.id, media })); }
  catch (e) { keep(); throw e; } finally { done(); }
  toast(ids.length ? `Circular sent to ${ids.length} department${ids.length > 1 ? "s" : ""}` : "Circular published to the whole college"); refresh();
};

/* ---------- Staff leave: HOD first, then Principal / college office ---------- */
const SL_TYPES = ["Casual Leave", "Medical Leave", "On Duty", "Earned Leave", "Permission", "Maternity Leave", "Loss of Pay", "Other"];
const SL_LABEL = { pending_hod: "Waiting for HOD", pending_principal: "Waiting for Principal", approved: "Approved", rejected: "Rejected", withdrawn: "Withdrawn" };
const SL_TONE = { pending_hod: "warn", pending_principal: "info", approved: "ok", rejected: "bad", withdrawn: "plain" };
const slDays = l => l.half_day ? 0.5 : daysBetween(l.from_date, l.to_date);
const slWhen = l => `${fmtDate(l.from_date)}${l.to_date !== l.from_date ? " – " + fmtDate(l.to_date) : ""}${l.half_day ? ` (${l.half_day === "FN" ? "Forenoon" : "Afternoon"})` : ""} · ${slDays(l)} day${slDays(l) === 1 ? "" : "s"}`;
const isFinalApprover = () => S.me.role === "admin" || S.isPrincipal === true;
FETCH.staffLeaves = async () => ((await q(sb.from("staff_leaves").select("*, person:people!staff_leaves_person_id_fkey(full_name,department_id,role)").order("created_at", { ascending: false }).limit(600))) || [])
  .map(l => ({ ...l, status: l.status || "pending_hod", created_at: l.created_at || new Date().toISOString() }));

{ const _ll = loadLookups; loadLookups = async () => { await _ll();
    if (S.me && ["faculty", "hod"].includes(S.me.role)) { try { const { data } = await sb.rpc("is_principal"); S.isPrincipal = data === true; } catch { S.isPrincipal = false; } } else S.isPrincipal = false;
    const fac = NAV.faculty[0][1];
    if (S.isPrincipal && !fac.some(x => x[0] === "staffleave")) fac.push(["staffleave", "Staff Leave Approvals", "ok"]);
  }; }
NAV.faculty[0][1].push(["myleave", "My Leave", "file"]);
NAV.hod[0][1].push(["staffleave", "Staff Leave", "ok"], ["myleave", "My Leave", "file"]);
{ const g = NAV.admin.find(x => x[0] === "People"); (g ? g[1] : NAV.admin[0][1]).push(["staffleave", "Staff Leave", "ok"]); }

function slSteps(l) {
  const person = one(l.person) || {}, viaHod = !!l.hod_at || l.status === "pending_hod" || (l.status === "rejected" && !l.final_at);
  const hodState = l.status === "pending_hod" ? "now" : l.hod_at ? (l.status === "rejected" && !l.final_at ? "bad" : "ok") : "skip";
  const priState = l.status === "pending_principal" ? "now" : l.final_at ? (l.status === "approved" ? "ok" : "bad") : l.status === "withdrawn" || hodState === "bad" ? "off" : "wait";
  const step = (st, t, s) => `<li class="sl-st ${st}"><i>${st === "ok" ? icon("check", "sm") : st === "bad" ? "✕" : st === "now" ? "" : st === "skip" ? "–" : ""}</i><b>${t}</b><span>${s}</span></li>`;
  return `<ol class="sl-steps">${step("ok", "Applied", fmtShort(istDay(l.created_at)))}
    ${step(hodState, "HOD", hodState === "skip" ? (person.role === "hod" ? "Applicant is HOD" : "No HOD") : hodState === "now" ? "Waiting" : `${hodState === "ok" ? "Approved" : "Rejected"} · ${esc(staffName(l.hod_by) || "HOD")}`)}
    ${step(priState, "Principal", priState === "now" ? "Waiting" : priState === "ok" || priState === "bad" ? `${priState === "ok" ? "Approved" : "Rejected"} · ${esc(staffName(l.final_by) || "Office")}` : priState === "off" ? "—" : "Next")}</ol>`;
}
const slRemarks = l => [l.hod_remark ? `<div class="sl-rm"><b>HOD:</b> ${esc(l.hod_remark)}</div>` : "", l.final_remark ? `<div class="sl-rm"><b>Principal:</b> ${esc(l.final_remark)}</div>` : ""].join("");

/* My Leave (faculty and HOD) */
const myLeaveLoad = () => need(["staffLeaves"]);
const myLeaveView = () => {
  const mine = (S.data.staffLeaves || []).filter(l => l.person_id === S.me.id);
  const yr = String(new Date().getFullYear()), used = mine.filter(l => l.status === "approved" && l.from_date.startsWith(yr));
  const sum = t => used.filter(l => l.leave_type === t).reduce((s, l) => s + slDays(l), 0);
  const route = S.me.role === "hod" ? "Your request goes straight to the Principal." : "Your HOD approves first, then the Principal gives the final approval.";
  return `${pageHead("My leave", route)}
  <div class="grid g4">${stat("Casual leave taken", sum("Casual Leave"), yr, "file", "")}${stat("Medical leave taken", sum("Medical Leave"), yr, "plus", "")}${stat("On duty", sum("On Duty"), yr, "star", "")}${stat("Waiting", mine.filter(l => l.status.startsWith("pending")).length, "Requests in progress", "clock", mine.some(l => l.status.startsWith("pending")) ? "warn" : "ok")}</div>
  <div class="grid g-main">
    ${card("My requests", mine.length ? `<div class="sl-list">${mine.map(l => `<div class="sl-item"><div class="row between"><div style="min-width:0"><b>${esc(l.leave_type)}</b><div class="muted" style="font-size:.8rem">${slWhen(l)}</div></div>${badge(SL_LABEL[l.status], SL_TONE[l.status])}</div>
      <p class="sl-reason">${esc(l.reason)}</p>${slSteps(l)}${slRemarks(l)}
      ${l.status.startsWith("pending") ? `<div class="row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" data-act="sl-withdraw" data-id="${l.id}">Withdraw</button></div>` : ""}</div>`).join("")}</div>` : empty("You have not applied for leave yet.", "file"))}
    ${card("Apply for leave", `<form id="sl-form" data-form="staffleave" novalidate class="stack">
      ${fld({ n: "leave_type", l: "Type of leave", req: true, val: "Casual Leave", opts: SL_TYPES })}
      <div class="form-grid">${fld({ n: "from_date", l: "From", type: "date", req: true, val: TODAY })}${fld({ n: "to_date", l: "To", type: "date", req: true, val: TODAY })}</div>
      ${fld({ n: "half_day", l: "Duration (for a single day)", val: "", opts: [["FN", "Half day – Forenoon"], ["AN", "Half day – Afternoon"]], blank: "Full day" })}
      ${fld({ n: "reason", l: "Reason", type: "textarea", req: true, attrs: 'minlength="5" maxlength="500"', ph: "e.g. Attending a family function" })}
      <button class="btn btn-primary" type="submit" data-busy="Sending…">${icon("send", "sm")} Send request</button></form>`)}
  </div>`;
};
LOAD.faculty.myleave = myLeaveLoad; VIEWS.faculty.myleave = myLeaveView;
LOAD.hod.myleave = myLeaveLoad; VIEWS.hod.myleave = myLeaveView;
FORM.staffleave = async (v, btn) => {
  if (v.to_date < v.from_date) throw new Error("The 'To' date cannot be before the 'From' date.");
  if (v.half_day && v.to_date !== v.from_date) throw new Error("Half day leave must be for a single date.");
  const done = await busyBtn(btn);
  try { await q(sb.from("staff_leaves").insert({ person_id: S.me.id, leave_type: v.leave_type, from_date: v.from_date, to_date: v.to_date, half_day: v.half_day || null, reason: v.reason.trim() })); } finally { done(); }
  toast(S.me.role === "hod" ? "Sent to the Principal" : "Sent to your HOD"); refresh();
};
ACT["sl-withdraw"] = t => confirmBox("Withdraw this request?", "It will be cancelled and no one needs to approve it.", "Withdraw", async () => { await q(sb.rpc("staff_leave_withdraw", { p_id: t.dataset.id })); toast("Request withdrawn", "info"); refresh(); });

/* Approvals: HOD (first step) and Principal / admin (final step) */
const slApproveLoad = () => need(["staffLeaves"]);
const slApproveView = () => {
  const all = (S.data.staffLeaves || []).filter(l => l.person_id !== S.me.id);
  const iAmHod = S.me.role === "hod", fin = isFinalApprover();
  const waitingMine = l => (iAmHod && l.status === "pending_hod" && l.department_id === S.me.department_id) || (fin && l.status === "pending_principal");
  const tab = S.ui.slTab || "waiting", dv = S.ui.slDept || "";
  const list = all.filter(l => tab === "waiting" ? waitingMine(l) : tab === "progress" ? l.status.startsWith("pending") && !waitingMine(l) : !l.status.startsWith("pending")).filter(l => !dv || l.department_id === dv);
  const n = all.filter(waitingMine).length;
  const sub = iAmHod && !fin ? `Requests from ${esc(deptName(S.me.department_id))}. After you approve, they go to the Principal.` : "Final approval, after the HOD has approved. HODs' own requests come straight here.";
  return `${pageHead("Staff leave", sub)}
  <section class="card stack">
    <div class="row filter-row">${tabs("slTab", [["waiting", `Waiting for you${n ? ` (${n})` : ""}`], ["progress", "In progress"], ["done", "Decided"]], tab)}${fin ? deptSelect("slDept") : ""}</div>
    ${list.length ? `<div class="sl-list">${list.map(l => { const p = one(l.person) || {}; return `<div class="sl-item"><div class="row between"><div style="min-width:0"><b>${esc(p.full_name || "Staff member")}</b> ${badge(p.role === "hod" ? "HOD" : "Faculty", p.role === "hod" ? "warn" : "info")}<div class="muted" style="font-size:.8rem">${esc(deptName(l.department_id) || "")} · ${esc(l.leave_type)} · ${slWhen(l)}</div></div>${badge(SL_LABEL[l.status], SL_TONE[l.status])}</div>
      <p class="sl-reason">${esc(l.reason)}</p>${slSteps(l)}${slRemarks(l)}
      ${waitingMine(l) ? `<div class="row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" data-act="sl-decide" data-id="${l.id}" data-ok="0">Reject</button><button class="btn btn-primary btn-sm" data-act="sl-decide" data-id="${l.id}" data-ok="1">${icon("check", "sm")} ${l.status === "pending_hod" ? "Approve & send to Principal" : "Give final approval"}</button></div>` : ""}</div>`; }).join("")}</div>` : empty(tab === "waiting" ? "Nothing is waiting for you." : "No requests here.", "ok")}
  </section>`;
};
LOAD.hod.staffleave = slApproveLoad; VIEWS.hod.staffleave = slApproveView;
LOAD.admin.staffleave = slApproveLoad; VIEWS.admin.staffleave = slApproveView;
LOAD.faculty.staffleave = slApproveLoad; VIEWS.faculty.staffleave = () => S.isPrincipal ? slApproveView() : empty("Only the Principal can open this page.");
ACT["sl-decide"] = t => { const ok = t.dataset.ok === "1", l = (S.data.staffLeaves || []).find(x => x.id === t.dataset.id); if (!l) return;
  openModal({ title: ok ? (l.status === "pending_hod" ? "Approve and send to Principal" : "Give final approval") : "Reject leave", body: `<form id="sld-form" data-form="sldecide" novalidate class="stack"><input type="hidden" name="id" value="${l.id}"><input type="hidden" name="ok" value="${ok ? 1 : 0}">
    <p class="muted" style="margin:0">${esc(one(l.person)?.full_name || "")} · ${esc(l.leave_type)} · ${slWhen(l)}</p>
    ${fld({ n: "remark", l: ok ? "Remark (optional)" : "Reason for rejecting", type: "textarea", req: !ok, attrs: 'maxlength="300"' })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn ${ok ? "btn-primary" : "btn-bad"}" type="submit" form="sld-form" data-busy="Saving…">${ok ? "Approve" : "Reject"}</button>` }); };
FORM.sldecide = async (v, btn) => { const done = await busyBtn(btn); let r;
  try { const res = await sb.rpc("staff_leave_decide", { p_id: v.id, p_ok: v.ok === "1", p_remark: v.remark || null }); if (res.error) throw res.error; r = res.data; } finally { done(); }
  closeModal(); toast(r === "pending_principal" ? "Approved — sent to the Principal" : r === "approved" ? "Leave approved" : r === "rejected" ? "Leave rejected" : "Saved", r === "rejected" ? "info" : "ok"); refresh(); };

/* Pending staff leave on HOD and admin dashboards */
for (const role of ["hod", "admin"]) {
  const l0 = LOAD[role].dashboard, v0 = VIEWS[role].dashboard;
  LOAD[role].dashboard = async () => { await Promise.all([l0(), need(["staffLeaves"]).catch(() => { S.data.staffLeaves = S.data.staffLeaves || []; })]); };
  VIEWS[role].dashboard = () => { const h = v0(), w = (S.data.staffLeaves || []).filter(l => role === "hod" ? l.status === "pending_hod" && l.department_id === S.me.department_id && l.person_id !== S.me.id : l.status === "pending_principal");
    if (!w.length) return h; const bar = `<a class="alert warn sl-alert" href="#staffleave">${icon("file")}<div><p><b>${w.length} staff leave request${w.length > 1 ? "s" : ""}</b> waiting for your ${role === "hod" ? "approval" : "final approval"}.</p></div><span class="btn btn-sm btn-primary">Review</span></a>`;
    const i = h.indexOf("</section>"); return i < 0 ? bar + h : h.slice(0, i + 10) + bar + h.slice(i + 10); };
}

/* ================= Period timings, HOD subjects/allocation, staff timetable editing, app links ================= */

/* ---------- Period timings (admin sets them; everyone sees them) ---------- */
const to12 = t => { const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`; };
const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const DEFAULT_TIMES = [["09:00", "09:50"], ["09:50", "10:40"], ["10:55", "11:45"], ["11:45", "12:35"], ["13:30", "14:20"], ["14:20", "15:10"]];
const yearsList = () => { const mx = Math.max(3, ...(L.sections || []).map(x => x.year || 0)); return Array.from({ length: mx }, (_, i) => i + 1); };
const okTimes = a => Array.isArray(a) && (a.length === 5 || a.length === 6) && a.every(p => Array.isArray(p) && p[0] && p[1]);
function timesFor(y) { const pt = S.settings?.period_times; if (Array.isArray(pt) && pt.length === 6 && okTimes(pt)) return pt.slice(0, 5); if (pt && typeof pt === "object" && !Array.isArray(pt)) { const a = pt[String(y)] || pt["1"]; if (okTimes(a)) return a; } return DEFAULT_TIMES.slice(0, 5); }
const periodTimes = (y = 1) => timesFor(y);
const periodsOf = y => timesFor(y).map(([a, b], i) => [ROMAN[i + 1], to12(a), to12(b)]);
const periodMinOf = y => timesFor(y).map(([a, b]) => [toMin(a), toMin(b)]);
function applyPeriods() { const n = periodTimes(1).length; PERIODS.length = n; PERIOD_MIN.length = n; periodTimes(1).forEach(([a, b], i) => { PERIODS[i] = [ROMAN[i + 1], to12(a), to12(b)]; PERIOD_MIN[i] = [toMin(a), toMin(b)]; }); }
{ const _ll = loadLookups; loadLookups = async () => { await _ll(); applyPeriods(); }; }
const periodCard = () => `<section class="card pt-card"><div class="row between"><div><h2 style="margin:0">${icon("clock")} Period timings</h2><span class="muted" style="font-size:.82rem">Each year can have its own timings. Shown on every timetable and used to highlight the current period.</span></div>${S.me.role === "admin" ? `<button class="btn btn-primary btn-sm" data-act="pt-edit">${icon("pencil", "sm")} Edit timings</button>` : ""}</div>
  ${yearsList().map(y => `<div class="pt-year"><b class="pt-yl">${ROMAN[y]} year</b><div class="pt-row">${periodsOf(y).map(([r, a, b], i) => `<div class="pt-chip" style="--i:${i}"><b>Period ${r}</b><span>${a} – ${b}</span></div>`).join("")}</div></div>`).join("")}</section>`;
ACT["pt-edit"] = () => {
  S.ui.ptYear = 1;
  openModal({ title: "Edit period timings", wide: true, body: `<form id="pt-form" data-form="periods" novalidate class="stack">
    <div class="lg-seg pt-tabs" style="grid-template-columns:repeat(${yearsList().length},1fr);--n:${yearsList().length}" data-y="1">${yearsList().map(y => `<button type="button" aria-pressed="${y === 1}" data-act="pt-year" data-v="${y}">${ROMAN[y]} year</button>`).join("")}</div>
    ${yearsList().map(y => `<div class="pt-grid" data-ptg="${y}" ${y === 1 ? "" : "hidden"}><span></span><b>Starts</b><b>Ends</b>${Array.from({ length: 6 }, (_, i) => { const [a, b] = timesFor(y)[i] || ["13:30", "14:20"], off = i >= timesFor(y).length; return `<div class="pt-r" data-pr="${i}" ${off ? "hidden" : ""}><b>Period ${ROMAN[i + 1]}</b><input class="input" type="time" name="y${y}s${i}" value="${a}" ${off ? "" : "required"}><input class="input" type="time" name="y${y}e${i}" value="${b}" ${off ? "" : "required"}></div>`; }).join("")}<div class="pt-n" style="grid-column:1/-1"><span class="muted">Periods per day:</span> ${[5, 6].map(n => `<button type="button" class="chip ${timesFor(y).length === n ? "on" : ""}" data-act="pt-n" data-y="${y}" data-v="${n}">${n} periods</button>`).join("")}<input type="hidden" name="y${y}n" value="${timesFor(y).length}"></div></div>`).join("")}
    <button type="button" class="btn btn-ghost btn-sm" data-act="pt-copy">Copy this year's timings to all years</button>
    <span class="hint">Set a different timetable for each year. Leave a gap between periods for the break and lunch. Times are in 24-hour format here and shown as 9:00, 1:30 etc. in the app.</span></form>`,
    foot: `<button class="btn btn-ghost" data-act="pt-reset" style="margin-right:auto">Use default timings</button><button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="pt-form" data-busy="Saving…">Save timings</button>` });
};
ACT["pt-year"] = t => { const y = t.dataset.v; S.ui.ptYear = Number(y); document.querySelectorAll("[data-ptg]").forEach(g => { g.hidden = g.dataset.ptg !== y; }); document.querySelectorAll(".pt-tabs [data-act=pt-year]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === y))); const tb = document.querySelector(".pt-tabs"); if (tb) tb.dataset.y = y; };
ACT["pt-n"] = t => { const y = t.dataset.y, n = Number(t.dataset.v), f = document.getElementById("pt-form"); f[`y${y}n`].value = n; const g = document.querySelector(`[data-ptg="${y}"]`); g.querySelectorAll(".pt-r").forEach(r => { const off = Number(r.dataset.pr) >= n; r.hidden = off; r.querySelectorAll("input").forEach(i => { i.required = !off; }); }); g.querySelectorAll("[data-act=pt-n]").forEach(b => b.classList.toggle("on", b === t)); };
ACT["pt-copy"] = () => { const f = document.getElementById("pt-form"), y = S.ui.ptYear || 1; yearsList().forEach(o => { if (o !== y) for (let i = 0; i < 6; i++) { f[`y${o}s${i}`].value = f[`y${y}s${i}`].value; f[`y${o}e${i}`].value = f[`y${y}e${i}`].value; } if (o !== y) { const b = document.querySelector(`[data-act=pt-n][data-y="${o}"][data-v="${f[`y${y}n`].value}"]`); b && ACT["pt-n"](b); } }); toast("Copied to all years. Press Save to keep.", "info"); };
ACT["pt-reset"] = () => { const f = document.getElementById("pt-form"); yearsList().forEach(y => { DEFAULT_TIMES.forEach(([a, b], i) => { f[`y${y}s${i}`].value = a; f[`y${y}e${i}`].value = b; }); ACT["pt-n"](document.querySelector(`[data-act=pt-n][data-y="${y}"][data-v="5"]`)); }); };
FORM.periods = async (v, btn) => {
  const obj = {};
  yearsList().forEach(y => { const nn = Number(v[`y${y}n`]) === 5 ? 5 : 6; const t = Array.from({ length: nn }, (_, i) => [v[`y${y}s${i}`], v[`y${y}e${i}`]]); const W = `${ROMAN[y]} year`;
    t.forEach(([a, b], i) => { if (!a || !b) throw new Error(`${W}: enter both times for Period ${ROMAN[i + 1]}.`); if (toMin(b) <= toMin(a)) throw new Error(`${W}: Period ${ROMAN[i + 1]} must end after it starts.`); if (i && toMin(a) < toMin(t[i - 1][1])) throw new Error(`${W}: Period ${ROMAN[i + 1]} starts before Period ${ROMAN[i]} ends.`); });
    obj[String(y)] = t; });
  const done = await busyBtn(btn);
  try { S.settings = await q(sb.from("settings").update({ period_times: obj }).eq("id", S.settings.id).select().single()); } finally { done(); }
  applyPeriods(); closeModal(); toast("Period timings saved for every year"); rerender();
};

/* ---------- HOD: subjects and teaching allocation for their department ---------- */
const myDeptCourse = id => byId(L.courses, id)?.department_id === S.me.department_id;
{ const cs = CRUD.subjects, r0 = cs.rows, f0 = cs.fields, k0 = cs.check;
  cs.rows = () => S.me.role === "hod" ? r0().filter(s => myDeptCourse(s.course_id)) : r0();
  cs.fields = r => { let h = f0(r); if (S.me.role === "hod") L.courses.filter(c => c.department_id !== S.me.department_id).forEach(c => { h = h.replace(new RegExp(`<option value="${c.id}"[^>]*>[^<]*</option>`), ""); }); return h; };
  cs.check = v => { if (k0) k0(v); if (S.me.role === "hod" && !myDeptCourse(v.course_id)) throw new Error("You can add subjects only for your department's courses."); }; }
{ const ca = CRUD.allocations, r0 = ca.rows, k0 = ca.check;
  ca.rows = () => S.me.role === "hod" ? r0().filter(a => deptOfSection(a.section_id) === S.me.department_id) : r0();
  ca.check = v => { if (k0) k0(v); { const ex = L.allocations.find(x => x.section_id === v.section_id && x.subject_id === v.subject_id && x.id !== v._id); if (ex) throw new Error(`${sectionLabel(byId(L.sections, v.section_id))} already has this subject with ${staffName(ex.faculty_id)}. Click Edit on that row to change the teacher or add a second staff member, or pick a different class.`); } if (S.me.role === "hod" && deptOfSection(v.section_id) !== S.me.department_id) throw new Error("You can allocate subjects only for your department's classes."); }; }
const hodNote = what => `<div class="alert info">${icon("info")}<div><p>${what} for <b>${esc(deptName(S.me.department_id))}</b>. ${S.me.department_id ? "" : "You are not linked to a department yet — ask the administrator."}</p></div></div>`;
LOAD.hod.subjects = async () => {}; LOAD.hod.allocations = async () => {};
VIEWS.hod.subjects = () => S.me.department_id ? VIEWS.admin.subjects().replace(/<section class="card stack">/, m => hodNote("Subjects of your department's courses") + m) : hodNote("Subjects");
VIEWS.hod.allocations = () => S.me.department_id ? VIEWS.admin.allocations().replace(/<section class="card stack">/, m => hodNote("Teaching allocation for your department's classes") + m) : hodNote("Teaching allocation");

/* ---------- Timetable editing: admin (all), HOD (department), faculty (classes they advise / their own periods) ---------- */
const ttSections = () => S.me.role === "admin" ? L.sections : S.me.role === "hod" ? L.sections.filter(s => deptOfSection(s) === S.me.department_id)
  : L.sections.filter(s => ttGranted(s) || s.advisor_id === S.me.id || L.allocations.some(a => a.section_id === s.id && teachesAlloc(a, S.me.id)));
const ttAdvisorOrUp = sec => S.me.role === "admin" || ttGranted(sec) || (S.me.role === "hod" && deptOfSection(sec) === S.me.department_id) || byId(L.sections, sec)?.advisor_id === S.me.id;
const ttCanCell = (sec, r) => ttAdvisorOrUp(sec) || !r || teachesAlloc(byId(L.allocations, r.class_subject_id), S.me.id);
function ttEditor() {
  const secs = ttSections(), head = S.me.role === "admin" ? "Day Order I–VI × Periods I–VI. Click a cell to set the subject." : S.me.role === "hod" ? `Timetables of ${esc(deptName(S.me.department_id))}. Click a cell to change it.` : canManage("timetable_edit") ? "You can change timetables. Click a cell to change it." : "Classes you advise (all periods) and classes where you teach (your own periods). Click a cell to change it.";
  if (!secs.length) return `${pageHead("Edit timetable", "")}${periodCard()}<section class="card">${empty(S.me.role === "faculty" ? "You are not a class advisor and have no subjects allocated yet." : "Create classes and teaching allocations first.", "grid")}</section>`;
  const dv = S.me.role === "admin" ? (S.ui.dept_tt || "") : "", list = secs.filter(s => !dv || deptOfSection(s) === dv);
  const sec = list.some(s => s.id === S.ui.tSec) ? S.ui.tSec : (list[0] || secs[0]).id, rows = (S.data.allTT || []).filter(r => r.section_id === sec), allocs = L.allocations.filter(a => a.section_id === sec);
  const mineOnly = !ttAdvisorOrUp(sec);
  return `${pageHead(S.me.role === "admin" ? "Timetables" : "Edit timetable", head)}${periodCard()}
  <section class="card stack"><div class="row filter-row">${S.me.role === "admin" ? deptSelect("dept_tt") : ""}<div class="field" style="max-width:360px;flex:1 1 240px"><select class="input" id="t-sec" data-ui="tSec" aria-label="Class">${list.map(s => `<option value="${s.id}" ${s.id === sec ? "selected" : ""}>${esc(sectionLabel(s))}${s.advisor_id === S.me.id ? " · you advise" : ""}</option>`).join("")}</select></div></div>
  ${mineOnly ? `<div class="alert info">${icon("info")}<div><p>You can fill free periods and change your own periods in this class. The class advisor or HOD manages the rest.</p></div></div>` : ""}
  ${!allocs.length ? `<div class="alert warn">${icon("alert")}<div><p>No subjects are allocated to this class yet. Add them under Teaching Allocation.</p></div></div>` : ""}
  ${ttGrid(rows, (n, p) => { const r = rows.find(x => x.day_order === n && x.period === p + 1), cs = r && byId(L.allocations, r.class_subject_id), can = allocs.length && ttCanCell(sec, r);
    return `<button class="tt-cell ${cs ? "" : "free"} ${can ? "" : "locked"}" style="width:100%;text-align:left;cursor:${can ? "pointer" : "default"}" data-act="tt-cell" data-sec="${sec}" data-d="${n}" data-p="${p + 1}" ${can ? "" : "disabled"}>${cs ? `<b>${esc(subjectOf(cs)?.name || "")}</b><span>${esc(staffName(cs.faculty_id))}</span>${r.room ? `<span>${esc(r.room)}</span>` : ""}` : can ? "+ Add" : "Free"}</button>`; }, byId(L.sections, sec?.id || sec)?.year)}</section>`;
}
VIEWS.admin.timetables = ttEditor;
LOAD.hod.timetables = () => need(["allTT"]); VIEWS.hod.timetables = ttEditor;
LOAD.faculty.timetables = () => need(["allTT"]); VIEWS.faculty.timetables = ttEditor;
{ const o = ACT["tt-cell"]; ACT["tt-cell"] = t => { o(t); if (S.me.role !== "faculty" || ttAdvisorOrUp(t.dataset.sec)) return;
    const sel = document.querySelector('#tt-form select[name="cs"]'); if (!sel) return; [...sel.options].forEach(op => { if (op.value && !teachesAlloc(byId(L.allocations, op.value), S.me.id)) op.remove(); }); }; }

NAV.hod[0][1].push(["subjects", "Subjects", "book"], ["allocations", "Teaching Allocation", "pencil"], ["timetables", "Edit Timetable", "grid"]);
NAV.faculty[0][1].push(["timetables", "Edit Timetable", "grid"]);
{ const v0 = VIEWS.faculty.timetable, v1 = VIEWS.hod.timetable;
  const add = h => h.replace(/(<section class="card)/, m => periodCard() + m);
  if (v0) VIEWS.faculty.timetable = () => add(v0()); if (v1) VIEWS.hod.timetable = () => add(v1());
  const v2 = VIEWS.student.timetable; if (v2) VIEWS.student.timetable = () => add(v2()); }

/* ---------- Square app links: Webmail, UMIS, College Website, cPanel (admin) ---------- */
Object.assign(LINKS, {
  umis: { url: "https://umis.tn.gov.in/", title: "UMIS", sub: "TN Govt. student portal", cls: "ql-umis",
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9 4 18l20 9 20-9z" fill="#fff"/><path d="M12 22v8c0 3 5.4 6 12 6s12-3 12-6v-8l-12 5.4z" fill="#fff" opacity=".9"/><path d="M40 19v10" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round"/><circle cx="40" cy="31" r="2.6" fill="#FDE68A"/></svg>` },
  web: { url: "https://tcas.net.in/", title: "College Website", sub: "tcas.net.in", cls: "ql-web", img: true },
  insta: { url: "https://www.instagram.com/tagorearts", title: "Instagram", sub: "@tagorearts", cls: "ql-insta",
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="9" width="30" height="30" rx="9" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="24" cy="24" r="7.2" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="32.6" cy="15.6" r="2.4" fill="#fff"/></svg>` },
  fb: { url: "https://www.facebook.com/profile.php?id=100079353429784", title: "Facebook", sub: "Tagore College on Facebook", cls: "ql-fb",
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M27 42V26h5.5l1-6.5H27v-4c0-1.9.9-3.5 3.7-3.5H34V6.4S31.2 6 28.7 6c-5.2 0-8.5 3.1-8.5 8.8v4.7H14.5V26h5.7v16z" fill="#fff"/></svg>` },
});
LINKS.webmail.title = "Webmail"; LINKS.cpanel.title = "cPanel";
quickLinks = function () {
  const keys = ["webmail", "umis", "web", "insta", "fb", ...(S.me.role === "admin" ? ["cpanel"] : [])];
  return `<section class="ql-apps" aria-label="Quick links">${keys.map((k, i) => { const l = LINKS[k];
    return `<a class="qa ${l.cls}" href="${l.url}" target="_blank" rel="noopener noreferrer" style="--i:${i}" title="${esc(l.sub)}">
      <span class="qa-ic">${l.img ? `<img src="${LOGO}" alt="">` : l.svg}</span><b>${esc(l.title)}</b>${k === "cpanel" ? `<span class="qa-tag">Admin</span>` : ""}</a>`; }).join("")}</section>`;
};

/* ================= One sign-in per account: a new sign-in signs the older device out ================= */
const SESS = { fresh: false, ch: null, timer: null, kicking: false };
const jwtSid = () => { try { return JSON.parse(atob((S.session?.access_token || "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).session_id || null; } catch { return null; } };
{ const o = FORM.signin; FORM.signin = async (v, btn) => { SESS.fresh = true; try { await o(v, btn); } finally { setTimeout(() => { SESS.fresh = false; }, 15000); } }; }
function sessUnwatch() { if (SESS.timer) clearInterval(SESS.timer); SESS.timer = null; SESS.uid = null; if (SESS.ch) { try { sb.removeChannel(SESS.ch); } catch {} } SESS.ch = null; }
async function sessKicked() {
  if (SESS.kicking || !S.me) return; SESS.kicking = true; sessUnwatch();
  try { await signOutNow(); } finally { SESS.kicking = false; }
  S.ui = { loginError: "You were signed out because your account was just signed in on another device. Only one sign-in is allowed at a time." }; render();
}
async function sessCheck() {
  /* SESS.uid is the account that signed in. S.me is someone else during "View as". */
  if (!S.me || !SESS.uid || SESS.kicking) return; const sid = jwtSid(); if (!sid) return;
  try { const row = await q(sb.from("active_sessions").select("session_id").eq("person_id", SESS.uid).maybeSingle()); if (row && row.session_id !== sid) sessKicked(); } catch (e) { console.warn("session check", e); }
}
function sessWatch() {
  sessUnwatch(); const me = SESS.uid = S.me.id;
  if (sb.channel) { try { SESS.ch = sb.channel("sess-" + me).on("postgres_changes", { event: "*", schema: "public", table: "active_sessions", filter: `person_id=eq.${me}` }, p => { const n = p.new?.session_id; if (n && n !== jwtSid()) sessKicked(); }).subscribe(); } catch (e) { console.warn(e); } }
  SESS.timer = setInterval(sessCheck, 30000);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) sessCheck(); });
/* Someone else is already signed in on this account: ask before taking over */
function askTakeover(c) {
  return new Promise(res => {
    let done = false; const fin = v => { if (done) return; done = true; clearInterval(w); closeModal(); res(v); };
    SESS.ask = fin;
    openModal({ title: "Already signed in on another device", body: `<div class="stack"><div class="alert warn">${icon("alert")}<div><p>This account is already signed in${c.device ? " on <b>" + esc(c.device) + "</b>" : " on another device"}${c.at ? " (since " + esc(new Date(c.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })) + ")" : ""}.</p></div></div><p>Only one sign-in is allowed at a time. Do you want to sign out the other device and continue here?</p></div>`,
      foot: `<button class="btn btn-ghost" data-act="take-no">No, cancel</button><button class="btn btn-primary" data-act="take-yes">Yes, sign in here</button>` });
    const w = setInterval(() => { if (!document.querySelector("[data-act=take-yes]")) fin(false); }, 400);
  });
}
ACT["take-yes"] = () => SESS.ask?.(true);
ACT["take-no"] = () => SESS.ask?.(false);
async function sessionGate() {
  const sid = jwtSid(); if (!sid) return;
  if (SESS.fresh) { SESS.fresh = false;
    let c = null; try { const r = await q(sb.rpc("session_conflict")); c = Array.isArray(r) ? r[0] : r; } catch (e) { console.warn("conflict", e); }
    if (c && !(await askTakeover(c))) { sessUnwatch(); await signOutNow(); S.ui = { loginInfo: "Sign-in cancelled. Your account is still signed in on the other device." }; render(); return; }
    try { await q(sb.rpc("claim_session", { p_device: deviceName() })); } catch (e) { console.warn("claim", e); } try { await sb.auth.signOut({ scope: "others" }); } catch {} }
  else { let row = null; try { row = await q(sb.from("active_sessions").select("session_id").eq("person_id", S.me.id).maybeSingle()); } catch {}
    if (!row) { try { await q(sb.rpc("claim_session", { p_device: deviceName() })); } catch {} }
    else if (row.session_id !== sid) { await sessKicked(); return; } }
  if (S.me) sessWatch();
}
{ const _lm = loadMe; loadMe = async () => { await _lm(); if (S.me) await sessionGate(); }; }
{ const _so = signOutNow; signOutNow = async () => { sessUnwatch(); await _so(); }; }

/* ================= Staff attendance from the biometric software (Excel / CSV upload) ================= */
const SA_COLS = {
  emp: ["employeeid", "empid", "empcode", "employeecode", "employeeno", "userid", "enrollno", "enrollmentno", "staffid", "staffcode", "badgenumber", "personnelid", "code", "id"],
  name: ["name", "employeename", "empname", "staffname"],
  date: ["date", "attendancedate", "logdate", "punchdate", "day", "attdate"],
  tin: ["arrtime", "arrivaltime", "arr", "intime", "in", "firstin", "checkin", "timein", "punchin", "firstpunch", "in1", "intime1"],
  tout: ["deptime", "departuretime", "dep", "outtime", "out", "lastout", "checkout", "timeout", "punchout", "lastpunch", "out1", "outtime1"],
  punch: ["datetime", "punchtime", "logtime", "punch", "timestamp", "punchdatetime", "logdatetime", "time"],
  status: ["status", "attendancestatus", "result", "attstatus"],
};
const SA_LABEL = { present: "Present", half: "Half day", absent: "Absent", od: "On duty", cl: "Casual leave", pl: "Paid leave", leave: "Leave" },
  SA_TONE = { present: "ok", half: "warn", absent: "bad", od: "info", cl: "info", pl: "info", leave: "info" },
  SA_CODE = { present: "P", half: "H", absent: "A", od: "OD", cl: "CL", pl: "PL", leave: "L" },
  SA_W = { present: 1, half: .5, absent: 0, od: 1, cl: 1, pl: 1, leave: 1 }, SA_ORDER = ["present", "half", "absent", "od", "cl", "pl", "leave"];
const fmtT = t => { if (!t) return "–"; const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "AM" : "PM"}`; };
const hhmm = min => `${pad(Math.floor(min / 60) % 24)}:${pad(Math.round(min % 60))}`;
function saTime(v, isOut) { // -> "HH:MM" or ""
  if (v === "" || v == null) return "";
  let h, mi;
  if (typeof v === "number") { if (v === 0) return ""; if (v >= 1) { h = Math.floor(v); mi = Math.round((v - h) * 100); } else { const m = Math.round(v * 1440); if (m >= 1440) return ""; h = Math.floor(m / 60); mi = m % 60; } }
  else { const s = String(v).trim(); const m = s.match(/(\d{1,2})[:.](\d{1,2})(?::\d{2})?\s*([ap]m)?/i); if (!m) return ""; h = +m[1]; mi = m[2].length === 1 ? +m[2] * 10 : +m[2]; const ap = (m[3] || "").toLowerCase(); if (ap === "pm" && h < 12) h += 12; if (ap === "am" && h === 12) h = 0; else if (!ap && isOut && h >= 1 && h <= 6) h += 12; if (h === 0 && mi === 0 && !ap) return ""; }
  if (isOut && typeof v === "number" && v >= 1 && h >= 1 && h <= 6) h += 12;
  if (h > 23 || mi > 59) return ""; return `${pad(h)}:${pad(mi)}`;
}
function saDate(v) { // -> "YYYY-MM-DD" | "" | "INVALID"
  if (v === "" || v == null) return ""; if (typeof v === "number") return v >= 1 ? new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000).toISOString().slice(0, 10) : "";
  const s = String(v).trim().split(/[ T]/)[0]; const m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/); if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  const r = normDate(s); return r || "INVALID";
}
function saStatus(v) {
  const s = String(v || "").trim().toLowerCase().replace(/[^a-z0-9/]/g, ""); if (!s) return "";
  if (["wo", "h", "holiday", "weekoff", "weeklyoff", "off", "ph"].includes(s)) return "skip";
  if (["p", "present", "pr", "wop"].includes(s)) return "present"; if (["a", "absent", "ab"].includes(s)) return "absent";
  if (["od", "onduty"].includes(s)) return "od"; if (s === "cl" || s === "casualleave") return "cl"; if (["pl", "paidleave"].includes(s)) return "pl"; if (["l", "leave", "ml", "el", "lv"].includes(s)) return "leave"; if (/^(hd|half|1\/2|ph|halfday|hdp)/.test(s)) return "half"; return "";
}
async function saReadFile(file) {
  let aoa;
  if (window.XLSX) { const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false }); aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: "" }); }
  else if (/\.csv$/i.test(file.name)) aoa = parseCSV(await file.text()); else throw new Error("The Excel reader did not load. Reload the page, or save the file as .csv.");
  const hits = r => r.filter(c => Object.values(SA_COLS).some(a => a.includes(normKey(c)))).length;
  let hi = -1, best = 0; aoa.slice(0, 40).forEach((r, i) => { const n = hits(r); if (n > best) { best = n; hi = i; } });
  if (hi < 0 || best < 2) throw new Error("Could not find the column names. The sheet needs at least Employee Code, Date and In/Out times (or Punch Time).");
  const head = aoa[hi].map(normKey), idx = {}; Object.entries(SA_COLS).forEach(([f, al]) => { const i = head.findIndex(h => al.includes(h)); if (i >= 0) idx[f] = i; });
  if (idx.emp == null) throw new Error("No Employee Code column found. Add a column named Employee Code (it must match the Employee ID in the app, e.g. 004 or TCAS-001).");
  let repDate = ""; for (const r of aoa.slice(0, 8)) for (const c of r) { const m = String(c).match(/(\d{1,2})-([A-Za-z]{3})-(\d{4})/); if (m && !repDate) { const mo = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(m[2].toLowerCase()) / 3 + 1; if (mo % 1 === 0) repDate = `${m[3]}-${pad(mo)}-${pad(+m[1])}`; } }
  const rows = []; for (let r = hi + 1; r < aoa.length; r++) { const l = aoa[r]; if (!l || l.every(c => String(c).trim() === "")) continue; if (l.some(c => ["deptid", "srno", "empcode"].includes(normKey(c)))) continue; const o = { _n: r + 1 }; Object.entries(idx).forEach(([f, i]) => (o[f] = l[i])); rows.push(o); }
  if (idx.date == null && repDate) rows.forEach(o => { o.date = repDate; });
  return { rows, idx, repDate };
}
function saBuild({ rows, idx }) {
  const exact = {}, num = {}, dup = new Set();
  L.fprofiles.forEach(p => { if (!p.employee_id) return; const k = nkey(p.employee_id); exact[k] = p.person_id; const d = (String(p.employee_id).match(/(\d+)\s*$/) || [])[1]; if (d) { const n = String(+d); if (num[n] && num[n] !== p.person_id) dup.add(n); num[n] = p.person_id; } });
  const find = c => { const k = nkey(c); if (!k) return null; if (exact[k]) return exact[k]; const d = String(c).match(/^\D*(\d+)$/); if (d) { const n = String(+d[1]); if (!dup.has(n) && num[n]) return num[n]; } return null; };
  const map = new Map(), bad = [], fresh = new Map(); let skipped = 0;
  rows.forEach(r => {
    const code = String(r.emp ?? "").trim(); if (!code) return; let pid = find(code);
    if (!pid) { /* a new person in the biometric sheet: the admin's upload adds them to the app */
      const nm = String(r.name ?? "").trim().replace(/\s+/g, " ");
      if (S.me.role === "admin") { const ck = nkey(code), good = nm.length >= 2 && !/^\d+$/.test(nm); const old = fresh.get(ck); if (!old || (!old.real && good)) fresh.set(ck, { code, name: good ? nm : "Staff " + code, real: good }); pid = "new:" + ck; }
      else { bad.push({ n: r._n, code, why: "No staff with this Employee ID (only the admin can add new staff)" }); return; }
    }
    let date = saDate(r.date), tin = saTime(r.tin), tout = saTime(r.tout, true), single = "";
    if (r.punch !== "" && r.punch != null && !tin && !tout) { single = saTime(r.punch); const pd = typeof r.punch === "number" && r.punch >= 1 ? saDate(r.punch) : (typeof r.punch === "string" ? saDate(r.punch) : ""); if (!date || date === "INVALID") date = pd && pd !== "INVALID" ? pd : date; }
    if (!date || date === "INVALID") { bad.push({ n: r._n, code, why: "Date missing or not understood" }); return; }
    const st = saStatus(r.status); if (st === "skip") { skipped++; return; }
    const key = pid + "|" + date; let e = map.get(key); if (!e) { e = { person_id: pid, on_date: date, times: [], status: "" }; map.set(key, e); }
    [tin, tout, single].filter(Boolean).forEach(t => e.times.push(t)); if (st) e.status = st;
  });
  const out = [...map.values()].map(e => { e.times.sort(); const a = e.times[0] || null, b = e.times.length > 1 ? e.times[e.times.length - 1] : null; let st = e.status;
    if (!st) { if (!a) st = "absent"; else if (b && toMin(b) - toMin(a) < 270) st = "half"; else st = "present"; }
    return { person_id: e.person_id, on_date: e.on_date, in_time: st === "absent" ? null : a, out_time: st === "absent" ? null : b, status: st, source: "biometric" }; });
  return { rows: out.sort((x, y) => x.on_date.localeCompare(y.on_date)), bad, skipped, fresh: [...fresh.values()] };
}
document.addEventListener("change", async e => {
  if (e.target.dataset.change !== "satt-file") return; const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  if (f.size > 15 * 1048576) return toast("File is larger than 15 MB.", "bad");
  try { toast("Reading " + f.name + "…", "info"); const raw = await saReadFile(f); if (!raw.rows.length) throw new Error("The sheet has no data rows."); const b = saBuild(raw);
    S.ui.satt = { ...b, file: f.name, found: Object.keys(raw.idx) }; rerender(); toast(`${b.rows.length} attendance records ready to save`, "ok"); } catch (er) { toast(errMsg(er), "bad"); }
});
ACT["satt-clear"] = () => { S.ui.satt = null; rerender(); };
ACT["satt-save"] = async t => {
  const B = S.ui.satt; if (!B?.rows.length) return; const done = await busyBtn(t);
  try {
    if ((B.fresh || []).length) {
      const idOf = {};
      for (const f of B.fresh) {
        let fp = L.fprofiles.find(p => nkey(p.employee_id) === nkey(f.code));
        if (!fp) { const id = (await q(sb.from("people").insert({ full_name: f.name, role: "faculty", department_id: null, permissions: {} }).select("id").single())).id; await q(sb.from("faculty_profiles").insert({ person_id: id, employee_id: f.code, designation: "Faculty" })); idOf[nkey(f.code)] = id; }
        else idOf[nkey(f.code)] = fp.person_id;
      }
      B.rows.forEach(r => { if (String(r.person_id).startsWith("new:")) r.person_id = idOf[r.person_id.slice(4)]; });
      await reloadLookups();
    }
    const lo = B.rows[0].on_date, hi = B.rows[B.rows.length - 1].on_date; const man = await fetchAll(() => sb.from("staff_attendance").select("person_id,on_date").eq("source", "manual").gte("on_date", lo).lte("on_date", hi)); const lock = new Set(man.map(m => m.person_id + "|" + m.on_date)); const rows = B.rows.filter(r => !lock.has(r.person_id + "|" + r.on_date)); const kept = B.rows.length - rows.length;
    for (let i = 0; i < rows.length; i += 500) await q(sb.from("staff_attendance").upsert(rows.slice(i, i + 500), { onConflict: "person_id,on_date" }));
    const mo = B.rows[0].on_date.slice(0, 7); S.ui.saMonth = mo; S.ui.saDate = B.rows[B.rows.length - 1].on_date; S.ui.satt = null; S.ui.saTab = "daily"; toast(kept ? `Saved. ${kept} record${kept > 1 ? "s" : ""} edited by hand were kept as they are.` : "Staff attendance saved", "ok"); await refresh(); } catch (er) { toast(errMsg(er), "bad"); } finally { done(); } };
ACT["satt-template"] = () => saveXlsx("staff-attendance-template.xlsx", [["Employee Code", "Name", "Date", "In Time", "Out Time", "Status"], ["TCAS-001", "Example Staff", TODAY, "09:02", "16:45", "Present"], ["TCAS-002", "Example Staff 2", TODAY, "", "", "Absent"]], "Attendance");

/* ---------- data ---------- */
const monthOf = () => S.ui.saMonth || TODAY.slice(0, 7);
/* the staff attendance date and month pickers go up to 2040, so the calendar of a coming year can be opened too */
const saMaxMonth = () => "2040-12";
const monthRange = m => { const [y, mo] = m.split("-").map(Number); return [`${m}-01`, `${m}-${pad(new Date(y, mo, 0).getDate())}`]; };
FETCH.satt = () => { const [a, b] = monthRange(monthOf()); return fetchAll(() => sb.from("staff_attendance").select("person_id,on_date,in_time,out_time,status,source,leave_name").gte("on_date", a).lte("on_date", b).order("on_date")); };
const WH = (d, pid) => { const o = d && (L.dayHours || []).find(x => x.on_date === d), pp = pid && (L.personHours || []).find(x => x.person_id === pid), t = v => v ? String(v).slice(0, 5) : ""; return { start: t(pp?.work_start) || t(o?.work_start) || S.settings?.staff_work_start || "08:00", end: t(pp?.work_end) || t(o?.work_end) || S.settings?.staff_work_end || "16:00", late: t(pp?.late_after) || t(o?.late_after) || S.settings?.staff_late_after || "08:15", custom: !!o, own: !!pp }; };
const lateMin = (d, pid) => toMin(WH(d, pid).late);
const isLate = r => (r.status === "present" || r.status === "half") && r.in_time && toMin(r.in_time) >= lateMin(r.on_date, r.person_id);
const isEarly = r => (r.status === "present" || r.status === "half") && r.out_time && toMin(r.out_time) < toMin(WH(r.on_date, r.person_id).end);
const whLine = d => { const w = WH(d); return `${fmtT(w.start + ":00")} to ${fmtT(w.end + ":00")} · late from ${fmtT(w.late + ":00")}${w.custom ? " (set for this day)" : ""}`; };
const whFields = (d, pid) => { const w = WH(d, pid); return fld({ n: "start", l: "Work starts", type: "time", req: true, val: w.start }) + fld({ n: "late", l: "Late from", type: "time", req: true, val: w.late, hint: "Someone who punches in at this time or later is shown as Late." }) + fld({ n: "end", l: "Work ends", type: "time", req: true, val: w.end }); };
const reloadPersonHours = async () => { L.personHours = await q(sb.from("staff_person_hours").select("*")).catch(() => []); };
ACT["sa-person-hours"] = t => {
  const p = (L.staff || []).find(x => x.id === t.dataset.pid), d = S.ui.saDate || TODAY, w = WH(d, t.dataset.pid); if (!p) return;
  openModal({ title: `Own working hours · ${p.full_name}`, body: `<form id="ph-form" data-form="saphours" novalidate class="form-grid"><input type="hidden" name="pid" value="${p.id}">${whFields(d, p.id)}<p class="muted" style="grid-column:1/-1;margin:0">${w.own ? "This person has their own hours." : "This person uses the college hours."} Late and early-leave badges for ${esc(p.full_name)} use these times on every day.</p></form>`, foot: `${w.own ? `<button class="btn btn-ghost" data-act="sa-person-hours-reset" data-pid="${p.id}">Use college hours</button>` : ""}<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="ph-form" data-busy="Saving…">Save</button>` });
};
ACT["sa-person-hours-reset"] = async t => { try { await q(sb.from("staff_person_hours").delete().eq("person_id", t.dataset.pid)); await reloadPersonHours(); closeModal(); toast("This person now uses the college hours", "ok"); rerender(); } catch (e) { toast(errMsg(e), "bad"); } };
FORM.saphours = async (v, btn) => {
  if (!(v.start < v.late && v.late <= v.end)) throw new Error("Order the times: work starts, then late from, then work ends.");
  const done = await busyBtn(btn);
  try { await q(sb.from("staff_person_hours").upsert({ person_id: v.pid, work_start: v.start, late_after: v.late, work_end: v.end }, { onConflict: "person_id" })); await reloadPersonHours(); } finally { done(); }
  closeModal(); toast("Hours saved for this person", "ok"); rerender();
};
ACT["sel-hours"] = () => { const ids = selSet("staffhrs"); if (!ids.length) return; const d = S.ui.saDate || TODAY;
  openModal({ title: `Working hours for ${ids.length} staff`, body: `<form id="bh-form" data-form="sabulkhours" novalidate class="form-grid">${whFields(d)}<p class="muted" style="grid-column:1/-1;margin:0">For example 9:00 AM to 5:00 PM for staff on the later duty. These times replace the college hours for the people you ticked, on every day.</p></form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="bh-form" data-busy="Saving…">Save for ${ids.length} staff</button>` }); };
FORM.sabulkhours = async (v, btn) => {
  if (!(v.start < v.late && v.late <= v.end)) throw new Error("Order the times: work starts, then late from, then work ends.");
  const ids = [...selSet("staffhrs")], done = await busyBtn(btn);
  try { await q(sb.from("staff_person_hours").upsert(ids.map(person_id => ({ person_id, work_start: v.start, late_after: v.late, work_end: v.end })), { onConflict: "person_id" })); await reloadPersonHours(); } finally { done(); }
  selMap().staffhrs = []; closeModal(); toast(`Hours saved for ${ids.length} staff`, "ok"); rerender();
};
ACT["sel-hours-reset"] = () => confirmBox("Use college hours?", `${selSet("staffhrs").length} staff will go back to the college working hours.`, "Yes, reset", async () => {
  await q(sb.from("staff_person_hours").delete().in("person_id", selSet("staffhrs"))); await reloadPersonHours(); selMap().staffhrs = []; toast("Back to college hours", "ok"); rerender(); }, false);
const reloadDayHours = async () => { L.dayHours = await q(sb.from("staff_day_hours").select("*").order("on_date")).catch(() => []); };
ACT["sa-hours"] = () => { const d = S.ui.saDate || TODAY; openModal({ title: `Working hours · ${fmtDate(d)}`, body: `<form id="wh-form" data-form="sahours" novalidate class="form-grid">${whFields(d)}${fld({ n: "scope", l: "Apply to", type: "select", req: true, val: "day", opts: [["day", "Only " + fmtDate(d)], ["all", "Every day (the default hours)"]], hint: "Late and early-leave badges for that date use these times.", full: true })}<input type="hidden" name="date" value="${d}"></form>`, foot: `${WH(d).custom ? `<button class="btn btn-ghost" data-act="sa-hours-reset" data-d="${d}">Back to default hours</button>` : ""}<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="wh-form" data-busy="Saving…">Save</button>` }); };
ACT["sa-hours-reset"] = async t => { try { await q(sb.from("staff_day_hours").delete().eq("on_date", t.dataset.d)); await reloadDayHours(); closeModal(); toast("This day now uses the default hours", "ok"); rerender(); } catch (e) { toast(errMsg(e), "bad"); } };
FORM.sahours = async (v, btn) => {
  if (!(v.start < v.late && v.late <= v.end)) throw new Error("Order the times: work starts, then late from, then work ends.");
  if (v.scope === "day") { const done = await busyBtn(btn); try { await q(sb.from("staff_day_hours").upsert({ on_date: v.date, work_start: v.start, late_after: v.late, work_end: v.end }, { onConflict: "on_date" })); await reloadDayHours(); } finally { done(); } closeModal(); toast(`Hours saved for ${fmtDate(v.date)}`, "ok"); rerender(); return; }
  const done = await busyBtn(btn);
  try { S.settings = await q(sb.from("settings").update({ staff_work_start: v.start, staff_late_after: v.late, staff_work_end: v.end }).eq("id", S.settings.id).select().single()); } finally { done(); }
  closeModal(); toast("Working hours saved", "ok"); rerender();
};
const hoursOf = r => r.in_time && r.out_time ? ((toMin(r.out_time) - toMin(r.in_time)) / 60).toFixed(1) + " h" : "–";
const staffScope = () => L.staff.filter(s => ["faculty", "hod", "office"].includes(s.role) && (S.me.role !== "hod" || s.department_id === S.me.department_id) && (!S.ui.dept_satt || s.department_id === S.ui.dept_satt)).sort((a, b) => a.full_name.localeCompare(b.full_name));
const ecode = id => L.fprofiles.find(p => p.person_id === id)?.employee_id || "";
const weekStart = d => addDays(d, -((new Date(d + "T00:00:00Z").getUTCDay() + 6) % 7));
const saDays = (a, b) => { const o = []; for (let d = a; d <= b; d = addDays(d, 1)) o.push(d); return o; };
const dowOf = d => new Date(d + "T00:00:00Z").getUTCDay(), DOW1 = ["S", "M", "T", "W", "T", "F", "S"], DOW3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const idxRecs = rs => { const m = {}; rs.forEach(r => { m[r.person_id + "|" + r.on_date] = r; }); return m; };
const tally = rs => { const c = {}; SA_ORDER.forEach(k => { c[k] = rs.filter(r => r.status === k).length; }); c.late = rs.filter(isLate).length; c.tot = rs.length; c.pct = rs.length ? Math.round(rs.reduce((a, r) => a + SA_W[r.status], 0) / rs.length * 100) : null; return c; };
const saHol = (d, dept) => hdFor(d, dept, "staff") || (dowOf(d) === 0 ? "Sunday" : "");
const hdEff = (r, d, dept) => (saHol(d, dept) && (!r || (r.status === "absent" && r.source !== "manual"))) ? null : r; /* on a Sunday or holiday, no record or an auto-marked absence is just HL */
const saStat = r => SA_LABEL[r.status] + (r.leave_name ? " · " + r.leave_name : "");
const saLegend = () => `<div class="sa-legend">${SA_ORDER.map(k => `<span><i class="sa-c sa-${k}">${SA_CODE[k]}</i>${SA_LABEL[k]}</span>`).join("")}<span><i class="sa-c sa-hol">HL</i>Holiday / Sunday</span><span><i class="sa-c sa-none">·</i>No data</span><span><i class="sa-c sa-present late">P</i>Late</span></div>`;

/* ---------- admin: change a day's status ---------- */
ACT["sa-edit"] = t => saEdit(t.dataset.pid, t.dataset.date);
function saEdit(pid, date) {
  if (!saCanEdit()) return; if (date > TODAY) return toast("You cannot change a future date.", "info");
  const r = (S.data.satt || []).find(x => x.person_id === pid && x.on_date === date), st = r?.status || "present";
  openModal({ title: "Change attendance", body: `<form id="sae-form" data-form="saedit" novalidate class="stack"><input type="hidden" name="pid" value="${pid}"><input type="hidden" name="date" value="${date}">
    <p style="margin:0"><b>${esc(staffName(pid))}</b><br><span class="muted">${fmtDate(date)} · ${r ? `now ${esc(SA_LABEL[r.status])}, ${r.source === "manual" ? "changed by hand" : "from biometric"}` : "no record yet"}</span></p>
    <div class="field"><label for="sae-s">Status</label><select class="input" id="sae-s" name="status">${SA_ORDER.map(k => `<option value="${k}" ${k === st ? "selected" : ""}>${SA_LABEL[k]}</option>`).join("")}${r ? `<option value="none">Remove this record (no data)</option>` : ""}</select></div>
    <div class="field"><label for="sae-n">Leave name (optional)</label><input class="input" id="sae-n" name="lname" maxlength="80" placeholder="e.g. Fever, Marriage, Family function" value="${esc(r?.leave_name || "")}"></div>
    <div class="grid g2"><div class="field"><label for="sae-i">In time</label><input class="input" type="time" id="sae-i" name="tin" value="${r?.in_time?.slice(0, 5) || ""}"></div><div class="field"><label for="sae-o">Out time</label><input class="input" type="time" id="sae-o" name="tout" value="${r?.out_time?.slice(0, 5) || ""}"></div></div>
    <span class="hint">Times are kept for Present, Half day and On duty. A change made here is not overwritten when the biometric report is uploaded again.</span></form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="sae-form" data-busy="Saving…">Save</button>` });
}
FORM.saedit = async (v, btn) => {
  const done = await busyBtn(btn);
  try {
    if (v.status === "none") await q(sb.from("staff_attendance").delete().eq("person_id", v.pid).eq("on_date", v.date));
    else {
      if (!SA_ORDER.includes(v.status)) throw new Error("Choose a status.");
      if (v.tin && v.tout && toMin(v.tout) <= toMin(v.tin)) throw new Error("Out time must be after In time.");
      const timed = ["present", "half", "od"].includes(v.status);
      await q(sb.from("staff_attendance").upsert({ person_id: v.pid, on_date: v.date, status: v.status, leave_name: v.status === "present" ? null : (v.lname || "").trim() || null, in_time: timed && v.tin ? v.tin : null, out_time: timed && v.tout ? v.tout : null, source: "manual" }, { onConflict: "person_id,on_date" }));
    }
    closeModal(); toast("Attendance updated", "ok"); await refresh();
  } finally { done(); }
};

/* ---------- views ---------- */
function saUpload() {
  const B = S.ui.satt, N = 40;
  return `<section class="card stack"><b>Working hours for this upload</b><span class="muted" style="font-size:.82rem">Check these before you choose the file. Staff who punch in at the “Late from” time or later are shown as Late.</span>
  <form id="wh-inline" data-form="sahours" novalidate class="form-grid">${whFields()}<div class="field" style="align-self:end"><button class="btn btn-primary" type="submit" data-busy="Saving…">Save hours</button></div></form></section>
  <section class="card stack"><div class="row between"><div><h2 style="margin:0">${icon("upload")} Upload biometric report</h2><span class="muted" style="font-size:.82rem">Export the attendance report from your biometric software as Excel or CSV and upload it here. Works with daily summaries (in/out times) or raw punch logs.</span></div><button class="btn btn-ghost btn-sm" data-act="satt-template">${icon("download", "sm")} Sample sheet</button></div>
  <label class="dropzone" for="sa-file">${icon("upload", "lg")}<b>Choose Excel or CSV file</b><span class="muted">.xlsx, .xls or .csv</span><input type="file" id="sa-file" accept=".xlsx,.xls,.csv" hidden data-change="satt-file"></label>
  <div class="alert info">${icon("info")}<div><p>Staff are matched by <b>Employee Code</b> = the Employee ID in this app. Columns understood: Employee Code, Date, In Time, Out Time, Punch Time, Status. Uploading the same day again simply updates it, except days you changed by hand.</p></div></div></section>
  ${B ? `<section class="card stack"><div class="row between"><div><h2 style="margin:0">${esc(B.file)}</h2><span class="muted">Hours ${esc(whLine())} · ${B.rows.filter(isLate).length} late · ${B.rows.filter(isEarly).length} left early · ${B.rows.length} records · ${new Set(B.rows.map(r => r.person_id)).size} staff · ${B.rows.length ? fmtShort(B.rows[0].on_date) + " – " + fmtShort(B.rows[B.rows.length - 1].on_date) : ""}${B.skipped ? ` · ${B.skipped} holiday/week-off rows skipped` : ""}</span></div>
    <div class="row"><button class="btn btn-ghost" data-act="satt-clear">Cancel</button><button class="btn btn-primary" data-act="satt-save" data-busy="Saving…" ${B.rows.length ? "" : "disabled"}>Save ${B.rows.length} records</button></div></div>
    ${(B.fresh || []).length ? `<div class="alert info">${icon("info")}<div><p><b>${B.fresh.length} new staff will be added to the app:</b> ${B.fresh.slice(0, 8).map(f => `${esc(f.name)} (${esc(f.code)})`).join(", ")}${B.fresh.length > 8 ? "…" : ""}. If a name shows as "Staff 123", open Staff and correct the name and department.</p></div></div>` : ""}
    ${B.bad.length ? `<div class="alert warn">${icon("alert")}<div><p><b>${B.bad.length} row${B.bad.length > 1 ? "s" : ""} will be skipped:</b> ${[...new Set(B.bad.map(b => `${esc(b.code)} (${esc(b.why)})`))].slice(0, 8).join(", ")}${new Set(B.bad.map(b => b.code + b.why)).size > 8 ? "…" : ""}</p></div></div>` : ""}
    ${table(["Staff", "Date", "In", "Out", "Hours", "Status"], B.rows.slice(0, N).map(r => `<tr><td>${esc(String(r.person_id).startsWith("new:") ? ((B.fresh || []).find(f => "new:" + nkey(f.code) === r.person_id)?.name || "New staff") : staffName(r.person_id))}</td><td>${fmtShort(r.on_date)}</td><td>${fmtT(r.in_time)}${isLate(r) ? ` ${badge("Late", "warn")}` : ""}</td><td>${fmtT(r.out_time)}${isEarly(r) ? ` ${badge("Early", "info")}` : ""}</td><td>${hoursOf(r)}</td><td>${badge(SA_LABEL[r.status], SA_TONE[r.status])}</td></tr>`), "Nothing to import.")}
    ${B.rows.length > N ? `<p class="muted">Showing the first ${N} of ${B.rows.length} records.</p>` : ""}</section>` : ""}`;
}
function saDaily() {
  const d = S.ui.saDate || TODAY, adm = saCanEdit(), notify = S.me.role === "admin", recs = idxRecs((S.data.satt || []).filter(r => r.on_date === d)), list = staffScope(), hol = saHol(d), R = s => hdEff(recs[s.id + "|" + d], d, s.department_id);
  const cnt = k => list.filter(s => R(s)?.status === k).length, none = list.filter(s => !R(s)).length, late = list.filter(s => R(s) && isLate(R(s))).length, away = list.filter(s => ["od", "cl", "pl", "leave"].includes(R(s)?.status)).length;
  const F = S.ui.saF || "", FL = { present: "Present", late: "Late", half: "Half day", absent: "Absent", leave: "On duty / leave", none: "No data" }, PRED = { present: s => R(s)?.status === "present", late: s => R(s) && isLate(R(s)), half: s => R(s)?.status === "half", absent: s => R(s)?.status === "absent", leave: s => ["od", "cl", "pl", "leave"].includes(R(s)?.status), none: s => !R(s) }, shown = (PRED[F] ? list.filter(PRED[F]) : list).filter(s => !(S.ui.saQ || "").trim() || `${s.full_name} ${ecode(s.id)} ${deptName(s.department_id)}`.toLowerCase().includes(S.ui.saQ.trim().toLowerCase()));
  const chips = [["", "All staff", list.length, "all", "users"], ["present", "Present", cnt("present"), "ok", "check"], ["late", "Late", late, "warn", "alert"], ["half", "Half day", cnt("half"), "warn", "clock"], ["absent", "Absent", cnt("absent"), "bad", "x"], ["leave", "OD / leave", away, "info", "calendar"], ["none", "No data", none, "plain", "info"]];
  const chip = ([k, l, n, tn, ic]) => `<button type="button" class="sa-chip ${tn}" aria-pressed="${F === k}" data-act="ui" data-k="saF" data-v="${F === k ? "" : k}" aria-label="${k ? "Show only " + l : "Show all staff"}"><span class="ic3d xs ${tn}">${icon(ic)}</span><span class="sa-n"><b>${n}</b><small>${l}</small></span></button>`;
  const recd = list.length - none, rate = recd ? Math.round(cnt("present") / recd * 100) : null, seg = [["ok", Math.max(0, cnt("present") - late), "Present"], ["late", late, "Late"], ["half", cnt("half"), "Half day"], ["bad", cnt("absent"), "Absent"], ["info", away, "On duty / leave"], ["plain", none, "No data"]];
  return `<div class="row between" style="flex-wrap:wrap;gap:8px"><span class="muted">${fmtDate(d)} · Working hours ${esc(whLine(d))}${adm && S.me.role === "admin" ? ` <button class="btn btn-ghost btn-sm" data-act="sa-hours">Change</button>` : ""}</span><div class="row" style="gap:8px"><button class="btn btn-ghost btn-sm" data-act="sa-report" data-kind="daily" data-d="${d}" data-busy="Preparing…">${icon("download", "sm")} Daily report</button>${notify ? `<button class="btn btn-primary btn-sm" data-act="sa-notify">${icon("send", "sm")} Send messages</button>` : ""}</div></div>
  ${hol ? `<div class="alert info">${icon("info")}<div><p><b>Holiday:</b> ${esc(hol)}. Staff with no record or marked absent are not counted absent.</p></div></div>` : ""}
  <div class="sa-sum"><div class="sa-rate"><b>${rate == null ? "–" : rate + "%"}</b><small>present of staff with a record</small></div><div class="sa-dist" role="img" aria-label="Attendance split">${list.length ? seg.filter(x => x[1]).map(([t, n, l]) => `<i class="${t}" style="flex:${n}" title="${l}: ${n}"></i>`).join("") : ""}</div></div>
  <div class="sa-bar" role="group" aria-label="Filter staff by status">${chips.map(chip).join("")}</div>
  <div class="sa-tools"><div class="sa-search">${icon("search", "sm")}<input class="input" id="sa-search" type="search" placeholder="Search name, code or department" value="${esc(S.ui.saQ || "")}" aria-label="Search staff"></div><span class="sa-count"><b>${shown.length}</b> of ${list.length} staff${F ? ` · <b>${esc(FL[F])}</b>` : ""}${F || (S.ui.saQ || "").trim() ? ` <button class="btn btn-ghost btn-sm" data-act="sa-clear">Clear filter</button>` : ""}</span></div>
  ${adm ? selToolbar("staffhrs", shown.map(s => s.id), list.length) : ""}
  ${table(["Code", "Staff", "Department", "In", "Out", "Hours", "Status", ...(adm ? [""] : [])], shown.map(s => { const r = R(s); return `<tr><td>${adm ? selBox("staffhrs", s.id) + " " : ""}${esc(ecode(s.id))}</td><td><b>${esc(s.full_name)}</b>${WH(d, s.id).own ? ` ${badge("Own hours " + fmtT(WH(d, s.id).start + ":00") + "–" + fmtT(WH(d, s.id).end + ":00"), "info")}` : ""}</td><td>${esc(deptName(s.department_id))}</td><td>${r ? fmtT(r.in_time) + (isLate(r) ? ` ${badge("Late", "warn")}` : "") : "–"}</td><td>${r ? fmtT(r.out_time) + (isEarly(r) ? ` ${badge("Early", "info")}` : "") : "–"}</td><td>${r ? hoursOf(r) : "–"}</td><td>${r ? badge(saStat(r), SA_TONE[r.status]) : saHol(d, s.department_id) ? badge("HL · " + saHol(d, s.department_id), "info") : `<span class="muted">No data</span>`}</td>${adm ? `<td class="r"><div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn-ghost btn-sm" data-act="sa-person-hours" data-pid="${s.id}" aria-label="Working hours of ${esc(s.full_name)}" title="Set this person's own working hours">${icon("clock", "sm")}</button><button class="btn btn-ghost btn-sm" data-act="sa-edit" data-pid="${s.id}" data-date="${d}" aria-label="Change attendance of ${esc(s.full_name)}">${icon("pencil", "sm")} Change</button></div></td>` : ""}</tr>`; }), F ? `No staff in “${FL[F]}” on this day.` : "No staff found.")}`;
}
function saRegister() {
  const [a, b] = monthRange(monthOf()), days = saDays(a, b), list = staffScope(), m = idxRecs(S.data.satt || []), adm = saCanEdit();
  const head = `<tr><th class="sa-first">Staff</th>${days.map(d => `<th class="sa-d${dowOf(d) === 0 ? " sun" : ""}"><b>${+d.slice(8)}</b><small>${DOW1[dowOf(d)]}</small></th>`).join("")}${["P", "H", "A", "OD", "CL", "PL", "L", "Late", "%"].map(h => `<th class="sa-t">${h}</th>`).join("")}</tr>`;
  const rows = list.map(s => { const rs = days.map(d => hdEff(m[s.id + "|" + d], d, s.department_id)).filter(Boolean), c = tally(rs);
    return `<tr><td class="sa-first"><b>${esc(s.full_name)}</b><small>${esc(ecode(s.id))} · ${esc(deptName(s.department_id))}</small></td>${days.map(d => { const r = hdEff(m[s.id + "|" + d], d, s.department_id), hol = !r && saHol(d, s.department_id), sun = dowOf(d) === 0 ? " sun" : "", edit = adm && d <= TODAY;
      const cls = `sa-c ${r ? "sa-" + r.status : hol ? "sa-hol" : "sa-none"}${r && isLate(r) ? " late" : ""}${sun}${edit ? " edit" : ""}`, ttl = `${s.full_name} · ${fmtShort(d)} · ${r ? saStat(r) + (r.in_time ? ", in " + fmtT(r.in_time) : "") : hol ? "Holiday: " + hol : "No data"}`;
      return `<td class="${cls}" title="${esc(ttl)}"${edit ? ` data-act="sa-edit" data-pid="${s.id}" data-date="${d}" tabindex="0" role="button"` : ""}>${r ? SA_CODE[r.status] : hol ? "HL" : "·"}</td>`; }).join("")}<td class="sa-t">${c.present}</td><td class="sa-t">${c.half}</td><td class="sa-t">${c.absent}</td><td class="sa-t">${c.od}</td><td class="sa-t">${c.cl}</td><td class="sa-t">${c.pl}</td><td class="sa-t">${c.leave}</td><td class="sa-t">${c.late}</td><td class="sa-t"><b>${c.pct == null ? "–" : c.pct + "%"}</b></td></tr>`; });
  return `<div class="row between" style="flex-wrap:wrap;gap:8px">${saLegend()}<div class="row" style="gap:8px"><button class="btn btn-ghost btn-sm" data-act="sa-report" data-kind="monthly" data-m="${monthOf()}" data-busy="Preparing…">${icon("download", "sm")} Excel</button><button class="btn btn-primary btn-sm" data-act="sa-report" data-kind="monthly" data-fmt="pdf" data-m="${monthOf()}" data-busy="Preparing…">${icon("download", "sm")} PDF</button></div></div>
  ${adm ? `<span class="hint">Tap any day to change it to Present, Absent, On duty, CL, Paid leave and so on.</span>` : ""}
  ${list.length ? `<div class="sa-wrap"><table class="sa-reg"><thead>${head}</thead><tbody>${rows.join("")}</tbody></table></div>` : empty("No staff found.", "search")}`;
}

/* ---------- reports (Excel) ---------- */
const saRange = (a, b) => fetchAll(() => sb.from("staff_attendance").select("person_id,on_date,in_time,out_time,status,source,leave_name").gte("on_date", a).lte("on_date", b).order("on_date"));
function saReports() {
  const d = S.ui.saRepDate || TODAY, w = S.ui.saRepWeek || TODAY, mo = S.ui.saRepMonth || TODAY.slice(0, 7), ws = weekStart(w), we = addDays(ws, 6);
  return `<div class="row filter-row" style="align-items:flex-end;flex-wrap:wrap">${saSeeAll() ? deptSelect("dept_satt") : `<span class="muted">${esc(deptName(S.me.department_id))} staff</span>`}</div>
  <div class="grid g3">
    <div class="card stack sa-rep"><h3>${icon("calendar")} Daily report</h3><p class="muted">One day: in and out time, hours, late and status of every staff.</p><div class="field"><label for="sr-d">Date</label><input class="input" type="date" id="sr-d" value="${d}" max="${saMaxMonth()}-31" data-ui="saRepDate"></div><button class="btn btn-primary" data-act="sa-report" data-kind="daily" data-d="${d}" data-busy="Preparing…">${icon("download", "sm")} Generate daily report</button></div>
    <div class="card stack sa-rep"><h3>${icon("calendar")} Weekly report</h3><p class="muted">Monday to Sunday, day by day: <b>${fmtShort(ws)} – ${fmtShort(we)}</b>.</p><div class="field"><label for="sr-w">Any date in the week</label><input class="input" type="date" id="sr-w" value="${w}" max="${saMaxMonth()}-31" data-ui="saRepWeek"></div><button class="btn btn-primary" data-act="sa-report" data-kind="weekly" data-d="${w}" data-busy="Preparing…">${icon("download", "sm")} Generate weekly report</button></div>
    <div class="card stack sa-rep"><h3>${icon("calendar")} Monthly report</h3><p class="muted">Whole month, day by day, with totals and attendance %.</p><div class="field"><label for="sr-m">Month</label><input class="input" type="month" id="sr-m" value="${mo}" max="${saMaxMonth()}" data-ui="saRepMonth"></div><button class="btn btn-primary" data-act="sa-report" data-kind="monthly" data-m="${mo}" data-busy="Preparing…">${icon("download", "sm")} Monthly Excel</button><button class="btn btn-primary" data-act="sa-report" data-kind="monthly" data-fmt="pdf" data-m="${mo}" data-busy="Preparing…">${icon("download", "sm")} Monthly PDF</button></div>
  </div>
  <p class="hint">Codes: P present, H half day, A absent, OD on duty, CL casual leave, PL paid leave, L leave, HL holiday or Sunday, * came late.</p>`;
}
const loadJs = src => new Promise((ok, no) => { const e = document.createElement("script"); e.src = src; e.onload = ok; e.onerror = () => { e.remove(); no(new Error("The PDF tool did not load. Check your internet connection and try again.")); }; document.head.appendChild(e); });
async function saPdf(a, aoa, ln) {
  if (!window.jspdf) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  if (!window.jspdf.jsPDF.API.autoTable) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js");
  const doc = new window.jspdf.jsPDF({ orientation: "landscape", format: "a4" }), clean = x => String(x ?? "").replace(/[\u2013\u2014]/g, "-");
  const [y, mo] = a.split("-").map(Number), title = new Date(y, mo - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  doc.setFontSize(12); doc.text(clean(S.settings?.college_name || "Tagore College of Arts and Science"), 148.5, 10, { align: "center" });
  doc.setFontSize(10); doc.text(`Staff attendance - ${title}`, 148.5, 16, { align: "center" });
  const n = aoa[0].length - 12, head = [["Code", "Staff", ...aoa[0].slice(3, 3 + n).map(h => h.replace(" ", "\n").slice(0, -2)), "P", "H", "A", "OD", "CL", "PL", "L", "Late", "%"]];
  doc.autoTable({ startY: 20, margin: { left: 5, right: 5, bottom: 12 }, theme: "grid", head, body: aoa.slice(1).map(r => [r[0], r[1], ...r.slice(3)].map(clean)),
    styles: { fontSize: 5.5, cellPadding: .6, halign: "center", valign: "middle", lineWidth: .1 }, headStyles: { fillColor: [6, 36, 90] }, columnStyles: { 0: { cellWidth: 12 }, 1: { cellWidth: 32, halign: "left" } },
    didParseCell: h => { if (h.section === "body" && h.cell.raw === "HL") h.cell.styles.fillColor = [255, 241, 214]; } });
  let yy = doc.lastAutoTable.finalY + 6; if (yy > 195) { doc.addPage(); yy = 12; }
  doc.setFontSize(7); doc.text("P Present   H Half day   A Absent   OD On duty   CL Casual leave   PL Paid leave   L Leave   HL Holiday / Sunday   * Late", 5, yy);
  if (ln.length) doc.autoTable({ startY: yy + 4, margin: { left: 5, right: 5 }, theme: "grid", head: [["Code", "Staff", "Date", "Type", "Leave name"]], body: ln.map(r => r.map(clean)), styles: { fontSize: 7, cellPadding: 1 }, headStyles: { fillColor: [6, 36, 90] } });
  doc.save(`staff-attendance-monthly-${a.slice(0, 7)}.pdf`);
}
ACT["sa-report"] = async t => {
  const kind = t.dataset.kind, done = await busyBtn(t);
  try {
    const list = staffScope(); let a, b;
    if (kind === "daily") a = b = t.dataset.d || S.ui.saRepDate || TODAY; else if (kind === "weekly") { a = weekStart(t.dataset.d || TODAY); b = addDays(a, 6); } else [a, b] = monthRange(t.dataset.m || monthOf());
    const recs = await saRange(a, b); if (!recs.length) return toast("No attendance has been recorded for that period.", "info");
    const m = idxRecs(recs), nm = d => dowOf(d), aoa = [];
    if (kind === "daily") {
      aoa.push(["Code", "Staff", "Department", "In", "Out", "Hours", "Status", "Late"]);
      list.forEach(s => { const r = hdEff(m[s.id + "|" + a], a, s.department_id); aoa.push([ecode(s.id), s.full_name, deptName(s.department_id), r ? fmtT(r.in_time) : "", r ? fmtT(r.out_time) : "", r && r.in_time && r.out_time ? hoursOf(r) : "", r ? saStat(r) : saHol(a, s.department_id) ? "HL (" + saHol(a, s.department_id) + ")" : "No data", r && isLate(r) ? "Late" : ""]); });
    } else {
      const days = saDays(a, b);
      aoa.push(["Code", "Staff", "Department", ...days.map(d => `${+d.slice(8)} ${DOW3[nm(d)]}`), "Present", "Half day", "Absent", "On duty", "Casual leave", "Paid leave", "Leave", "Late", "Attendance %"]);
      list.forEach(s => { const rs = days.map(d => hdEff(m[s.id + "|" + d], d, s.department_id)).filter(Boolean), c = tally(rs);
        aoa.push([ecode(s.id), s.full_name, deptName(s.department_id), ...days.map(d => { const r = hdEff(m[s.id + "|" + d], d, s.department_id); return r ? SA_CODE[r.status] + (isLate(r) ? "*" : "") : saHol(d, s.department_id) ? "HL" : ""; }), c.present, c.half, c.absent, c.od, c.cl, c.pl, c.leave, c.late, c.pct ?? ""]); });
    }
    if (kind !== "daily") {
      const ln = []; list.forEach(s => saDays(a, b).forEach(d => { const r = hdEff(m[s.id + "|" + d], d, s.department_id); if (r?.leave_name) ln.push([ecode(s.id), s.full_name, fmtDate(d), SA_CODE[r.status], r.leave_name]); }));
      if (t.dataset.fmt === "pdf") { await saPdf(a, aoa, ln); toast("Monthly PDF downloaded", "ok"); return; }
      if (ln.length) aoa.push([], ["Leave details"], ["Code", "Staff", "Date", "Type", "Leave name"], ...ln);
    }
    saveXlsx(`staff-attendance-${kind}-${a}${kind === "daily" ? "" : "_to_" + b}.xlsx`, aoa, kind[0].toUpperCase() + kind.slice(1));
    toast(`${kind[0].toUpperCase() + kind.slice(1)} report downloaded`, "ok");
  } catch (er) { toast(errMsg(er), "bad"); } finally { done(); }
};

/* ---------- admin: message staff (push / WhatsApp / SMS) ---------- */
ACT["sa-notify"] = () => {
  const d = S.ui.saDate || TODAY; if (saHol(d)) return toast("That date is a holiday, so no attendance messages are needed.", "info");
  const rs = (S.data.satt || []).filter(r => r.on_date === d); if (!rs.length) return toast("There is no attendance for this date yet.", "info");
  const n = { absent: rs.filter(r => r.status === "absent").length, late: rs.filter(isLate).length, present: rs.filter(r => r.status === "present" && !isLate(r)).length };
  const ck = (name, on, title, sub) => `<label class="san-o"><input type="checkbox" name="${name}" ${on ? "checked" : ""}><span><b>${title}</b><small>${sub}</small></span></label>`;
  openModal({ title: "Message staff about attendance", body: `<form id="san-form" data-form="sanotify" novalidate class="stack"><input type="hidden" name="date" value="${d}">
    <p style="margin:0" class="muted">Every person gets their own message for <b>${fmtDate(d)}</b>.</p>
    <div class="stack san-grp"><b>Who</b>${ck("k_absent", true, "Absent", n.absent + " staff")}${ck("k_late", true, "Late", n.late + " staff · came at or after " + fmtT(hhmm(lateMin(d))))}${ck("k_present", false, "Present", n.present + " staff · on time")}</div>
    <div class="stack san-grp"><b>How</b>${ck("c_push", true, "App notification", "to staff who turned notifications on")}${ck("c_whatsapp", true, "WhatsApp", "needs the staff phone number")}${ck("c_sms", false, "SMS", "needs the staff phone number")}</div>
    <div class="alert info">${icon("info")}<div><p>Automatic WhatsApp and SMS need the college's provider account. Until then use <b>Send from my phone</b>: your own WhatsApp opens for each person with the message ready. Only staff with a phone number saved can be reached.</p></div></div></form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal" style="margin-right:auto">Cancel</button><button class="btn btn-ghost" type="button" data-act="sa-manual" data-busy="Preparing…">${icon("phone", "sm")} Send from my phone</button><button class="btn btn-primary" type="submit" form="san-form" data-busy="Sending…">${icon("send", "sm")} Send now</button>` });
};
FORM.sanotify = async (v, btn) => {
  const kinds = ["absent", "late", "present"].filter(k => v["k_" + k]), channels = ["push", "whatsapp", "sms"].filter(c => v["c_" + c]);
  if (!kinds.length) throw new Error("Tick at least one of Absent, Late or Present."); if (!channels.length) throw new Error("Choose how to send: app notification, WhatsApp or SMS.");
  if (saAbsGuard(v.date, kinds)) throw new Error(saAbsGuard(v.date, kinds));
  const done = await busyBtn(btn);
  try {
    const { data, error } = await sb.functions.invoke("send-alert", { body: { action: "attendance", date: v.date, kinds, channels, late_after: hhmm(lateMin(v.date) - 1) } });
    let msg = data?.error; if (error && !msg) { try { msg = (await error.context.json()).error; } catch {} msg = msg || error.message; } if (msg) throw new Error(msg);
    const lab = { push: "App notification", whatsapp: "WhatsApp", sms: "SMS" };
    openModal({ title: "Messages sent", body: `<div class="stack"><p style="margin:0"><b>${data.recipients}</b> staff were messaged for ${fmtDate(data.date)} (${data.absent} absent, ${data.late} late, ${data.present} present).</p>${channels.map(c => `<p style="margin:0">${lab[c]}: ${esc(RES_TXT(c, data[c]))}</p>`).join("")}</div>`, foot: `<button class="btn btn-primary" data-act="close-modal">Done</button>` });
    toast("Messages sent", "ok");
  } finally { done(); }
};

/* ---------- page ---------- */
const saCanEdit = () => typeof canManage === "function" && canManage("staff_attendance"), saSeeAll = () => S.me.role === "admin" || (typeof canView === "function" && canView("staff_attendance"));
const saFilters = daily => `<div class="row filter-row" style="align-items:flex-end;flex-wrap:wrap">
  ${daily ? `<div class="field" style="max-width:190px"><label for="sa-d">Date</label><input class="input" type="date" id="sa-d" value="${S.ui.saDate || TODAY}" max="${saMaxMonth()}-31" data-ui="saDate" data-sadate="1"></div>` : `<div class="field" style="max-width:190px"><label for="sa-m">Month</label><input class="input" type="month" id="sa-m" value="${monthOf()}" max="${saMaxMonth()}" data-ui="saMonth" data-reload="1"></div>`}
  ${saSeeAll() ? deptSelect("dept_satt") : ""}</div>`;
document.addEventListener("change", e => { if (e.target.dataset?.sadate) { const m = (e.target.value || "").slice(0, 7); if (m && m !== monthOf()) { S.ui.saMonth = m; refresh(); } } });
LOAD.admin.staffatt = () => { S.ui.saMonth = S.ui.saMonth || TODAY.slice(0, 7); return need(["satt"]); };
LOAD.hod.staffatt = LOAD.admin.staffatt;
const saView = () => { const adm = saCanEdit(), all = saSeeAll(), tab = S.ui.saTab || "daily", items = [["daily", "Daily"], ["monthly", "Monthly register"], ["reports", "Reports"], ...(adm ? [["upload", "Upload from biometric"]] : [])];
  return `${pageHead("Staff Attendance", all ? (adm ? "Day-wise attendance of staff from the biometric machine. You can change any day by hand." : "Day-wise attendance of staff from the biometric machine (view only).") : `Attendance of ${esc(deptName(S.me.department_id))} staff, taken from the biometric machine.`)}
  <section class="card stack">${tabs("saTab", items, tab)}${tab === "upload" && adm ? saUpload() : tab === "reports" ? saReports() : `${saFilters(tab === "daily")}${tab === "daily" ? saDaily() : saRegister()}`}</section>`; };
VIEWS.admin.staffatt = saView; VIEWS.hod.staffatt = saView; VIEWS.office = VIEWS.office || {}; LOAD.office = LOAD.office || {}; VIEWS.office.staffatt = saView; LOAD.office.staffatt = LOAD.admin.staffatt;

/* ---------- Staff: my own attendance (calendar) ---------- */
FETCH.myatt = () => { const [a, b] = monthRange(monthOf()); return q(sb.from("staff_attendance").select("on_date,in_time,out_time,status,source,leave_name").eq("person_id", S.me.id).gte("on_date", a).lte("on_date", b).order("on_date")); };
LOAD.faculty.myatt = () => { S.ui.saMonth = S.ui.saMonth || TODAY.slice(0, 7); return need(["myatt"]); }; LOAD.hod.myatt = LOAD.faculty.myatt;
const myAtt = () => {
  const rs = (S.data.myatt || []).filter(r => hdEff(r, r.on_date, S.me.department_id)), c = tally(rs), m = Object.fromEntries(rs.map(r => [r.on_date, r])), [a, b] = monthRange(monthOf()), lead = (dowOf(a) + 6) % 7, days = saDays(a, b);
  const cells = [...Array(lead).fill(`<div class="sacal-x"></div>`), ...days.map(d => { const r = m[d], hol = !r && saHol(d, S.me.department_id); return `<div class="sacal-d ${r ? "sa-" + r.status : hol ? "sa-hol" : "sa-none"}${r && isLate(r) ? " late" : ""}${d === TODAY ? " today" : ""}${dowOf(d) === 0 ? " sun" : ""}"${r || hol || d <= TODAY ? ` data-act="myatt-day" data-date="${d}" tabindex="0" role="button" aria-label="Details for ${fmtDate(d)}"` : ""}><b>${+d.slice(8)}</b>${r ? `<span>${SA_CODE[r.status]}</span><small>${r.in_time ? fmtT(r.in_time) : esc(r.leave_name || SA_LABEL[r.status])}</small>` : hol ? `<span>HL</span><small>${esc(hol)}</small>` : `<small>${d > TODAY ? "" : "–"}</small>`}</div>`; })];
  return `${pageHead("My Attendance", "Your attendance, day by day, from the biometric machine.")}
  <section class="card stack"><div class="row filter-row" style="align-items:flex-end"><div class="field" style="max-width:190px"><label for="sa-m">Month</label><input class="input" type="month" id="sa-m" value="${monthOf()}" max="${saMaxMonth()}" data-ui="saMonth" data-reload="1"></div></div>
  <div class="grid g4">${stat("Present", c.present, c.od ? `${c.od} on duty` : "", "check", "ok")}${stat("Half day", c.half, "", "clock", "warn")}${stat("Absent", c.absent, "", "x", "bad")}${stat("Leave", c.cl + c.pl + c.leave, `CL ${c.cl} · PL ${c.pl}${c.leave ? " · other " + c.leave : ""}`, "calendar")}${stat("Late", c.late, `after ${fmtT(hhmm(lateMin()))}`, "alert")}${stat("Attendance", c.pct == null ? "–" : c.pct + "%", "", "chart")}</div>
  ${saLegend()}<span class="muted" style="font-size:.8rem">Tap a date to see the details.</span>
  <div class="sacal"><div class="sacal-h">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(x => `<span>${x}</span>`).join("")}</div><div class="sacal-g">${cells.join("")}</div></div></section>`;
};
VIEWS.faculty.myatt = myAtt; VIEWS.hod.myatt = myAtt;
ACT["myatt-day"] = t => {
  const d = t.dataset.date, dept = S.me.department_id, r = (S.data.myatt || []).find(x => x.on_date === d && hdEff(x, d, dept)), hol = saHol(d, dept);
  const line = (k, v) => `<div class="row between" style="gap:12px;padding:9px 0;border-bottom:1px solid rgba(120,140,170,.18)"><span class="muted">${k}</span><b style="text-align:right">${v}</b></div>`;
  let h = "";
  if (r) {
    const mins = r.in_time && r.out_time ? Math.max(0, toMin(r.out_time) - toMin(r.in_time)) : 0, worked = r.in_time || r.out_time || r.status === "present" || r.status === "half";
    const note = [isLate(r) ? "Late" : "", isEarly(r) ? "Left early" : ""].filter(Boolean).join(", ");
    h += line("Status", badge(SA_LABEL[r.status], SA_TONE[r.status]));
    if (r.leave_name) h += line("Leave", esc(r.leave_name));
    if (worked) h += line("In time", fmtT(r.in_time)) + line("Out time", fmtT(r.out_time)) + line("Hours", mins ? `${Math.floor(mins / 60)}h ${pad(mins % 60)}m` : "–");
    if (note) h += line("Note", note);
    if (hol) h += line("Holiday", esc(hol));
  } else if (hol) h = line("Status", badge("Holiday", "info")) + line("Holiday", esc(hol));
  else h = `<p class="muted" style="margin:0">No attendance recorded for this day.</p>`;
  openModal({ title: `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][dowOf(d)]}, ${fmtDate(d)}`, body: h, foot: `<button class="btn btn-primary" data-act="close-modal">Close</button>` });
};
const grpPush = (role, names, item) => { const g = NAV[role].find(x => names.test(x[0])) || NAV[role][0]; g[1].push(item); };
grpPush("admin", /people/i, ["staffatt", "Staff Attendance", "clock"]); grpPush("hod", /department/i, ["staffatt", "Staff Attendance", "clock"]);
NAV.hod[0][1].push(["myatt", "My Attendance", "check"]); NAV.faculty[0][1].push(["myatt", "My Attendance", "check"]);

/* ================= Alerts: Push notification · SMS · WhatsApp (Admin and HOD) ================= */
const PUSH_OK = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && location.protocol === "https:";
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const b64ToBytes = s => Uint8Array.from(atob((s + "=".repeat((4 - s.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
async function pushKey() { const { data, error } = await sb.functions.invoke("send-alert", { body: { action: "vapid" } }); if (error || !data?.publicKey) throw new Error("Notifications are not ready on the server yet."); return data.publicKey; }
async function pushSave(sub) { const j = sub.toJSON(); await q(sb.from("push_subscriptions").upsert({ person_id: S.me.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 120) }, { onConflict: "endpoint" })); }
async function pushEnable() {
  if (!PUSH_OK()) throw new Error("This browser cannot show notifications. On iPhone, add the app to the Home Screen first.");
  const perm = await Notification.requestPermission(); if (perm !== "granted") throw new Error("Notifications were blocked. Allow them in the browser's site settings.");
  const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(await pushKey()) });
  await pushSave(sub);
}
async function pushQuiet() { try { if (!PUSH_OK() || Notification.permission !== "granted" || !S.me) return; const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) await pushSave(sub); } catch (e) { console.warn("push", e); } }
{ const _lm = loadMe; loadMe = async () => { await _lm(); if (S.me) pushQuiet(); }; }
{ const _so = signOutNow; signOutNow = async () => { /* push clean-up must never block signing out: serviceWorker.ready can wait forever */ const cleanup = (async () => { try { if (PUSH_OK() && S.me) { const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) await sb.from("push_subscriptions").delete().eq("endpoint", sub.endpoint); } } catch {} })(); await Promise.race([cleanup, sleep(1500)]); await _so(); }; }
ACT["push-on"] = async t => { const done = await busyBtn(t); try { await pushEnable(); lsSet("tc-push-dismiss", "1"); toast("Notifications are on for this device", "ok"); rerender(); } catch (e) { toast(errMsg(e), "bad"); } finally { done(); } };
ACT["push-later"] = () => { lsSet("tc-push-dismiss", "1"); rerender(); };
const pushBanner = () => !PUSH_OK() || Notification.permission !== "default" || lsGet("tc-push-dismiss") ? "" :
  `<section class="card push-banner"><span class="pb-ic">${icon("bell")}</span><div><b>Get college alerts on this phone</b><p class="muted" style="margin:0">Circulars, leave decisions and urgent notices will pop up even when the app is closed.</p></div><div class="row"><button class="btn btn-ghost btn-sm" data-act="push-later">Later</button><button class="btn btn-primary btn-sm" data-act="push-on" data-busy="Turning on…">Turn on</button></div></section>`;
{ const _ql = quickLinks; quickLinks = function () { return pushBanner() + _ql(); }; }

/* ---------- Send alert page ---------- */
const AL_CH = {
  push: { label: "Push notification", sub: "Free · pops up on the phone", svg: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>' },
  sms: { label: "SMS", sub: "Text message to the phone number", svg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>' },
  whatsapp: { label: "WhatsApp", sub: "Message to WhatsApp number", svg: '<path d="M3 21l1.7-5A9 9 0 1 1 8 19.4z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.3-2-1-.8.8a4 4 0 0 1-2-2l.8-.8-1-2z"/>' },
};
const AL_AUD = [["staff", "Staff"], ["hod", "HOD"], ["student", "Students"]];
const AL = () => (S.ui.al ||= { title: "", body: "", aud: [], dept: [], ch: ["push"] });
FETCH.alerts = () => q(sb.from("alerts").select("*").order("created_at", { ascending: false }).limit(25));
LOAD.admin.alerts = () => need(["alerts"]); LOAD.hod.alerts = LOAD.admin.alerts;
document.addEventListener("input", e => { const k = e.target.dataset?.al; if (k) { AL()[k] = e.target.value; const c = document.getElementById("al-count"); if (c && k === "body") c.textContent = e.target.value.length; } });
const toggle = (arr, v) => { const i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1); };
ACT["al-ch"] = t => { toggle(AL().ch, t.dataset.v); rerender(); };
ACT["al-aud"] = t => { toggle(AL().aud, t.dataset.v); rerender(); };
ACT["al-dept"] = t => { const a = AL(); if (t.dataset.v === "all") a.dept = []; else toggle(a.dept, t.dataset.v); rerender(); };
const RES_TXT = (c, r) => { if (!r) return ""; if (r.status === "not_set_up") return "not set up yet"; if (c === "push") return `${r.sent} delivered${r.failed ? `, ${r.failed} failed` : ""}${r.people_without_app ? `, ${r.people_without_app} people have not turned notifications on` : ""}`; return `${r.sent} sent${r.failed ? `, ${r.failed} failed` : ""}${r.no_phone ? `, ${r.no_phone} without a phone number` : ""}`; };
ACT["al-send"] = t => {
  const a = AL(), adm = S.me.role === "admin";
  if (!a.title.trim() || !a.body.trim()) return toast("Write a title and a message first.", "bad");
  if (!a.aud.length) return toast("Choose who should get it: Staff, HOD or Students.", "bad");
  if (!a.ch.length) return toast("Choose at least one way to send.", "bad");
  const who = a.aud.map(v => AL_AUD.find(x => x[0] === v)[1]).join(", "), where = adm ? (a.dept.length ? a.dept.map(d => deptName(d)).join(", ") : "all departments") : deptName(S.me.department_id);
  confirmBox("Send this alert?", `To <b>${esc(who)}</b> in <b>${esc(where)}</b> by <b>${a.ch.map(c => AL_CH[c].label).join(", ")}</b>. It cannot be recalled once sent.`, "Send now", async () => {
    const { data, error } = await sb.functions.invoke("send-alert", { body: { title: a.title, body: a.body, audience: a.aud, department_ids: adm ? a.dept : [], channels: a.ch } });
    let msg = data?.error; if (error && !msg) { try { msg = (await error.context.json()).error; } catch {} msg = msg || error.message; }
    if (msg) throw new Error(msg);
    S.ui.alRes = { ...data, at: Date.now(), ch: [...a.ch] }; S.ui.al = null; await refresh(); toast("Alert sent", "ok");
  }, false);
};
const alResult = () => { const r = S.ui.alRes; if (!r) return ""; return `<div class="alert ok">${icon("ok")}<div><p><b>Alert sent to ${r.recipients} people.</b></p>${r.ch.map(c => `<p>${AL_CH[c].label}: ${esc(RES_TXT(c, r[c]))}</p>`).join("")}${r.ch.some(c => r[c]?.status === "not_set_up") ? `<p class="muted">SMS and WhatsApp start working once the college's SMS / WhatsApp account is connected.</p>` : ""}</div></div>`; };
const alHist = () => table(["When", "Title", "To", "By", "Sent through"], (S.data.alerts || []).map(r => `<tr><td>${new Date(r.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}</td><td><b>${esc(r.title)}</b><br><span class="muted">${esc(r.body.slice(0, 70))}${r.body.length > 70 ? "…" : ""}</span></td><td>${r.recipients} · ${esc(r.audience.map(x => AL_AUD.find(a => a[0] === x)?.[1] || x).join(", "))}</td><td>${esc(staffName(r.sender_id))}</td><td>${r.channels.map(c => badge(AL_CH[c]?.label || c)).join(" ")}</td></tr>`), "No alerts have been sent yet.");
VIEWS.admin.alerts = VIEWS.hod.alerts = () => {
  const a = AL(), adm = S.me.role === "admin", auds = adm ? AL_AUD : AL_AUD.filter(x => x[0] !== "hod");
  return `${pageHead("Send Alert", "Send a notification, SMS or WhatsApp message to staff, HODs or students.")}
  ${alResult()}
  <section class="card stack">
    <div class="field"><label>1. Send through</label><div class="al-channels">${Object.entries(AL_CH).map(([k, c]) => `<button type="button" class="al-ch ${k} ${a.ch.includes(k) ? "on" : ""}" aria-pressed="${a.ch.includes(k)}" data-act="al-ch" data-v="${k}"><span class="al-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c.svg}</svg></span><b>${c.label}</b><small>${c.sub}</small></button>`).join("")}</div></div>
    <div class="field"><label>2. Who should get it</label><div class="chips">${auds.map(([v, l]) => `<button class="chip" aria-pressed="${a.aud.includes(v)}" data-act="al-aud" data-v="${v}">${l}</button>`).join("")}</div></div>
    <div class="field"><label>3. Department</label>${adm ? `<div class="chips"><button class="chip" aria-pressed="${!a.dept.length}" data-act="al-dept" data-v="all">All departments</button>${[...L.departments].filter(d => d.code !== "OFFICE").sort((x, y) => x.name.localeCompare(y.name)).map(d => `<button class="chip" aria-pressed="${a.dept.includes(d.id)}" data-act="al-dept" data-v="${d.id}">${esc(d.name.replace(/^Department of /, ""))}</button>`).join("")}</div>` : `<div class="chips"><span class="chip" aria-pressed="true">${esc(deptName(S.me.department_id))}</span></div>`}</div>
    <div class="field"><label for="al-title">4. Message</label><input class="input" id="al-title" data-al="title" maxlength="100" placeholder="Title, e.g. Holiday tomorrow" value="${esc(a.title)}"></div>
    <div class="field"><textarea class="input" id="al-body" data-al="body" rows="4" maxlength="600" placeholder="Write the message…" aria-label="Message">${esc(a.body)}</textarea><small class="muted"><span id="al-count">${a.body.length}</span>/600 · students' SMS and WhatsApp go to the parent's phone number</small></div>
    <div class="row" style="justify-content:flex-end;flex-wrap:wrap;gap:8px"><button class="btn btn-ghost" data-act="al-manual" data-busy="Preparing…" title="Opens WhatsApp or SMS on your phone for each person">${icon("phone","sm")} Send from my phone</button><button class="btn btn-primary" data-act="al-send">${icon("send", "sm")} Send alert</button></div>
  </section>
  <section class="card stack"><h2 style="margin:0">${icon("bell")} Sent alerts</h2>${alHist()}</section>`;
};
grpPush("admin", /office|people/i, ["alerts", "Send Alert", "send"]); grpPush("hod", /department/i, ["alerts", "Send Alert", "send"]);

/* ---------- send from my own phone: WhatsApp / SMS links, no provider account needed ---------- */
function manualSend(heading, items) {
  const has = items.filter(i => i.phone), none = items.filter(i => !i.phone);
  const row = i => `<div class="mk-row"><div><b>${esc(i.name || "Unnamed")}</b><small>+${esc(i.phone.slice(0, 2))} ${esc(i.phone.slice(2))}</small></div>
    <a class="btn btn-sm mk-go mk-wa" target="_blank" rel="noopener" href="https://wa.me/${i.phone}?text=${encodeURIComponent(i.text)}">WhatsApp</a>
    <a class="btn btn-ghost btn-sm mk-go" href="sms:+${i.phone}?&body=${encodeURIComponent(i.text)}">SMS</a></div>`;
  openModal({ title: heading, wide: true, body: `<div class="stack"><p class="muted" style="margin:0">Tap <b>WhatsApp</b> or <b>SMS</b> next to a name. Your own WhatsApp or messaging app opens with the message already written. Just press Send there, then come back here for the next one.</p>
    ${has.length ? `<div class="mk-list">${has.map(row).join("")}</div>` : `<div class="alert warn">${icon("alert")}<div><p>None of these people has a phone number saved yet.</p></div></div>`}
    ${none.length ? `<div class="alert warn">${icon("alert")}<div><p><b>${none.length} without a phone number:</b> ${esc(none.slice(0, 12).map(i => i.name).join(", "))}${none.length > 12 ? "…" : ""}. Add numbers on the Staff / Students page to reach them.</p></div></div>` : ""}</div>`,
    foot: `<button class="btn btn-primary" data-act="close-modal">Done</button>` });
}
document.addEventListener("click", e => { const a = e.target.closest?.(".mk-go"); if (a) { const r = a.closest(".mk-row"); r.classList.add("done"); a.textContent = a.textContent.replace(/ ✓$/, "") + " ✓"; } });
async function manualInvoke(body) {
  const { data, error } = await sb.functions.invoke("send-alert", { body: { ...body, manual: true } });
  let msg = data?.error; if (error && !msg) { try { msg = (await error.context.json()).error; } catch {} msg = msg || error.message; } if (msg) throw new Error(msg); return data;
}
ACT["al-manual"] = async t => {
  const a = AL(), adm = S.me.role === "admin";
  if (!a.title.trim() || !a.body.trim()) return toast("Write a title and a message first.", "bad");
  if (!a.aud.length) return toast("Choose who should get it: Staff, HOD or Students.", "bad");
  const done = await busyBtn(t);
  try { const d = await manualInvoke({ title: a.title, body: a.body, audience: a.aud, department_ids: adm ? a.dept : [] }); manualSend(`Send from my phone · ${d.items.length} people`, d.items.map(i => ({ ...i, text: `${d.title}\n${d.text}` }))); await refresh(); }
  catch (er) { toast(errMsg(er), "bad"); } finally { done(); }
};
const saAbsGuard = (date, kinds) => { if (!kinds.includes("absent")) return ""; const names = new Set((S.data.satt || []).filter(r => r.on_date === date && r.status === "absent" && r.source !== "manual").map(r => byId(L.staff, r.person_id)).filter(p => p && saHol(date, p.department_id)).map(p => deptName(p.department_id))); return names.size ? `${[...names].join(", ")} has a holiday on this date. Untick Absent so those staff do not get an absent message.` : ""; };
ACT["sa-manual"] = async t => {
  const f = document.getElementById("san-form"), kinds = ["absent", "late", "present"].filter(k => f?.elements["k_" + k]?.checked), date = f?.elements.date.value;
  if (!kinds.length) return toast("Tick at least one of Absent, Late or Present.", "bad");
  if (saAbsGuard(date, kinds)) return toast(saAbsGuard(date, kinds), "bad");
  const done = await busyBtn(t);
  try { const d = await manualInvoke({ action: "attendance", date, kinds, channels: [], late_after: hhmm(lateMin(date) - 1) }); manualSend(`Send from my phone · ${d.items.length} staff`, d.items); }
  catch (er) { toast(errMsg(er), "bad"); } finally { done(); }
};

/* Sign-out hardening: stop token refresh first so an in-flight refresh cannot write the session back */
{ const _so2 = signOutNow; signOutNow = async () => { try { sb.auth.stopAutoRefresh?.(); } catch {} await _so2(); }; }

/* ================= Admin dashboard: glass overview, gauges and attention card ================= */
FETCH.satToday = () => { const from = addDays(TODAY, -9); return fetchAll(() => sb.from("staff_attendance").select("person_id,on_date,in_time,status").gte("on_date", from).lte("on_date", TODAY)); };
const adSpark = (vals, w = 96, h = 30) => { const v = vals.map(x => x ?? 0), mx = Math.max(...v, 1), mn = Math.min(...v), rg = Math.max(mx - mn, 1); if (v.length < 2) return "";
  const pts = v.map((y, i) => `${(i * (w - 4) / (v.length - 1) + 2).toFixed(1)},${(h - 4 - ((y - mn) / rg) * (h - 8)).toFixed(1)}`).join(" ");
  return `<svg class="ad-spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
const adGauge = p => { const R = 70, C = Math.PI * R, v = Math.max(0, Math.min(100, p)); return `<svg class="ad-gauge" viewBox="0 0 160 96" role="img" aria-label="${v}%"><defs><linearGradient id="adg" x1="0" x2="1"><stop offset="0" stop-color="#2fb5d6"/><stop offset="1" stop-color="#1b4f9c"/></linearGradient></defs>
  <path d="M10 84 A70 70 0 0 1 150 84" fill="none" stroke="var(--ad-track,#dbe7f2)" stroke-width="14" stroke-linecap="round"/><path d="M10 84 A70 70 0 0 1 150 84" fill="none" stroke="url(#adg)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(v / 100 * C).toFixed(1)} ${C.toFixed(1)}"/></svg>`; };
{ const l0 = LOAD.admin.dashboard, v0 = VIEWS.admin.dashboard;
  LOAD.admin.dashboard = async () => { await Promise.all([l0(), need(["satToday", "reqPending"]).catch(e => { console.warn(e); S.data.satToday = S.data.satToday || []; })]); };
  VIEWS.admin.dashboard = () => {
    let h = v0();
    const a = h.indexOf('<section class="hero hero-admin">'); if (a >= 0) { const b = h.indexOf("</section>", a); h = h.slice(0, a) + h.slice(b + 10); }
    h = h.replace(/<div class="rep-tiles">[\s\S]*?<\/div>(?=\s*<div class="grid g-main">)/, "");
    const g = h.indexOf('<div class="grid g4">'); if (g >= 0) { const m = h.indexOf('<div class="grid g-main">', g); if (m > g) h = h.slice(0, g) + h.slice(m); }
    const c = S.data.counts || {}, R = S.data.report || {}, lg = S.data.logins || [], uniq = new Set(lg.map(r => r.person_id)).size, staffN = (c.faculty || 0) + (c.hod || 0);
    const ca = S.data.classAtt || [], A = ca.reduce((s, x) => s + Number(x.attended || 0), 0), T = ca.reduce((s, x) => s + Number(x.conducted || 0), 0), stuPct = T ? pct(A, T) : null;
    const sr = S.data.satToday || [], today = sr.filter(r => r.on_date === TODAY), cnt = (rs, ks) => rs.filter(r => ks.includes(r.status)).length;
    const presentN = cnt(today, ["present", "half", "od"]), leaveN = cnt(today, ["cl", "pl", "leave"]), absentN = cnt(today, ["absent"]), lateN = today.filter(isLate).length, unmarked = Math.max(0, staffN - today.length);
    const days = saDays(addDays(TODAY, -6), TODAY), series = days.map(d => { const rs = sr.filter(r => r.on_date === d); return rs.length ? Math.round(cnt(rs, ["present", "half", "od"]) * 100 / rs.length) : null; });
    const hr = new Date().getHours(), greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening", tdo = dayOrderFor(new Date()), minA = minAtt();
    const kp = [["Students", c.student || 0, "enrolled", "cap", null], ["Staff present", today.length ? presentN : "–", today.length ? `of ${staffN} today` : "no biometric data yet", "users", series], ["Student attendance", stuPct == null ? "–" : stuPct + "%", T ? "all classes" : "not marked yet", "chart", null], ["Signed in today", uniq, `${lg.length} visit${lg.length === 1 ? "" : "s"}`, "lock", null]];
    const hero = `<section class="ad-hero"><div class="ad-top"><div><span class="ad-live"><i></i>Live · ${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })} · ${tdo ? `Day Order ${ROMAN[tdo]}` : "Holiday"}</span>
      <h1>${greet}, ${esc(firstName(S.me.full_name))}</h1><p>${esc(S.settings.college_name)} · Academic year ${esc(S.settings.academic_year.replace("-", "–"))}</p></div>
      <div class="ad-cta"><a class="ad-btn ghost" href="#alerts">${icon("send", "sm")} Send alert</a><a class="ad-btn" href="#staffatt">${icon("clock", "sm")} Staff attendance</a></div></div>
      <div class="ad-kpis">${kp.map(([l, v, s, ic, ser], i) => `<div class="ad-kpi" style="--i:${i}"><div class="ad-kh"><span class="ad-ki">${icon(ic)}</span><small>${l}</small></div><div class="ad-kv"><b>${v}</b>${ser && ser.some(x => x != null) ? adSpark(ser) : ""}</div><span class="ad-ks">${s}</span></div>`).join("")}</div></section>`;
    const bars = days.map((d, i) => { const v = series[i]; return `<div class="ad-bar" title="${fmtShort(d)}: ${v == null ? "no data" : v + "% present"}"><i style="height:${v == null ? 4 : Math.max(6, v)}%;${v == null ? "opacity:.25" : ""}"></i><small>${DOW1[dowOf(d)]}</small></div>`; }).join("");
    const rows3 = `<div class="ad-row">
      <section class="card ad-card"><div class="ad-ch"><div><h3>${icon("users")} Staff attendance</h3><span class="muted">Today, from the biometric machine</span></div><a class="ad-more" href="#staffatt">Open ${icon("right", "sm")}</a></div>
        <div class="ad-big"><b>${today.length ? presentN : "–"}</b><span>present${today.length ? ` of ${staffN}` : ""}</span></div>
        <div class="ad-chips"><span class="ad-chip bad">${absentN} absent</span><span class="ad-chip warn">${lateN} late</span><span class="ad-chip info">${leaveN} on leave</span><span class="ad-chip">${unmarked} no data</span></div>
        <div class="ad-bars" aria-label="Staff present, last 7 days">${bars}</div></section>
      <section class="card ad-card"><div class="ad-ch"><div><h3>${icon("cap")} Student attendance</h3><span class="muted">All classes marked so far</span></div><a class="ad-more" href="#attendance">Open ${icon("right", "sm")}</a></div>
        <div class="ad-gwrap">${adGauge(stuPct || 0)}<div class="ad-gv"><b>${stuPct == null ? "–" : stuPct + "%"}</b><small>attended</small></div></div>
        <div class="ad-legend"><span><b>${A}</b> attended</span><span><b>${Math.max(0, T - A)}</b> missed</span><span><b>${minA}%</b> minimum</span></div></section>
      <section class="ad-dark"><div class="ad-ch"><h3>${icon("alert")} Needs attention</h3><span class="ad-chip live">Live</span></div>
        ${[["Leave waiting for approval", R.lv, "#attendance", 30], ["Help desk open", R.hd, "#helpdesk", 30], ["Fee records due", R.due, "#fees", 100], ["Staff absent today", today.length ? absentN : null, "#staffatt", Math.max(5, staffN * .1)], ["Attendance requests", (S.data.reqPending || []).length, "#attreqs", 10]].map(([l, v, h, mx]) => `<a class="ad-att" href="${h}"><div><span>${l}</span><b>${v ?? "–"}</b></div><i><u style="width:${v ? Math.min(100, Math.round(v * 100 / mx)) : 0}%"></u></i></a>`).join("")}
        <a class="ad-go" href="#alerts">${icon("send", "sm")} Send an alert</a></section></div>`;
    return `${hero}${rows3}${h}`;
  }; }

/* ================= Office users with page-by-page access, and staff attendance requests ================= */
const OFFICE_MODULES = [
  { key: "fees", label: "Fees", desc: "See fee records. Full access can also add fees and record payments.", pages: [["fees", "Fees", "wallet"]] },
  { key: "staff_attendance", label: "Staff attendance", desc: "See the day-wise staff register and reports. Full access can also change a day.", pages: [["staffatt", "Staff Attendance", "clock"]] },
];
const permOf = key => S.me?.role === "admin" ? "manage" : ["office", "faculty", "hod"].includes(S.me?.role) ? (S.me.permissions?.[key] || "") : "";
const canManage = key => permOf(key) === "manage", canView = key => !!permOf(key);
/* Pages in a staff member's own menu that the admin can switch on or off for each person */
const OWN_PAGES = [["myatt", "My Attendance", "Their own attendance calendar."], ["myleave", "Leave request", "Apply for leave and see the status."], ["attreq", "Attendance request", "Ask for a missed punch or On Duty to be corrected."], ["notices", "Circulars", "Notices and circulars from the college."], ["events", "Events", "College events."], ["library", "Library", "Books and issues."]];
const OWN_DEFAULT = { faculty: OWN_PAGES.map(x => x[0]), hod: OWN_PAGES.map(x => x[0]), office: ["myatt", "notices", "events"], security: ["myatt", "notices", "events"] };
const ownAllowed = () => { const r = S.me?.role, o = S.me?.permissions?._own; return Array.isArray(o) ? o : (OWN_DEFAULT[r] || []); };
const ownOk = it => { const r = S.me?.role; if (!r || r === "admin" || r === "student" || !OWN_DEFAULT[r]) return true; const k = it[0]; if (!OWN_PAGES.some(x => x[0] === k)) return true; return ownAllowed().includes(k) || ((k === "events" || k === "library") && canView(k)); };
const navG = role => NAV[role].map(g => [g[0], g[1].filter(ownOk), ...g.slice(2)]).filter(g => g[1].length);
/* Office staff can be limited to some departments. Empty or missing list means every department. */
const deptScope = () => { if (S.me?.role !== "office") return null; const d = S.me.permissions?._depts; return Array.isArray(d) && d.length ? d : null; };
const secInScope = sec => { const sc = deptScope(); return !sc || sc.includes(deptOfSection(sec)); };
const deptsInScope = () => { const sc = deptScope(); return sc ? L.departments.filter(d => sc.includes(d.id)) : L.departments; };
const PERM_LBL = { view: "View only", manage: "Full access" };
const grantedGroups = (skip = new Set(), pre = "") => { const g = {}; OFFICE_MODULES.filter(m => canView(m.key)).forEach(m => [...m.pages, ...(m.managePages && canManage(m.key) ? m.managePages : [])].forEach(p => { if (!skip.has(p[0])) (g[pre + (m.group || "Your pages")] ||= []).push(p); })); return Object.entries(g); };
function officeNav() {
  const groups = grantedGroups();
  NAV.office = [["Overview", [["dashboard", "Dashboard", "home"], ["myatt", "My Attendance", "check"], ["notices", "Circulars", "mega"], ["events", "Events", "star"]]], ...groups];
  BOTTOM.office = ["dashboard", ...groups.flatMap(g => g[1]).slice(0, 3).map(p => p[0])];
}
officeNav();
function extraNav() {
  const r = S.me?.role; if (r !== "faculty" && r !== "hod") return;
  NAV[r] = NAV[r].filter(g => !g[0].startsWith("More · "));
  const have = new Set(NAV[r].flatMap(g => g[1].map(x => x[0])));
  NAV[r].push(...grantedGroups(have, "More · "));
}
{ const _lm = loadMe; loadMe = async () => { await _lm(); if (S.me?.role === "office") officeNav(); else extraNav(); }; }

LOAD.office = LOAD.office || {}; VIEWS.office = VIEWS.office || {};
LOAD.office.fees = LOAD.admin.fees;
VIEWS.office.fees = () => VIEWS.admin.fees();
LOAD.office.dashboard = async () => { await need(["notices", "events"]).catch(() => {}); };
VIEWS.office.dashboard = () => {
  const mods = OFFICE_MODULES.filter(m => canView(m.key));
  const nm = esc(S.me.full_name), coll = esc(S.settings.college_name || "Tagore College of Arts and Science");
  return `<section class="wb"><div class="wb-photo">${campusSvg}<img src="campus.jpg" alt="" onerror="this.remove()"></div>
      <div class="wb-mid"><span class="wb-pill">${greet()}</span><em>Welcome Back,</em><h1>${nm}</h1><p>${esc(S.me.permissions?._title || "Office staff")} – ${coll}</p></div>
      <div class="wb-quote"><span>Knowledge</span><span>Builds a Better Tomorrow...</span><i></i></div></section>
  ${mods.length ? "" : `<div class="alert warn">${icon("alert")}<div><p>No pages have been given to your account yet. Please ask the administrator.</p></div></div>`}
  ${typeof feedTop === "function" ? feedTop() : ""}
  ${typeof quickLinks === "function" ? quickLinks() : ""}`;
};

/* ---------- Staff: ask the administrator to change an absent day ---------- */
const AR_KIND = { cl: "Casual leave (CL)", pl: "Paid leave", od: "On duty (OD)", present: "Present (punch missed)", half: "Half day" }, AR_TONE = { pending: "warn", approved: "ok", rejected: "bad" }, AR_LBL = { pending: "Waiting for admin", approved: "Approved", rejected: "Not approved" };
FETCH.myreq = () => q(sb.from("staff_att_requests").select("*").eq("person_id", S.me.id).order("created_at", { ascending: false }).limit(100));
FETCH.myabs = () => q(sb.from("staff_attendance").select("on_date,status").eq("person_id", S.me.id).gte("on_date", addDays(TODAY, -60)).in("status", ["absent", "half"]).order("on_date", { ascending: false }));
LOAD.faculty.attreq = LOAD.hod.attreq = () => need(["myreq", "myabs"]);
const attReq = () => {
  const reqs = S.data.myreq || [], busy = new Set(reqs.filter(r => r.status !== "rejected").map(r => r.on_date)), abs = (S.data.myabs || []).filter(r => !busy.has(r.on_date)), d = S.ui.arDate || "";
  return `${pageHead("Attendance request", "Marked absent, or the machine missed you? Ask the administrator to change that day to CL, paid leave, on duty or present. Only the administrator can approve it.")}
  ${abs.length ? `<section class="card stack"><h3 style="margin:0">${icon("alert")} Days marked absent</h3><div class="ar-days">${abs.map(r => `<button class="btn btn-ghost btn-sm" data-act="attreq-pick" data-d="${r.on_date}">${fmtShort(r.on_date)} · ${r.status === "half" ? "Half day" : "Absent"} — Request</button>`).join("")}</div></section>` : ""}
  <section class="card stack" id="ar-form"><h3 style="margin:0">${icon("file")} New request</h3>
    <form data-form="attreq" novalidate class="form-grid">
      ${fld({ n: "on_date", l: "Date", type: "date", req: true, val: d, attrs: `max="${TODAY}" min="${addDays(TODAY, -60)}"` })}
      ${fld({ n: "kind", l: "Change it to", req: true, val: "cl", opts: Object.entries(AR_KIND) })}
      ${fld({ n: "reason", l: "Reason", req: true, full: true, ph: "Why were you away, or what happened with the punch?", attrs: 'minlength="5" maxlength="300"' })}
      <div class="field full"><button class="btn btn-primary" type="submit" data-busy="Sending…">${icon("send", "sm")} Send to administrator</button></div></form></section>
  <section class="card stack"><h3 style="margin:0">Your requests</h3>${table(["Date", "Change to", "Reason", "Status", ""], reqs.map(r => `<tr><td>${fmtShort(r.on_date)}</td><td>${esc(AR_KIND[r.kind])}</td><td>${esc(r.reason || "")}${r.admin_note ? `<div class="faint" style="font-size:.76rem">Admin: ${esc(r.admin_note)}</div>` : ""}</td><td>${badge(AR_LBL[r.status], AR_TONE[r.status])}</td><td class="r">${r.status === "pending" ? `<button class="btn btn-ghost btn-sm" data-act="attreq-cancel" data-id="${r.id}">Cancel</button>` : ""}</td></tr>`), "You have not sent any request yet.")}</section>`;
};
VIEWS.faculty.attreq = attReq; VIEWS.hod.attreq = attReq;
ACT["attreq-pick"] = t => { S.ui.arDate = t.dataset.d; rerender(); document.getElementById("ar-form")?.scrollIntoView({ behavior: "smooth", block: "center" }); };
FORM.attreq = async (v, btn) => {
  if (!v.on_date) throw new Error("Choose the date."); if (v.on_date > TODAY) throw new Error("You can only ask for a day that has already started.");
  const done = await busyBtn(btn);
  try { await q(sb.from("staff_att_requests").insert({ person_id: S.me.id, on_date: v.on_date, kind: v.kind, reason: v.reason.trim() })); }
  catch (e) { if (/duplicate|unique|23505/i.test(e?.message || e?.code || "")) throw new Error("You already have a request waiting for that day."); throw e; }
  finally { done(); }
  S.ui.arDate = ""; toast("Sent to the administrator", "ok"); await refresh();
};
ACT["attreq-cancel"] = t => confirmBox("Cancel this request?", "The administrator will no longer see it.", "Cancel request", async () => { await q(sb.from("staff_att_requests").delete().eq("id", t.dataset.id)); toast("Request cancelled", "info"); await refresh(); }, false);

/* ---------- Admin: approve or reject ---------- */
FETCH.areqs = async () => { const reqs = await q(sb.from("staff_att_requests").select("*").order("created_at", { ascending: false }).limit(300)); const pend = reqs.filter(r => r.status === "pending");
  let cur = []; if (pend.length) cur = await q(sb.from("staff_attendance").select("person_id,on_date,status,in_time").in("person_id", [...new Set(pend.map(r => r.person_id))]).gte("on_date", pend.map(r => r.on_date).sort()[0])); return { reqs, cur }; };
LOAD.admin.attreqs = () => need(["areqs"]);
VIEWS.admin.attreqs = () => {
  const { reqs = [], cur = [] } = S.data.areqs || {}, tab = S.ui.arTab || "pending", list = reqs.filter(r => tab === "pending" ? r.status === "pending" : r.status !== "pending"), m = idxRecs(cur);
  return `${pageHead("Attendance requests", "Staff ask to change an absent day to CL, paid leave, on duty or present. Approving updates their attendance register.")}
  <section class="card stack">${tabs("arTab", [["pending", `Waiting (${reqs.filter(r => r.status === "pending").length})`], ["done", "Decided"]], tab)}
  ${table(tab === "pending" ? ["Staff", "Day", "Now shows", "Asks for", "Reason", ""] : ["Staff", "Day", "Asked for", "Decision", "Note"], list.map(r => { const p = byId(L.staff, r.person_id), c = m[r.person_id + "|" + r.on_date], who = `<b>${esc(p?.full_name || "Staff")}</b><div class="faint" style="font-size:.74rem">${esc(ecode(r.person_id))} · ${esc(deptName(p?.department_id))}</div>`;
    return tab === "pending" ? `<tr><td>${who}</td><td>${fmtShort(r.on_date)}</td><td>${c ? badge(SA_LABEL[c.status], SA_TONE[c.status]) : `<span class="muted">No data</span>`}</td><td>${esc(AR_KIND[r.kind])}</td><td>${esc(r.reason || "")}</td><td class="r"><button class="btn btn-primary btn-sm" data-act="areq-decide" data-id="${r.id}" data-ok="1">Approve</button> <button class="btn btn-ghost btn-sm" data-act="areq-decide" data-id="${r.id}" data-ok="0">Reject</button></td></tr>`
      : `<tr><td>${who}</td><td>${fmtShort(r.on_date)}</td><td>${esc(AR_KIND[r.kind])}</td><td>${badge(AR_LBL[r.status], AR_TONE[r.status])}</td><td>${esc(r.admin_note || "")}</td></tr>`; }), tab === "pending" ? "No requests are waiting." : "Nothing decided yet.")}</section>`;
};
ACT["areq-decide"] = t => { const ok = t.dataset.ok === "1", r = ((S.data.areqs || {}).reqs || []).find(x => x.id === t.dataset.id); if (!r) return;
  openModal({ title: ok ? "Approve request" : "Reject request", body: `<form id="ard-form" data-form="areqdecide" novalidate class="stack"><input type="hidden" name="id" value="${r.id}"><input type="hidden" name="ok" value="${ok ? 1 : 0}">
    <p style="margin:0"><b>${esc(staffName(r.person_id))}</b> · ${fmtDate(r.on_date)}<br><span class="muted">${ok ? "Their attendance for this day becomes" : "Asked for"} ${esc(AR_KIND[r.kind])}.</span></p>
    ${fld({ n: "note", l: "Note to the staff member (optional)", ph: ok ? "" : "Why is it not approved?" })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn ${ok ? "btn-primary" : "btn-bad"}" type="submit" form="ard-form" data-busy="Saving…">${ok ? "Approve" : "Reject"}</button>` }); };
FORM.areqdecide = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.rpc("decide_att_request", { p_id: v.id, p_approve: v.ok === "1", p_note: v.note || null })); } finally { done(); } closeModal(); toast(v.ok === "1" ? "Approved. Attendance updated." : "Request rejected.", v.ok === "1" ? "ok" : "info"); await refresh(); };
FETCH.reqPending = () => q(sb.from("staff_att_requests").select("id").eq("status", "pending"));
NAV.admin.find(g => /people/i.test(g[0]))[1].push(["attreqs", "Attendance Requests", "ok"]);
NAV.faculty[0][1].push(["attreq", "Attendance Request", "file"]); NAV.hod[0][1].push(["attreq", "Attendance Request", "file"]);
/* ================= Teaching allocation by department and subject; department-wise login sheet ================= */
const depOfCourse = c => c?.department_id || "";
const allocDept = a => depOfCourse(courseOf(byId(L.sections, a.section_id)));

/* choosing a class narrows the subject list to that class's course */
document.addEventListener("change", e => {
  const f = e.target.closest?.("#crud-form"); if (!f || e.target.name !== "section_id" || f.querySelector('[name="_kind"]')?.value !== "allocations") return;
  const sec = byId(L.sections, e.target.value), sel = f.querySelector('select[name="subject_id"]'); if (!sel) return;
  const keep = sel.value, subs = L.subjects.filter(s => !sec || s.course_id === sec.course_id).sort((a, b) => a.semester - b.semester || a.code.localeCompare(b.code));
  sel.innerHTML = `<option value="">Select…</option>` + subs.map(s => `<option value="${s.id}" ${s.id === keep ? "selected" : ""}>${esc(`${s.code} – ${s.name} (Sem ${s.semester})`)}</option>`).join("");
});

VIEWS.admin.allocations = () => {
  const dF = S.ui.alDept || "", yF = S.ui.alYear || "", qq = (S.ui.crudQ || "").toLowerCase();
  const all = L.allocations.map(a => ({ a, sec: byId(L.sections, a.section_id), sub: subjectOf(a) })).filter(x => x.sec && x.sub);
  const list = all.filter(x => (!dF || allocDept(x.a) === dF) && (!yF || String(x.sec.year) === yF) && (!qq || (x.sub.code + x.sub.name + staffName(x.a.faculty_id) + sectionLabel(x.sec)).toLowerCase().includes(qq)));
  const byDept = {}; list.forEach(x => (byDept[allocDept(x.a)] ||= []).push(x));
  const depts = Object.keys(byDept).sort((a, b) => (deptName(a) || "~").localeCompare(deptName(b) || "~"));
  const head = pageHead("Teaching allocation", "Which faculty member teaches which subject to which class. The same subject code can have a different staff member for each class.", `<button class="btn btn-ghost" data-act="al-xlsx">${icon("download", "sm")} Excel</button><button class="btn btn-ghost" data-act="al-multi">${icon("users", "sm")} One staff, many classes</button><button class="btn btn-primary" data-act="crud-new" data-kind="allocations">${icon("plus", "sm")} Add teaching allocation</button>`);
  const filters = `<div class="row" style="gap:8px;flex-wrap:wrap"><select class="input" data-ui="alDept" aria-label="Department" style="max-width:240px"><option value="">All departments</option>${deptOpts().map(([k, l]) => `<option value="${k}" ${dF === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select><select class="input" data-ui="alYear" aria-label="Year" style="max-width:140px"><option value="">All years</option>${[1, 2, 3, 4].map(y => `<option value="${y}" ${yF === String(y) ? "selected" : ""}>${ROMAN[y]} year</option>`).join("")}</select>${searchBox("Search subject, staff or class")}<span class="muted" style="align-self:center">${list.length} allocation${list.length === 1 ? "" : "s"}</span></div>`;
  const act = id => `<td class="r"><div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn-ghost btn-sm" data-act="crud-edit" data-kind="allocations" data-id="${id}">Edit</button><button class="btn btn-ghost btn-sm" data-act="crud-del" data-kind="allocations" data-id="${id}" aria-label="Delete">${icon("trash", "sm")}</button></div></td>`;
  const blocks = depts.map(d => {
    const bySub = {}; byDept[d].forEach(x => (bySub[x.sub.code] ||= []).push(x));
    const rows = Object.keys(bySub).sort().flatMap(code => { const xs = bySub[code].sort((p, q2) => p.sec.year - q2.sec.year || sectionLabel(p.sec).localeCompare(sectionLabel(q2.sec))), staff = [...new Set(xs.flatMap(x => [x.a.faculty_id, ...(x.a.co || [])].map(staffName)))];
      return [`<tr style="background:var(--bg-soft,rgba(120,140,170,.1))"><td colspan="4"><b class="mono">${esc(code)}</b> · ${esc(xs[0].sub.name)} <span class="muted">· ${staff.length} staff${staff.length > 1 ? " (" + esc(staff.join(", ")) + ")" : ""} · ${xs.length} class${xs.length === 1 ? "" : "es"}</span></td></tr>`,
        ...xs.map(x => `<tr><td class="mono">${esc(code)}</td><td>${esc(sectionLabel(x.sec))}<div class="faint" style="font-size:.74rem">Sem ${x.sub.semester} · ${esc(x.sub.subject_type)}</div></td><td><b>${esc(allocStaff(x.a))}</b></td>${act(x.a.id)}</tr>`)]; });
    return `<section class="card stack"><h3 style="margin:0">${esc(deptName(d) || "No department")}</h3>${table(["Code", "Class", "Staff", ""], rows)}</section>`;
  }).join("");
  return `${head}<section class="card stack">${filters}</section>${blocks || `<section class="card">${empty(all.length ? "No allocations match." : (L.sections.length && L.subjects.length && teacherOpts().length ? "No allocations yet." : "Add classes, subjects and faculty first."))}</section>`}`;
};
ACT["al-xlsx"] = () => {
  const rows = L.allocations.map(a => ({ a, sec: byId(L.sections, a.section_id), sub: subjectOf(a) })).filter(x => x.sec && x.sub), byDept = {};
  rows.forEach(x => (byDept[allocDept(x.a)] ||= []).push(x));
  const sheets = Object.keys(byDept).sort().map(d => ({ name: byId(L.departments, d)?.code || "Other", aoa: [["Subject code", "Subject", "Course", "Sem", "Class", "Staff"], ...byDept[d].sort((p, q2) => p.sub.code.localeCompare(q2.sub.code) || sectionLabel(p.sec).localeCompare(sectionLabel(q2.sec))).map(x => [x.sub.code, x.sub.name, courseOf(x.sec)?.code || "", x.sub.semester, sectionLabel(x.sec), allocStaff(x.a)])] }));
  if (!sheets.length) { toast("Nothing to export yet.", "info"); return; }
  saveXlsxSheets(`teaching-allocation-${TODAY}.xlsx`, sheets);
};

/* ---------- multi-sheet Excel ---------- */
function saveXlsxSheets(name, sheets) {
  if (!XL_OK()) { const hd = sheets[0].aoa[0]; downloadText(name.replace(/\.xlsx$/, ".csv"), toCSV([["Department", ...hd], ...sheets.flatMap(s => s.aoa.slice(1).map(r => [s.name, ...r]))])); return; }
  const wb = XLSX.utils.book_new(), used = new Set();
  sheets.forEach(s => { let n = String(s.name || "Sheet").replace(/[\[\]:*?\/\\]/g, " ").trim().slice(0, 31) || "Sheet", k = 2; while (used.has(n.toLowerCase())) n = n.slice(0, 28) + " " + k++; used.add(n.toLowerCase());
    const ws = XLSX.utils.aoa_to_sheet(s.aoa.map(r => r.map(xlSafe))); ws["!cols"] = s.aoa[0].map((h, i) => ({ wch: Math.min(40, Math.max(String(h).length, ...s.aoa.slice(1, 60).map(r => String(r[i] ?? "").length)) + 2) })); XLSX.utils.book_append_sheet(wb, ws, n); });
  XLSX.writeFile(wb, name);
}

/* ---------- department-wise login sheet ---------- */
const personDept = p => { if (p.role === "student") return depOfCourse(courseOf(byId(L.sections, p.sec))); return L.staff.find(x => x.id === p.id)?.department_id || ""; };
const ROLE_ORDER = { hod: 0, faculty: 1, student: 2 };
function loginSheets(items, withPw) {
  const byDept = {}; items.forEach(x => (byDept[personDept(x) || ""] ||= []).push(x));
  return Object.keys(byDept).sort((a, b) => (deptName(a) || "~").localeCompare(deptName(b) || "~")).map(d => ({ name: byId(L.departments, d)?.code || deptName(d) || "No department",
    aoa: [["Role", "Name", "ID (Register No. / Employee ID)", "Class", "Email (login)", ...(withPw ? ["Password"] : [])],
      ...byDept[d].sort((a, b) => (ROLE_ORDER[a.role] ?? 9) - (ROLE_ORDER[b.role] ?? 9) || (a.where || "").localeCompare(b.where || "") || String(a.idno).localeCompare(String(b.idno)) || a.name.localeCompare(b.name))
        .map(x => [ROLE_LABEL[x.role] || x.role, x.name, x.idno || "", x.role === "student" ? x.where || "" : "", x.email, ...(withPw ? [x.ok === false ? "FAILED: " + (x.error || "") : x.password || ""] : [])])] }));
}
const _pwv = VIEWS.admin.passwords;
VIEWS.admin.passwords = () => {
  const html = _pwv(), dF = S.ui.lxDept || "", mode = S.ui.lxMode || "none", pre = S.ui.pwPrefix ?? "Tcas@";
  const card2 = `<section class="card stack"><div><h3 style="margin:0">${icon("download")} Export logins, department-wise (Excel)</h3><span class="muted" style="font-size:.84rem">One sheet for each department with its HOD, faculty and students (students grouped by class).</span></div>
    <div class="form-grid"><div class="field"><label for="lx-d">Department</label><select class="input" id="lx-d" data-ui="lxDept"><option value="">All departments (one sheet each)</option>${deptOpts().map(([k, l]) => `<option value="${k}" ${dF === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
    <div class="field"><label>Include</label><div class="row" style="gap:14px"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="lx-hod" checked> HOD</label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="lx-fac" checked> Faculty</label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="lx-stu" checked> Students</label></div></div>
    <div class="field full"><label for="lx-m">Password column</label><select class="input" id="lx-m" data-ui="lxMode"><option value="none" ${mode === "none" ? "selected" : ""}>Leave out (passwords are stored encrypted and cannot be shown)</option><option value="pattern" ${mode === "pattern" ? "selected" : ""}>Set new passwords: prefix + Register No. / Employee ID</option><option value="random" ${mode === "random" ? "selected" : ""}>Set new random passwords, a different one for each person</option></select></div>
    ${mode === "pattern" ? `<div class="field"><label for="lx-pre">Prefix</label><input class="input" id="lx-pre" value="${esc(pre)}" maxlength="20" data-ui="pwPrefix"></div>` : ""}</div>
    ${mode === "none" ? "" : `<div class="alert warn">${icon("alert")}<div><p>This <b>replaces the current password</b> of everyone in the sheet. Do it when you are ready to hand out the new logins.</p></div></div>`}
    <div class="row" style="justify-content:flex-end"><button class="btn btn-primary" data-act="lx-export">${icon("download", "sm")} Download Excel</button></div></section>`;
  return html.replace('<div class="grid g2">', card2 + '<div class="grid g2">');
};
ACT["lx-export"] = async () => {
  const dF = S.ui.lxDept || "", mode = S.ui.lxMode || "none", hod = $("#lx-hod")?.checked, fac = $("#lx-fac")?.checked, stu = $("#lx-stu")?.checked, prefix = $("#lx-pre")?.value ?? (S.ui.pwPrefix ?? "Tcas@");
  const list = pwTargets("all").filter(p => p.active && p.role !== "admin" && ((p.role === "hod" && hod) || (p.role === "faculty" && fac) || (p.role === "student" && stu)) && (!dF || personDept(p) === dF));
  if (!list.length) { toast("No one matches that choice.", "info"); return; }
  if (mode === "none") { saveXlsxSheets(`logins-${TODAY}.xlsx`, loginSheets(list, false)); toast(`${list.length} people exported`, "ok"); return; }
  const items = list.map(p => ({ ...p, person_id: p.id, password: mode === "random" ? strongPw() : prefix + (p.idno || p.email.split("@")[0]) }));
  if (items.some(x => x.password.length < 8)) { toast("Some passwords would be shorter than 8 characters. Use a longer prefix.", "bad"); return; }
  confirmBox(`Set new passwords for ${items.length} people?`, "Their current passwords are replaced, then the Excel is downloaded with the new ones.", "Set passwords and download", async () => {
    const res = await setPasswords(items, (d, tt) => progress(d, tt, "Setting passwords"));
    const out = items.map((x, i) => ({ ...x, ...res[i] })); S.data.pwResult = { items: out, ok: out.filter(x => x.ok).length };
    saveXlsxSheets(`logins-${TODAY}.xlsx`, loginSheets(out, true)); toast(`${S.data.pwResult.ok} passwords set. Excel downloaded - it holds passwords, so delete it after handing out the logins.`, S.data.pwResult.ok === out.length ? "ok" : "info");
    const keep = S.data.pwResult; S.data.students = null; await refresh(); S.data.pwResult = keep; await loadLookups(); rerender();
  }, true);
};
/* the sheet after a bulk set is department-wise too */
ACT["pw-sheet"] = () => { const R = S.data.pwResult; saveXlsxSheets(`login-sheet-${TODAY}.xlsx`, loginSheets(R.items, true)); };
/* ================= Student attendance reports: daily, weekly, monthly and overall, class by class ================= */
const SR_TYPES = [["daily", "Daily report (every date of the month, P / A)"], ["weekly", "Weekly"], ["monthly", "Monthly (with totals)"], ["overall", "Overall (total % of each student)"]];
const srIso = d => d.toISOString().slice(0, 10), srUtc = s => new Date(s + "T00:00:00Z");
const srWeek = s => { const d = srUtc(s), back = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - back); return Array.from({ length: 6 }, (_, i) => { const x = new Date(d); x.setUTCDate(d.getUTCDate() + i); return srIso(x); }); };
const srMonth = ym => { const [y, m] = ym.split("-").map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(); return Array.from({ length: n }, (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`); };
const srDay = s => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][srUtc(s).getUTCDay()] + " " + s.slice(8);
const srAtt = st => st === "present" || st === "on_duty";

function srCard(fixedDept) {
  const dep = fixedDept || S.ui.srDep || "", type = S.ui.srType || "daily", secs = L.sections.filter(s => (!dep || depOfCourse(courseOf(s)) === dep)).sort((a, b) => sectionLabel(a).localeCompare(sectionLabel(b)));
  const sec = secs.some(s => s.id === S.ui.srSec) ? S.ui.srSec : "";
  return `<section class="card stack"><div><h3 style="margin:0">${icon("download")} Student attendance reports (Excel)</h3><span class="muted" style="font-size:.84rem">One sheet for each class. Each student is shown P (present) or A (absent) for each date of the month (01/12/2026 style). HL marks a holiday, which is not counted as a working day (present when they attended at least half of that day's periods), with the percentage.</span></div>
  <div class="form-grid">
    ${fixedDept ? "" : `<div class="field"><label for="sr-d">Department</label><select class="input" id="sr-d" data-ui="srDep"><option value="">All departments</option>${deptOpts().map(([k, l]) => `<option value="${k}" ${dep === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`}
    <div class="field"><label for="sr-c">Class</label><select class="input" id="sr-c" data-ui="srSec"><option value="">All classes${dep ? " in this department" : ""} (${secs.length})</option>${secs.map(s => `<option value="${s.id}" ${s.id === sec ? "selected" : ""}>${esc(sectionLabel(s))}</option>`).join("")}</select></div>
    <div class="field"><label for="sr-t">Report</label><select class="input" id="sr-t" data-ui="srType">${SR_TYPES.map(([k, l]) => `<option value="${k}" ${k === type ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    ${type === "monthly" || type === "daily" ? `<div class="field"><label for="sr-m">Month</label><input class="input" type="month" id="sr-m" data-ui="srMonth" value="${esc(S.ui.srMonth || TODAY.slice(0, 7))}"></div>`
      : type === "overall" ? `<div class="field"><label>Period</label><span class="muted" style="padding-top:10px;display:block">From the first day recorded until today</span></div>`
      : `<div class="field"><label for="sr-dt">${type === "weekly" ? "Any date in the week (Mon–Sat)" : "Date"}</label><input class="input" type="date" id="sr-dt" data-ui="srDate" value="${esc(S.ui.srDate || TODAY)}" max="${TODAY}"></div>`}
  </div>
  <div class="row" style="justify-content:flex-end"><button class="btn btn-primary" data-act="sr-go">${icon("download", "sm")} Download Excel</button></div></section>`;
}

async function srFetch(secId, from, to) {
  const ids = L.allocations.filter(a => a.section_id === secId).map(a => a.id); if (!ids.length) return [];
  const out = []; for (let i = 0; i < ids.length; i += 40) out.push(...await fetchAll(() => { let r = sb.from("attendance").select("student_id,class_subject_id,date,period,status").in("class_subject_id", ids.slice(i, i + 40)); if (from) r = r.gte("date", from); if (to) r = r.lte("date", to); return r.order("date"); }));
  return out;
}
const srPc = (a, c) => (c ? Math.round(a / c * 1000) / 10 : "");

/* day-wise only: a student is Present for a day when they attended at least half of that day's periods */
const srDayStat = rs => { const c = rs.length; if (!c) return ""; return rs.filter(r => srAtt(r.status)).length * 2 >= c ? "P" : "A"; };
function srSheet(type, sec, roster, rows, ctx) {
  const by = {}; rows.forEach(r => ((by[r.student_id] ||= {})[r.date] ||= []).push(r));
  const dept = depOfCourse(courseOf(sec)), stHol = d => hdFor(d, dept, "students");
  const stats = s => Object.entries(by[s.id] || {}).filter(([d]) => !stHol(d)).map(([, v]) => srDayStat(v)), cnt = s => { const st = stats(s), p = st.filter(x => x === "P").length, a = st.filter(x => x === "A").length; return [p, a, p + a, srPc(p, p + a)]; };
  if (type === "weekly" || type === "monthly" || type === "daily") {
    const days = ctx.days;
    return [["Reg No.", "Name", ...days.map(d => type === "weekly" ? srDay(d) : type === "daily" ? d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4) : d.slice(8)), "Days present", "Days absent", "Working days", type === "weekly" ? "Week %" : "Month %"], ...roster.map(s => { const [p, a, w, pp] = cnt(s); return [s.reg, s.name, ...days.map(d => stHol(d) ? "HL" : srDayStat((by[s.id] || {})[d] || [])), p, a, w, pp]; })];
  }
  const mn = minAtt();
  return [["Reg No.", "Name", "Days present", "Days absent", "Working days", "Total %", "Status"], ...roster.map(s => { const [p, a, w, pp] = cnt(s); return [s.reg, s.name, p, a, w, pp, !w ? "No data" : pp < mn ? `Below ${mn}%` : "OK"]; })];
}

ACT["sr-go"] = async () => {
  const hodDept = S.me.role === "hod" ? S.me.department_id : "", dep = hodDept || S.ui.srDep || "", type = S.ui.srType || "daily";
  let secs = L.sections.filter(s => !dep || depOfCourse(courseOf(s)) === dep); if (S.ui.srSec && secs.some(s => s.id === S.ui.srSec)) secs = secs.filter(s => s.id === S.ui.srSec);
  if (!secs.length) { toast("No classes to report on.", "info"); return; }
  secs.sort((a, b) => sectionLabel(a).localeCompare(sectionLabel(b)));
  let from = "", to = "", days = [], label = "";
  if (type === "weekly") { days = srWeek(S.ui.srDate || TODAY); from = days[0]; to = days[5]; label = `week-${from}`; }
  else if (type === "monthly" || type === "daily") { const ym = S.ui.srMonth || TODAY.slice(0, 7); days = srMonth(ym); from = days[0]; to = days[days.length - 1]; label = ym; }
  else { to = TODAY; label = TODAY; }
  toast(`Preparing ${secs.length} class${secs.length === 1 ? "" : "es"}…`, "info");
  const sheets = [], summary = []; let any = 0;
  try {
    for (const sec of secs) {
      const [ro, rows] = await Promise.all([roster(sec.id), srFetch(sec.id, from, to)]); any += rows.length;
      const aoa = srSheet(type, sec, ro, rows, { days, day: from }); sheets.push({ name: sectionLabel(sec), aoa });
      if (type !== "overall") { const body = aoa.slice(1), pi = aoa[0].length - 1, ps = body.map(r => r[pi]).filter(x => x !== ""); summary.push([sectionLabel(sec), body.length, ps.length ? Math.round(ps.reduce((t, x) => t + x, 0) / ps.length * 10) / 10 : "", body.filter(r => typeof r[pi] === "number" && r[pi] < minAtt()).length]); }
      else { const body = aoa.slice(1), pi = aoa[0].length - 2, ps = body.map(r => r[pi]).filter(x => x !== ""); summary.push([sectionLabel(sec), body.length, ps.length ? Math.round(ps.reduce((t, x) => t + x, 0) / ps.length * 10) / 10 : "", body.filter(r => typeof r[pi] === "number" && r[pi] < minAtt()).length]); }
    }
  } catch (e) { toast(errMsg(e), "bad"); return; }
  if (!any) { toast("No attendance has been recorded for that choice.", "info"); return; }
  if (summary.length > 1) sheets.unshift({ name: "Summary", aoa: [["Class", "Students", "Average %", `Below ${minAtt()}%`], ...summary] });
  saveXlsxSheets(`student-attendance-${type}-${label}.xlsx`, sheets); toast("Report downloaded", "ok");
};

/* admin and office users with the Class attendance page */
{ const _av = VIEWS.admin.attendance; VIEWS.admin.attendance = () => _av() + srCard(""); }
/* HOD: a page for the department's own classes */
VIEWS.hod.attreports = () => `${pageHead("Attendance reports", "Download daily, weekly, monthly and overall attendance of your department's students, class by class.")}${srCard(S.me.department_id)}`;
LOAD.hod.attreports = async () => {};
NAV.hod[0][1].push(["attreports", "Attendance Reports", "download"]);
/* ================= Whole-software backup and restore (admin only) ================= */
/* dependency order: parents before children. Secrets, push subscriptions, live sessions and the login log are never included. */
const BK_TABLES = ["departments", "people", "courses", "class_sections", "subjects", "class_subjects", "faculty_profiles", "student_profiles", "settings", "holidays", "department_holidays", "staff_day_hours", "exam_halls", "events", "exams", "timetables", "day_orders", "announcements", "assignments", "assignment_submissions", "attendance", "internal_marks", "fee_records", "leave_requests", "library_books", "library_issues", "lab_items", "lab_logs", "staff_att_requests", "staff_attendance", "staff_leaves", "student_requests", "study_materials", "event_registrations", "alerts"];
const BK_PK = { faculty_profiles: "person_id", student_profiles: "person_id", day_orders: "date" };
const BK_KEEP = ["people", "departments", "settings"]; /* never deleted by "remove newer records" */
const bkPk = t => BK_PK[t] || "id";
const BK = { data: null, name: "" };

async function bkCollect(onStep) {
  const tables = {}, failed = [];
  for (const t of BK_TABLES) {
    onStep?.(t);
    try { tables[t] = await fetchAll(() => sb.from(t).select("*").order(bkPk(t))); } catch (e) { failed.push(`${t}: ${errMsg(e)}`); }
  }
  return { tables, failed };
}

function bkView() {
  const d = BK.data, n = d ? Object.values(d.tables || {}).reduce((t, r) => t + r.length, 0) : 0;
  return `${pageHead("Backup & Restore", "Save a copy of all the college data to a file, and bring it back later if something goes wrong. Only the admin can use this page.")}
  <section class="card stack"><div><h3 style="margin:0">${icon("download")} Take a backup</h3><span class="muted" style="font-size:.84rem">Downloads one file with everything in the software: departments, staff, students, classes, subjects, timetables, attendance (student and staff), marks, fees, exams, library, lab, requests and settings.</span></div>
    <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px"><span id="bk-status" class="muted">Ready.</span><button class="btn btn-primary" data-act="bk-make">${icon("download", "sm")} Download full backup</button></div>
    <div class="muted" style="font-size:.82rem">Not included, for safety: sign-in passwords and accounts (these stay with the login system, so every person keeps the same password), uploaded photos and videos, and the secret keys of the system. Keep the backup file private, it holds personal details.</div></section>
  <section class="card stack"><div><h3 style="margin:0">${icon("download")} Restore a backup</h3><span class="muted" style="font-size:.84rem">Choose a backup file made by this page. Records in the file are added back, and records that still exist are set to the saved values.</span></div>
    <div class="field"><label for="bk-file">Backup file (.json)</label><input class="input" type="file" id="bk-file" accept=".json,application/json"></div>
    ${d ? `<div class="stack"><div><b>${esc(BK.name)}</b> <span class="muted">· made ${esc(String(d.created_at || "").replace("T", " ").slice(0, 16))} · ${n} records</span></div>
      ${table(["Table", ">Records"], Object.entries(d.tables).filter(([, r]) => r.length).map(([t, r]) => [esc(t.replace(/_/g, " ")), String(r.length)]), "Empty backup")}
      <label class="check"><input type="checkbox" id="bk-del"> Also delete records that were added after this backup (not people, departments or settings)</label>
      <div class="field"><label for="bk-type">Type <b>RESTORE</b> to confirm</label><input class="input" id="bk-type" autocomplete="off" placeholder="RESTORE"></div>
      <div class="row" style="justify-content:flex-end"><button class="btn btn-danger" data-act="bk-restore">Restore now</button></div></div>` : ""}
    <div class="muted" style="font-size:.82rem">Restoring changes live data. Take a fresh backup first if unsure. Your own sign-in row is never changed.</div></section>`;
}
VIEWS.admin.backup = bkView; LOAD.admin.backup = async () => {};
NAV.admin.find(g => /people|system/i.test(g[0]))[1].push(["backup", "Backup & Restore", "download"]);

ACT["bk-make"] = async btn => {
  const done = await busyBtn(btn), st = $("#bk-status");
  try {
    const { tables, failed } = await bkCollect(t => { if (st) st.textContent = `Reading ${t.replace(/_/g, " ")}…`; });
    if (failed.length) { toast("Backup stopped, some data could not be read: " + failed[0], "bad"); if (st) st.textContent = "Failed."; return; }
    const out = { app: "Tagore Connect backup", version: 1, created_at: new Date().toISOString(), tables };
    const n = Object.values(tables).reduce((t, r) => t + r.length, 0);
    downloadText(`tagore-connect-backup-${TODAY}.json`, JSON.stringify(out), "application/json");
    if (st) st.textContent = `Backup saved: ${n} records.`; toast("Backup downloaded", "ok");
  } catch (e) { toast(errMsg(e), "bad"); } finally { done(); }
};

document.addEventListener("change", async e => {
  if (e.target.id !== "bk-file") return; const f = e.target.files?.[0]; if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    if (j.app !== "Tagore Connect backup" || !j.tables || typeof j.tables !== "object") throw new Error("This is not a Tagore Connect backup file.");
    BK.data = j; BK.name = f.name; rerender();
  } catch (err) { BK.data = null; toast(err.message || "Could not read that file.", "bad"); }
});

async function bkUpsert(t, rows, log) {
  const pk = bkPk(t); let ok = 0;
  for (let i = 0; i < rows.length; i += 300) {
    const part = rows.slice(i, i + 300);
    try { await q(sb.from(t).upsert(part, { onConflict: pk })); ok += part.length; }
    catch (e) { for (const r of part) { try { await q(sb.from(t).upsert([r], { onConflict: pk })); ok++; } catch (e2) { log.failed++; log.first ||= `${t}: ${errMsg(e2)}`; } } }
  }
  return ok;
}

ACT["bk-restore"] = async btn => {
  const d = BK.data; if (!d) return;
  if (($("#bk-type")?.value || "").trim() !== "RESTORE") { toast("Type RESTORE in the box to confirm.", "info"); return; }
  const wipe = !!$("#bk-del")?.checked, me = S.me.id, log = { failed: 0, first: "", done: 0, removed: 0 }, done = await busyBtn(btn);
  try {
    const rows = t => d.tables[t] || [];
    for (const t of BK_TABLES) {
      let r = rows(t); if (!r.length) continue;
      toast(`Restoring ${t.replace(/_/g, " ")}…`, "info");
      if (t === "departments") r = r.map(x => ({ ...x, hod_id: null }));
      if (t === "people") r = r.filter(x => x.id !== me).map(x => ({ ...x, linked_person_id: null }));
      log.done += await bkUpsert(t, r, log);
    }
    /* second pass: department heads and linked people, now that every person exists */
    const heads = rows("departments").filter(x => x.hod_id); if (heads.length) await bkUpsert("departments", heads, log);
    const links = rows("people").filter(x => x.linked_person_id && x.id !== me); if (links.length) await bkUpsert("people", links, log);
    if (wipe) for (const t of [...BK_TABLES].reverse()) {
      if (BK_KEEP.includes(t) || !d.tables[t]) continue;
      const pk = bkPk(t), keep = new Set(rows(t).map(x => String(x[pk])));
      let cur; try { cur = await fetchAll(() => sb.from(t).select(pk).order(pk)); } catch { continue; }
      const extra = cur.map(x => x[pk]).filter(v => !keep.has(String(v)));
      for (let i = 0; i < extra.length; i += 100) { try { await q(sb.from(t).delete().in(pk, extra.slice(i, i + 100))); log.removed += Math.min(100, extra.length - i); } catch (e) { log.failed++; log.first ||= `${t}: ${errMsg(e)}`; } }
    }
    toast(`Restore finished: ${log.done} records restored${wipe ? `, ${log.removed} newer records removed` : ""}${log.failed ? `, ${log.failed} could not be restored (${log.first})` : ""}.`, log.failed ? "info" : "ok");
    BK.data = null; await refresh();
  } catch (e) { toast(errMsg(e), "bad"); } finally { done(); }
};
/* ================= Holidays: one list used by student attendance, staff attendance and day orders ================= */
const loadDeptHol = async () => { L.deptHol = await q(sb.from("department_holidays").select("*").order("on_date")).catch(() => L.deptHol || []); };
{ const _ll = loadLookups; loadLookups = async () => { await Promise.all([_ll(), loadDeptHol()]); }; }
const HD_AUD = { both: "Staff and students", staff: "Staff only", students: "Students only" };
VIEWS.admin.holidays = () => {
  const yr = S.ui.hdYear || TODAY.slice(0, 4), col = L.holidays || [], legacy = (S.settings?.holidays || []).filter(d => d.startsWith(yr) && !col.some(r => r.on_date === d));
  const rows = [...col.map(h => ({ ...h, id: "", audience: "both", department_id: null })), ...(L.deptHol || []), ...legacy.map(d => ({ on_date: d, name: "Holiday (from College Settings)", audience: "both", legacy: true }))].filter(h => h.on_date.startsWith(yr)).sort((x, y) => x.on_date.localeCompare(y.on_date));
  const dow = d => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][parseISO(d).getDay()];
  return `${pageHead("Holidays", "Give a holiday to all departments or only some, for staff, students or both. It shows as HL in attendance. Only a holiday for all departments, staff and students, changes the day order.")}
  <section class="card stack"><h3 style="margin:0">${icon("calendar")} Add holiday</h3>
    <form id="hol-form" data-form="holiday" novalidate class="form-grid">${fld({ n: "from", l: "From date", type: "date", req: true })}${fld({ n: "to", l: "To date (optional)", type: "date", hint: "For several days in a row, such as Pongal week." })}${fld({ n: "name", l: "Holiday name", req: true, ph: "e.g. Deepavali", full: true })}
      <div class="field full"><label for="hol-aud">Holiday for</label><select class="input" id="hol-aud" name="audience">${Object.entries(HD_AUD).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div>
      <div class="field full"><label>Departments</label><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px">
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-hol-all checked> <b>All departments</b></label>
        ${deptOpts().map(([k, l]) => `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-hol-dept value="${k}"> ${esc(l)}</label>`).join("")}</div>
        <span class="hint">For only some departments, tick those departments.</span></div>
      <div class="full row" style="justify-content:flex-end"><button class="btn btn-primary" type="submit" data-busy="Saving…">${icon("plus", "sm")} Add</button></div></form></section>
  <section class="card stack"><div class="row between"><h3 style="margin:0">Holidays in ${esc(yr)} <span class="muted">· ${rows.length}</span></h3><select class="input" data-ui="hdYear" aria-label="Year" style="max-width:120px">${[-1, 0, 1].map(o => { const y = String(Number(TODAY.slice(0, 4)) + o); return `<option ${y === yr ? "selected" : ""}>${y}</option>`; }).join("")}</select></div>
  ${table(["Date", "Day", "Holiday", "Department", "For", ""], rows.map(h => `<tr><td class="num"><b>${fmtDate(h.on_date)}</b></td><td>${dow(h.on_date)}</td><td>${esc(h.name)}</td><td>${h.department_id ? esc(deptName(h.department_id)) : "All departments"}</td><td>${HD_AUD[h.audience]}</td><td class="r">${h.legacy ? "" : `<button class="btn btn-ghost btn-sm" data-act="hol-del" data-d="${h.on_date}" data-id="${h.id}" aria-label="Remove">${icon("trash", "sm")} Remove</button>`}</td></tr>`), "No holidays added for this year.")}</section>`;
};
document.addEventListener("change", e => {
  const t = e.target, f = t.closest?.("#hol-form"); if (!f) return; const all = f.querySelector("[data-hol-all]"), ds = [...f.querySelectorAll("[data-hol-dept]")];
  if (t === all && all.checked) ds.forEach(x => (x.checked = false)); else if (t.matches("[data-hol-dept]")) all.checked = !ds.some(x => x.checked);
});
LOAD.admin.holidays = async () => { await Promise.all([(async () => { L.holidays = await q(sb.from("holidays").select("*").order("on_date")).catch(() => []); })(), loadDeptHol()]); };
FORM.holiday = async (v, btn) => {
  const to = v.to || v.from; if (to < v.from) throw new Error("The last date cannot be before the first date.");
  const f = document.getElementById("hol-form"), all = f.querySelector("[data-hol-all]").checked, depts = all ? [null] : [...f.querySelectorAll("[data-hol-dept]:checked")].map(x => x.value), aud = f.elements.audience.value;
  if (!depts.length) throw new Error("Tick All departments, or at least one department.");
  const dates = []; for (let d = v.from; d <= to; d = addDays(d, 1)) { dates.push(d); if (dates.length > 60) throw new Error("A holiday can cover at most 60 days at a time."); }
  const name = v.name.trim(), done = await busyBtn(btn);
  try {
    if (all && aud === "both") await q(sb.from("holidays").upsert(dates.map(on_date => ({ on_date, name })), { onConflict: "on_date" }));
    else await q(sb.from("department_holidays").upsert(dates.flatMap(on_date => depts.map(department_id => ({ on_date, department_id, name, audience: aud }))), { onConflict: "on_date,department_id,audience" }));
    await LOAD.admin.holidays();
  } finally { done(); }
  toast("Holiday saved", "ok"); S.ui.hdYear = v.from.slice(0, 4); rerender();
};
ACT["hol-del"] = t => confirmBox("Remove this holiday?", `${fmtDate(t.dataset.d)} will count as a working day again.`, "Remove", async () => {
  if (t.dataset.id) await q(sb.from("department_holidays").delete().eq("id", t.dataset.id)); else await q(sb.from("holidays").delete().eq("on_date", t.dataset.d));
  await LOAD.admin.holidays(); toast("Holiday removed", "info"); rerender();
});
NAV.admin.find(g => /academic/i.test(g[0]))[1].push(["holidays", "Holidays", "calendar"]);
/* ================= Phone layout: label every table cell so a table can show as cards on small screens ================= */
{
  let queued = false;
  const cardify = () => {
    queued = false;
    document.querySelectorAll(".tbl-wrap > table:not([data-cards])").forEach(t => {
      t.dataset.cards = "1";
      if (t.classList.contains("tt-grid") || t.querySelector("tbody input,tbody select,tbody textarea") || t.querySelectorAll("thead th").length > 12) return;
      const heads = [...t.querySelectorAll("thead th")].map(h => h.textContent.trim());
      t.querySelectorAll("tbody tr").forEach(tr => [...tr.children].forEach((td, i) => { if (td.tagName === "TD") td.dataset.label = heads[i] || ""; }));
      t.querySelectorAll("tbody td").forEach(td => { const x = td.textContent.trim(); const act = !!td.querySelector("button,input,select,a.btn"); td.classList.toggle("c-nil", (x === "" || x === "–" || x === "-") && !act); if (!act && td.children.length + td.childNodes.length && !td.querySelector(":scope > .cv")) { const w = document.createElement("span"); w.className = "cv"; while (td.firstChild) w.appendChild(td.firstChild); td.appendChild(w); } });
      const r0 = t.querySelector("tbody tr"), c0 = r0?.children[0]?.textContent.trim() || "", c1 = r0?.children[1]?.textContent.trim() || "";
      if (r0 && /^[A-Za-z0-9][A-Za-z0-9\-\/\.]{2,17}$/.test(c0) && /[A-Za-z]{3}/.test(c1) && c1 !== c0) t.parentElement.classList.add("t2");
      t.parentElement.classList.add("cards");
    });
  };
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(cardify); } }).observe(document.body, { childList: true, subtree: true });
}
/* ================= Library and Lab & Stores pages, and job-title presets for office users ================= */
const OFFICE_PRESETS = [
  ["Office staff", { staff_attendance: "view" }], ["Accounts", { fees: "manage" }], ["Librarian", { library: "manage" }],
  ["Lab in-charge", { lab: "manage" }], ["Stores", { lab: "manage" }], ["Placement officer", {}], ["Class in-charge", {}],
];
OFFICE_MODULES.push(
  { key: "library", label: "Library", desc: "See books and who has them. Full access can add books, issue and take back.", pages: [["library", "Library", "book"]] },
  { key: "lab", label: "Lab & Stores", desc: "See lab equipment and stock. Full access can add items and change stock.", pages: [["lab", "Lab & Stores", "layers"]] });
officeNav();
document.addEventListener("change", e => {
  if (!e.target.dataset?.titlesel) return;
  const pr = OFFICE_PRESETS.find(x => x[0] === e.target.value); if (!pr) return;
  OFFICE_MODULES.forEach(m => { const v = pr[1][m.key] || "", c = document.querySelector(`input[name="perm_${m.key}"]`), f = document.querySelector(`input[name="permfull_${m.key}"]`); if (c) c.checked = !!v; if (f) { f.checked = v === "manage"; f.disabled = !v; } });
});
NAV.admin[NAV.admin.length - 1][1].push(["library", "Library", "book"], ["lab", "Lab & Stores", "layers"]);
NAV.student[2][1].push(["library", "Library", "book"]);
NAV.faculty[0][1].push(["library", "Library", "book"]);
NAV.hod[0][1].push(["library", "Library", "book"]);

const plusDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const daysLate = due => Math.max(0, Math.round((Date.parse(TODAY) - Date.parse(due)) / 864e5));
const LIB_FINE_PER_DAY = 1;

/* ---------- Library ---------- */
FETCH.libBooks = () => fetchAll(() => sb.from("library_books").select("*").order("title"));
FETCH.libIssues = () => fetchAll(() => sb.from("library_issues").select("*, book:library_books(title,accession_no), who:people!library_issues_borrower_id_fkey(full_name,role,student_profiles(register_no))").order("issued_on", { ascending: false }));
FETCH.myIssues = () => q(sb.from("library_issues").select("*, book:library_books(title,accession_no)").eq("borrower_id", S.me.id).order("issued_on", { ascending: false }).limit(100));
LOAD.admin.library = LOAD.office.library = () => need(["libBooks", "libIssues"]);
const libOut = () => (S.data.libIssues || []).filter(x => !x.returned_on);
const libView = () => {
  const mg = canManage("library"), tab = S.ui.libTab || "books", qq = (S.ui.crudQ || "").toLowerCase(), books = S.data.libBooks || [], iss = S.data.libIssues || [], out = libOut();
  const outBy = {}; out.forEach(x => (outBy[x.book_id] = (outBy[x.book_id] || 0) + 1));
  const overdue = out.filter(x => x.due_on < TODAY), copies = books.reduce((t, b) => t + b.copies, 0), f = S.ui.libSt || "out";
  const head = pageHead("Library", mg ? "Add books, issue them to students and staff, and take them back." : "Books and who has them (view only).", mg ? `<button class="btn btn-primary" data-act="lib-book">${icon("plus", "sm")} Add book</button>` : "");
  const stats = `<div class="grid g4">${stat("Titles", books.length, `${copies} copies`, "book", "")}${stat("On loan", out.length, "", "right", "")}${stat("Overdue", overdue.length, "", "alert", overdue.length ? "warn" : "ok")}${stat("Available copies", Math.max(0, copies - out.length), "", "ok", "ok")}</div>`;
  let body;
  if (tab === "books") {
    const list = books.filter(b => !qq || (b.title + (b.author || "") + b.accession_no + (b.category || "") + (b.isbn || "")).toLowerCase().includes(qq));
    body = `<div class="row between"><span></span>${searchBox("Search title, author or number")}</div>` + table(["No.", "Title", "Category · Shelf", ">Available", ""], list.slice(0, 300).map(b => { const av = b.copies - (outBy[b.id] || 0);
      return `<tr><td class="mono">${esc(b.accession_no)}</td><td><b>${esc(b.title)}</b><div class="faint" style="font-size:.74rem">${esc(b.author || "")}</div></td><td>${esc([b.category, b.shelf].filter(Boolean).join(" · "))}</td><td class="r num">${av} / ${b.copies}</td><td class="r">${mg ? `<div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn-primary btn-sm" data-act="lib-issue" data-id="${b.id}" ${av < 1 ? "disabled" : ""}>Issue</button><button class="btn btn-ghost btn-sm" data-act="lib-book" data-id="${b.id}">Edit</button><button class="btn btn-ghost btn-sm" data-act="lib-del" data-id="${b.id}" aria-label="Delete">${icon("trash", "sm")}</button></div>` : ""}</td></tr>`; }), "No books yet.");
  } else {
    const list = iss.filter(x => (f === "all" || (f === "out" ? !x.returned_on : f === "late" ? !x.returned_on && x.due_on < TODAY : !!x.returned_on)) && (!qq || ((x.book?.title || "") + (x.who?.full_name || "") + (one(x.who?.student_profiles)?.register_no || "")).toLowerCase().includes(qq)));
    body = `<div class="row between">${chips("libSt", [["out", "On loan"], ["late", "Overdue"], ["back", "Returned"], ["all", "All"]], f)}${searchBox("Search book or person")}</div>` + table(["Book", "Borrower", "Issued", "Due", "Status", ""], list.slice(0, 300).map(x => { const late = !x.returned_on && x.due_on < TODAY, w = x.who;
      return `<tr><td><b>${esc(x.book?.title || "")}</b><div class="faint mono" style="font-size:.74rem">${esc(x.book?.accession_no || "")}</div></td><td>${esc(w?.full_name || "")}<div class="faint mono" style="font-size:.74rem">${esc(one(w?.student_profiles)?.register_no || ROLE_LABEL[w?.role] || "")}</div></td><td class="num">${fmtDate(x.issued_on)}</td><td class="num">${fmtDate(x.due_on)}</td><td>${x.returned_on ? badge("Returned " + fmtShort(x.returned_on), "ok") + (Number(x.fine) ? `<div class="faint" style="font-size:.72rem">Fine ${inr(x.fine)}</div>` : "") : late ? badge(`Overdue ${daysLate(x.due_on)}d`, "bad") : badge("On loan", "info")}</td><td class="r">${mg && !x.returned_on ? `<button class="btn btn-primary btn-sm" data-act="lib-return" data-id="${x.id}">Take back</button>` : ""}</td></tr>`; }), "Nothing here.");
  }
  return `${head}${stats}<section class="card stack">${tabs("libTab", [["books", "Books"], ["issues", "Issued & returned"]], tab)}${body}</section>`;
};
VIEWS.admin.library = VIEWS.office.library = libView;
ACT["lib-book"] = t => { const b = t.dataset.id ? byId(S.data.libBooks, t.dataset.id) : {};
  openModal({ title: b.id ? "Edit book" : "Add book", wide: true, body: `<form id="lb-form" data-form="libbook" novalidate class="form-grid"><input type="hidden" name="id" value="${b.id || ""}">
    ${fld({ n: "accession_no", l: "Accession number", req: true, val: b.accession_no || "", hint: "Must be unique, e.g. B-0001." })}
    ${fld({ n: "title", l: "Title", req: true, val: b.title || "" })}
    ${fld({ n: "author", l: "Author", val: b.author || "" })}
    ${fld({ n: "category", l: "Category", val: b.category || "", ph: "e.g. Commerce, Computer Science" })}
    ${fld({ n: "isbn", l: "ISBN", val: b.isbn || "" })}
    ${fld({ n: "shelf", l: "Shelf", val: b.shelf || "" })}
    ${fld({ n: "copies", l: "Copies", type: "number", req: true, val: b.copies ?? 1, attrs: 'min="0" step="1"' })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="lb-form" data-busy="Saving…">Save</button>` }); };
FORM.libbook = async (v, btn) => {
  const row = { accession_no: v.accession_no.trim(), title: v.title.trim(), author: v.author || null, category: v.category || null, isbn: v.isbn || null, shelf: v.shelf || null, copies: Math.max(0, parseInt(v.copies, 10) || 0) };
  const done = await busyBtn(btn);
  try { await q(v.id ? sb.from("library_books").update(row).eq("id", v.id) : sb.from("library_books").insert(row)); }
  catch (e) { if (/duplicate|unique/i.test(errMsg(e))) throw new Error("That accession number is already used."); throw e; } finally { done(); }
  closeModal(); toast("Book saved", "ok"); await refresh();
};
ACT["lib-del"] = t => { const b = byId(S.data.libBooks, t.dataset.id); if (!b) return;
  confirmBox(`Delete “${esc(b.title)}”?`, "Its issue history is deleted with it.", "Delete", async () => { await q(sb.from("library_books").delete().eq("id", b.id)); toast("Book deleted", "info"); await refresh(); }, true); };
ACT["lib-issue"] = t => { const b = byId(S.data.libBooks, t.dataset.id); if (!b) return;
  openModal({ title: "Issue book", body: `<form id="li-form" data-form="libissue" novalidate class="stack"><input type="hidden" name="book_id" value="${b.id}">
    <p style="margin:0"><b>${esc(b.title)}</b><br><span class="muted mono">${esc(b.accession_no)}</span></p>
    ${fld({ n: "who", l: "Register number (student) or email (staff)", req: true })}
    ${fld({ n: "due_on", l: "Due on", type: "date", req: true, val: plusDays(TODAY, 14) })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="li-form" data-busy="Issuing…">Issue</button>` }); };
FORM.libissue = async (v, btn) => {
  const key = v.who.trim(), done = await busyBtn(btn);
  try {
    const bk = byId(S.data.libBooks, v.book_id), taken = libOut().filter(x => x.book_id === v.book_id).length;
    if (!bk || bk.copies - taken < 1) throw new Error("No copy of this book is free.");
    let pid = null;
    const sp = await q(sb.from("student_profiles").select("person_id").ilike("register_no", likeEsc(key)));
    if (sp.length) pid = sp[0].person_id;
    else { const pp = await q(sb.from("people").select("id").ilike("email", likeEsc(key.toLowerCase()))); if (pp.length) pid = pp[0].id; }
    if (!pid) throw new Error("No student or staff member found for that register number or email.");
    if (v.due_on < TODAY) throw new Error("The due date cannot be in the past.");
    await q(sb.from("library_issues").insert({ book_id: v.book_id, borrower_id: pid, issued_on: TODAY, due_on: v.due_on }));
  } finally { done(); }
  closeModal(); toast("Book issued", "ok"); await refresh();
};
ACT["lib-return"] = t => { const x = (S.data.libIssues || []).find(i => i.id === t.dataset.id); if (!x) return; const fine = daysLate(x.due_on) * LIB_FINE_PER_DAY;
  openModal({ title: "Take back book", body: `<form id="lr-form" data-form="libreturn" novalidate class="stack"><input type="hidden" name="id" value="${x.id}">
    <p style="margin:0"><b>${esc(x.book?.title || "")}</b><br><span class="muted">${esc(x.who?.full_name || "")} · due ${fmtDate(x.due_on)}${fine ? ` · ${daysLate(x.due_on)} days late` : ""}</span></p>
    ${fld({ n: "fine", l: "Fine (₹)", type: "number", val: fine, hint: `Worked out at ₹${LIB_FINE_PER_DAY} per day late. Change it if needed.`, attrs: 'min="0" step="0.5"' })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="lr-form" data-busy="Saving…">Mark returned</button>` }); };
FORM.libreturn = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.from("library_issues").update({ returned_on: TODAY, fine: Math.max(0, Number(v.fine) || 0) }).eq("id", v.id)); } finally { done(); } closeModal(); toast("Returned", "ok"); await refresh(); };

/* Everyone else: the catalogue and their own books */
const libPublic = () => {
  const qq = (S.ui.crudQ || "").toLowerCase(), books = (S.data.libBooks || []).filter(b => !qq || (b.title + (b.author || "") + b.accession_no + (b.category || "")).toLowerCase().includes(qq)), mine = S.data.myIssues || [], now = mine.filter(x => !x.returned_on);
  return `${pageHead("Library", "Search the library and see the books you have borrowed.")}
  <section class="card stack"><h3 style="margin:0">My books</h3>${table(["Book", "Issued", "Due", "Status"], mine.slice(0, 50).map(x => { const late = !x.returned_on && x.due_on < TODAY; return `<tr><td><b>${esc(x.book?.title || "")}</b></td><td class="num">${fmtDate(x.issued_on)}</td><td class="num">${fmtDate(x.due_on)}</td><td>${x.returned_on ? badge("Returned", "ok") : late ? badge(`Overdue ${daysLate(x.due_on)}d`, "bad") : badge("With you", "info")}</td></tr>`; }), "You have not borrowed any books.")}</section>
  <section class="card stack"><div class="row between"><h3 style="margin:0">Catalogue</h3>${searchBox("Search title, author or subject")}</div>${table(["No.", "Title", "Category · Shelf"], books.slice(0, 150).map(b => `<tr><td class="mono">${esc(b.accession_no)}</td><td><b>${esc(b.title)}</b><div class="faint" style="font-size:.74rem">${esc(b.author || "")}</div></td><td>${esc([b.category, b.shelf].filter(Boolean).join(" · "))}</td></tr>`), "No books found.")}${books.length > 150 ? `<p class="faint">Showing the first 150. Search to narrow it down.</p>` : ""}</section>`;
};
["student", "faculty", "hod"].forEach(r => { LOAD[r].library = () => need(["libBooks", "myIssues"]); VIEWS[r].library = libPublic; });

/* ---------- Lab & Stores ---------- */
FETCH.labItems = () => fetchAll(() => sb.from("lab_items").select("*").order("lab_name").order("item"));
FETCH.labLogs = () => q(sb.from("lab_logs").select("*, item:lab_items(item,lab_name), by:people!lab_logs_by_person_fkey(full_name)").order("created_at", { ascending: false }).limit(200));
LOAD.admin.lab = LOAD.office.lab = () => need(["labItems", "labLogs"]);
const LAB_COND = ["Good", "Needs repair", "Out of service"];
VIEWS.admin.lab = VIEWS.office.lab = () => {
  const mg = canManage("lab"), tab = S.ui.labTab || "items", qq = (S.ui.crudQ || "").toLowerCase(), all = S.data.labItems || [], labs = [...new Set(all.map(x => x.lab_name))], lf = S.ui.labF || "all";
  const low = all.filter(x => x.min_qty > 0 && x.qty <= x.min_qty), bad = all.filter(x => x.condition && x.condition !== "Good");
  const list = all.filter(x => (lf === "all" || x.lab_name === lf) && (!qq || (x.item + x.lab_name + (x.location || "")).toLowerCase().includes(qq)));
  const head = pageHead("Lab & Stores", mg ? "Keep the register of lab equipment and stock, and record every change." : "Lab equipment and stock (view only).", mg ? `<button class="btn btn-primary" data-act="lab-item">${icon("plus", "sm")} Add item</button>` : "");
  const stats = `<div class="grid g4">${stat("Items", all.length, "", "layers", "")}${stat("Labs / stores", labs.length, "", "building", "")}${stat("Low stock", low.length, "", "alert", low.length ? "warn" : "ok")}${stat("Needs attention", bad.length, "", "alert", bad.length ? "warn" : "ok")}</div>`;
  const body = tab === "items"
    ? `<div class="row between">${labs.length > 1 ? chips("labF", [["all", "All"], ...labs.slice(0, 8).map(l => [l, l])], lf) : "<span></span>"}${searchBox("Search item or lab")}</div>` + table(["Item", "Lab / store", ">In stock", "Condition", ""], list.slice(0, 400).map(x => { const lw = x.min_qty > 0 && x.qty <= x.min_qty;
        return `<tr><td><b>${esc(x.item)}</b><div class="faint" style="font-size:.74rem">${esc(x.kind === "consumable" ? "Consumable" : "Equipment")}${x.location ? " · " + esc(x.location) : ""}</div></td><td>${esc(x.lab_name)}<div class="faint" style="font-size:.74rem">${esc(deptName(x.department_id) || "")}</div></td><td class="r num">${x.qty}${lw ? ` ${badge("Low", "warn")}` : ""}</td><td>${x.condition ? badge(x.condition, x.condition === "Good" ? "ok" : x.condition === "Needs repair" ? "warn" : "bad") : ""}</td><td class="r">${mg ? `<div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn-primary btn-sm" data-act="lab-adj" data-id="${x.id}">Change stock</button><button class="btn btn-ghost btn-sm" data-act="lab-item" data-id="${x.id}">Edit</button><button class="btn btn-ghost btn-sm" data-act="lab-del" data-id="${x.id}" aria-label="Delete">${icon("trash", "sm")}</button></div>` : ""}</td></tr>`; }), "No items yet.")
    : table(["When", "Item", ">Change", "Reason", "By"], (S.data.labLogs || []).map(l => `<tr><td class="num">${fmtDate(istDay(l.created_at))}</td><td><b>${esc(l.item?.item || "")}</b><div class="faint" style="font-size:.74rem">${esc(l.item?.lab_name || "")}</div></td><td class="r num">${l.change > 0 ? "+" : ""}${l.change}</td><td>${esc(l.reason || "")}</td><td>${esc(l.by?.full_name || "")}</td></tr>`), "No stock changes recorded yet.");
  return `${head}${stats}<section class="card stack">${tabs("labTab", [["items", "Items"], ["log", "Stock history"]], tab)}${body}</section>`;
};
ACT["lab-item"] = t => { const x = t.dataset.id ? byId(S.data.labItems, t.dataset.id) : {};
  openModal({ title: x.id ? "Edit item" : "Add item", wide: true, body: `<form id="lab-form" data-form="labitem" novalidate class="form-grid"><input type="hidden" name="id" value="${x.id || ""}">
    ${fld({ n: "lab_name", l: "Lab or store", req: true, val: x.lab_name || "", ph: "e.g. Computer Lab 1, Chemistry Lab, Main Store" })}
    ${fld({ n: "department_id", l: "Department", val: x.department_id || "", opts: [["", "Not tied to a department"], ...deptOpts()] })}
    ${fld({ n: "item", l: "Item", req: true, val: x.item || "", ph: "e.g. Microscope, Desktop PC, A4 paper" })}
    ${fld({ n: "kind", l: "Type", val: x.kind || "equipment", opts: [["equipment", "Equipment"], ["consumable", "Consumable / stock"]] })}
    ${fld({ n: "qty", l: x.id ? "In stock" : "Quantity", type: "number", req: true, val: x.qty ?? 1, attrs: 'min="0" step="1"' })}
    ${fld({ n: "min_qty", l: "Warn when stock falls to", type: "number", val: x.min_qty ?? 0, hint: "0 means no warning.", attrs: 'min="0" step="1"' })}
    ${fld({ n: "location", l: "Place (cupboard, rack…)", val: x.location || "" })}
    ${fld({ n: "condition", l: "Condition", val: x.condition || "Good", opts: LAB_COND.map(c => [c, c]) })}
    ${fld({ n: "notes", l: "Notes", val: x.notes || "", full: true })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="lab-form" data-busy="Saving…">Save</button>` }); };
FORM.labitem = async (v, btn) => {
  const row = { lab_name: v.lab_name.trim(), department_id: v.department_id || null, item: v.item.trim(), kind: v.kind, qty: Math.max(0, parseInt(v.qty, 10) || 0), min_qty: Math.max(0, parseInt(v.min_qty, 10) || 0), location: v.location || null, condition: v.condition || null, notes: v.notes || null };
  const done = await busyBtn(btn);
  try {
    if (v.id) await q(sb.from("lab_items").update(row).eq("id", v.id));
    else { const r = await q(sb.from("lab_items").insert(row).select("id").single()); if (row.qty) await q(sb.from("lab_logs").insert({ item_id: r.id, change: row.qty, reason: "Opening stock", by_person: S.me.id })); }
  } finally { done(); }
  closeModal(); toast("Item saved", "ok"); await refresh();
};
ACT["lab-adj"] = t => { const x = byId(S.data.labItems, t.dataset.id); if (!x) return;
  openModal({ title: "Change stock", body: `<form id="la-form" data-form="labadj" novalidate class="stack"><input type="hidden" name="id" value="${x.id}">
    <p style="margin:0"><b>${esc(x.item)}</b><br><span class="muted">${esc(x.lab_name)} · now ${x.qty} in stock</span></p>
    ${fld({ n: "change", l: "Change (use a minus sign to take out)", type: "number", req: true, val: "", ph: "e.g. 5 or -2", attrs: 'step="1"' })}
    ${fld({ n: "reason", l: "Reason", req: true, ph: "e.g. Purchased, Issued to Physics lab, Broken" })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="la-form" data-busy="Saving…">Save</button>` }); };
FORM.labadj = async (v, btn) => {
  const x = byId(S.data.labItems, v.id), ch = parseInt(v.change, 10); if (!x || !ch) throw new Error("Enter how many to add or take out.");
  if (x.qty + ch < 0) throw new Error(`Only ${x.qty} in stock. You cannot take out ${-ch}.`);
  const done = await busyBtn(btn);
  try { await q(sb.rpc("lab_adjust", { p_item: x.id, p_delta: ch })); await q(sb.from("lab_logs").insert({ item_id: x.id, change: ch, reason: v.reason.trim(), by_person: S.me.id })); } finally { done(); }
  closeModal(); toast("Stock updated", "ok"); await refresh();
};
ACT["lab-del"] = t => { const x = byId(S.data.labItems, t.dataset.id); if (!x) return;
  confirmBox(`Delete ${esc(x.item)}?`, "Its stock history is deleted with it.", "Delete", async () => { await q(sb.from("lab_items").delete().eq("id", x.id)); toast("Item deleted", "info"); await refresh(); }, true); };

/* ---------- Extra access for HODs and faculty (granted by the administrator) ---------- */
["faculty", "hod"].forEach(r => {
  LOAD[r].library = () => need(canView("library") ? ["libBooks", "libIssues", "myIssues"] : ["libBooks", "myIssues"]);
  VIEWS[r].library = () => canView("library") ? libView() : libPublic();
  LOAD[r].fees = LOAD.admin.fees; VIEWS[r].fees = VIEWS.office.fees;
  LOAD[r].lab = LOAD.admin.lab; VIEWS[r].lab = VIEWS.admin.lab;
  if (!VIEWS[r].staffatt) { LOAD[r].staffatt = LOAD.admin.staffatt; VIEWS[r].staffatt = saView; }
});

/* ---------- Every admin page can be handed out as a checkbox ---------- */
const MOD_GROUP = { fees: "Office", staff_attendance: "People", library: "Library & Lab", lab: "Library & Lab" };
OFFICE_MODULES.push(
  { key: "departments", label: "Departments", desc: "College departments and their heads.", group: "Academic setup", pages: [["departments", "Departments", "building"]] },
  { key: "courses", label: "Courses", desc: "Programmes offered.", group: "Academic setup", pages: [["courses", "Courses", "layers"]] },
  { key: "sections", label: "Classes", desc: "Each class is a course and a year.", group: "Academic setup", pages: [["sections", "Classes", "users"]] },
  { key: "subjects", label: "Subjects", desc: "Subjects for each course and semester.", group: "Academic setup", pages: [["subjects", "Subjects", "book"]] },
  { key: "allocations", label: "Teaching allocation", desc: "Which faculty teaches which subject.", group: "Academic setup", pages: [["allocations", "Teaching Allocation", "pencil"]] },
  { key: "students", label: "Students", desc: "See the student list. Full access can also add and change students (not delete).", group: "People", pages: [["students", "Students", "cap"]] },
  { key: "circulars", label: "Circulars", desc: "Notices that appear for everyone.", group: "Office", pages: [["circulars", "Circulars", "mega"]] },
  { key: "exams", label: "Examinations", desc: "Exam dates, sessions and halls.", group: "Office", pages: [["exams", "Examinations", "file"]] },
  { key: "events", label: "Events", desc: "College events and registrations.", group: "Office", pages: [["events", "Events", "star"]] },
  { key: "helpdesk", label: "Help desk", desc: "Student requests. Can change updates the status and reply.", group: "Office", pages: [["helpdesk", "Help Desk", "buoy"]] },
  { key: "attendance", label: "Class attendance", desc: "Attendance overview of every class. Full access also opens Edit Attendance.", group: "Office", managePages: [["attedit", "Edit Attendance", "check"]], pages: [["attendance", "Class Attendance", "check"]] });
OFFICE_MODULES.push({ key: "settings", label: "College settings", desc: "College name, academic year, Day Order calendar and attendance rules. Full access can change them.", group: "Setup", pages: [["settings-page", "College Settings", "building"]] });
OFFICE_MODULES.push({ key: "holidays", label: "Holidays", desc: "Holiday list. Full access can add and remove holidays.", group: "Setup", pages: [["holidays", "Holidays", "calendar"]] });
OFFICE_MODULES.push({ key: "mark_attendance", label: "Mark and edit student attendance", desc: "See the Mark Attendance page. Full access can save and change attendance for classes in the chosen departments.", group: "People", pages: [["mark", "Mark Attendance", "check"]] });
LOAD.office.mark = LOAD.faculty.mark;
VIEWS.office.mark = () => { let h = VIEWS.faculty.mark(); if (!canManage("mark_attendance")) h = h.replace(/data-act="att-(save|cycle|all)"/g, 'data-act="noop" disabled').replace('<section class="card stack"><div class="row between">', '<div class="alert info">' + icon("info") + '<div><p>You can view this page. Ask the administrator for "Can add / change" to save attendance.</p></div></div><section class="card stack"><div class="row between">'); return h; };
LOAD.office.myatt = LOAD.faculty.myatt; VIEWS.office.myatt = VIEWS.faculty.myatt;
OFFICE_MODULES.push({ key: "internal_marks", label: "Internal marks", desc: "See internal marks of the chosen departments. Full access can enter and change marks.", group: "People", pages: [["marks", "Internal Marks", "pencil"]] });
OFFICE_MODULES.forEach(m => { m.group = m.group || MOD_GROUP[m.key] || "Your pages"; });
LOAD.office.marks = LOAD.faculty.marks; VIEWS.office.marks = () => { let h = VIEWS.faculty.marks(); if (!canManage("internal_marks")) h = h.replace(/<input class="input" type="number"/g, '<input disabled class="input" type="number"').replace(/<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn btn-primary" type="submit"[^]*?<\/button><\/div>/, ""); return h; };
const BORROWED = new Set(), ADMIN_PAGE_MODS = ["departments", "courses", "sections", "subjects", "allocations", "students", "circulars", "exams", "events", "helpdesk", "attendance", "attedit", "settings-page", "holidays"];
["office", "faculty", "hod"].forEach(r => ADMIN_PAGE_MODS.forEach(k => {
  if (VIEWS[r][k]) return; // a role's own version of a page (for example the HOD's department-only Subjects) stays as it is
  if (LOAD.admin[k]) LOAD[r][k] = LOAD.admin[k]; VIEWS[r][k] = VIEWS.admin[k]; BORROWED.add(r + ":" + k);
}));
const LOCK_ACTS = /^(crud-(new|edit|del)|stu-(edit|del|import)|pw-one|del-notice|hd-update)$/;
function lockView() {
  const r = S.me?.role; if (!r || r === "admin" || r === "student") return;
  if (S.route === "students") document.querySelectorAll("#content [data-act=\"stu-del\"], #content [data-act=\"stu-import\"], #content a[href=\"#bulk\"]").forEach(b => b.remove());
  const m = OFFICE_MODULES.find(x => x.pages.some(p => p[0] === S.route)); if (!m || canManage(m.key) || !BORROWED.has(r + ":" + S.route)) return;
  document.querySelectorAll("#content [data-act]").forEach(b => { if (LOCK_ACTS.test(b.dataset.act)) b.remove(); });
  document.querySelectorAll("#content form[data-form]").forEach(f => (f.closest(".card, section") || f).remove());
}
{ const _r = render; render = function () { _r.apply(this, arguments); lockView(); }; }
document.addEventListener("change", e => {
  const k = e.target.dataset?.permchk; if (!k) return;
  const full = document.querySelector(`input[name="permfull_${k}"]`); if (full) { full.disabled = !e.target.checked; if (!e.target.checked) full.checked = false; }
});
/* ---------- "Edit timetable" tick box: faculty/HOD get every period of their department, office users their chosen departments ---------- */
OFFICE_MODULES.push({ key: "timetable_edit", label: "Edit timetable", desc: "Tick to let this person change any period: their own department (faculty, HOD) or the chosen departments (office).", group: "Academic setup", grant: true, onLabel: "Can edit", pages: [["timetables", "Edit Timetable", "grid"]] });
LOAD.office.timetables = LOAD.hod.timetables; VIEWS.office.timetables = ttEditor;
const ttGranted = sec => canManage("timetable_edit") && (S.me.role === "office" ? secInScope(sec) : !!S.me.department_id && deptOfSection(sec) === S.me.department_id);
officeNav(); extraNav();
/* ================= Admin side menu: Academic, Staff, Events & Circulars ================= */
{
  const items = NAV.admin.flatMap(g => g[1]), by = Object.fromEntries(items.map(x => [x[0], x])), used = new Set();
  by.attedit = ["attedit", "Edit Attendance", "check"];
  const grp = (name, spec) => [name, spec.map(s => { const [k, label] = Array.isArray(s) ? s : [s]; const it = by[k]; if (!it) return null; used.add(k); return label ? [it[0], label, it[2]] : it; }).filter(Boolean)];
  const out = [
    grp("Overview", ["dashboard", "settings-page", "logins"]),
    grp("Academic", ["departments", "courses", "sections", "subjects", "allocations", "timetables", "holidays", "fees", ["attendance", "Student Attendance"], ["attedit", "Edit Attendance"], "students", "exams"]),
    grp("Staff", ["staff", "staffatt", "staffleave", "attreqs"]),
    grp("Events & Circulars", ["circulars", "events"]),
  ];
  const rest = items.filter(x => !used.has(x[0]));
  out.push(["More", rest]);
  NAV.admin.length = 0; NAV.admin.push(...out.filter(g => g[1].length));
}

ACT["nav-g"] = t => { const g = t.dataset.g, box = t.closest(".nav-grp"), open = !box.classList.contains("open"); (S.ui.navOpen ||= {})[g] = open; box.classList.toggle("open", open); t.setAttribute("aria-expanded", open); };


/* ================= Multi-select on the Students and Staff lists: delete, move class, set status ================= */
const selMap = () => (S.ui.sel ||= {});
const selSet = kind => (selMap()[kind] ||= []);
const selBox = (kind, id) => `<input type="checkbox" class="sel" data-sel="${kind}" value="${id}" ${selSet(kind).includes(id) ? "checked" : ""} aria-label="Select">`;
const selToolbar = (kind, shownIds, total) => `<div class="sel-tools" data-kind="${kind}" data-shown='${JSON.stringify(shownIds)}'><label class="check"><input type="checkbox" class="sel-all" data-sel="${kind}" ${shownIds.length && shownIds.every(i => selSet(kind).includes(i)) ? "checked" : ""}> Select all ${shownIds.length} matching</label><div class="sel-bar" ${selSet(kind).length ? "" : "hidden"}>${selBarHtml(kind)}</div></div>`;
function selBarHtml(kind) {
  const n = selSet(kind).length;
  if (kind === "staffhrs") return `<b>${n} selected</b><button class="btn btn-primary btn-sm" data-act="sel-hours">${icon("clock", "sm")} Set working hours</button><button class="btn btn-ghost btn-sm" data-act="sel-hours-reset">Use college hours</button><button class="btn btn-ghost btn-sm" data-act="sel-clear" data-kind="${kind}">Clear</button>`;
  return `<b>${n} selected</b>${kind === "students" ? `<button class="btn btn-ghost btn-sm" data-act="sel-move">Move to class</button><button class="btn btn-ghost btn-sm" data-act="sel-status">Set status</button>` : ""}<button class="btn btn-bad btn-sm" data-act="sel-del" data-kind="${kind}">${icon("trash", "sm")} Delete</button><button class="btn btn-ghost btn-sm" data-act="sel-clear" data-kind="${kind}">Clear</button>`;
}
function selRefresh(kind) {
  const box = document.querySelector(`.sel-tools[data-kind="${kind}"]`); if (!box) return;
  const bar = box.querySelector(".sel-bar"), set = selSet(kind), shown = JSON.parse(box.dataset.shown || "[]");
  bar.hidden = !set.length; bar.innerHTML = selBarHtml(kind);
  const all = box.querySelector(".sel-all"); if (all) all.checked = shown.length > 0 && shown.every(i => set.includes(i));
  document.querySelectorAll(`input.sel[data-sel="${kind}"]`).forEach(c => { c.checked = set.includes(c.value); });
}
document.addEventListener("change", e => {
  const t = e.target; if (!t.dataset || !t.dataset.sel) return; const kind = t.dataset.sel, set = selSet(kind);
  if (t.classList.contains("sel-all")) { const shown = JSON.parse(t.closest(".sel-tools").dataset.shown || "[]"); selMap()[kind] = t.checked ? [...new Set([...set, ...shown])] : set.filter(i => !shown.includes(i)); }
  else selMap()[kind] = t.checked ? [...new Set([...set, t.value])] : set.filter(i => i !== t.value);
  selRefresh(kind);
});
ACT["sel-clear"] = t => { selMap()[t.dataset.kind] = []; selRefresh(t.dataset.kind); };

ACT["sel-del"] = t => {
  const kind = t.dataset.kind, ids = selSet(kind), n = ids.length, what = kind === "students" ? "student" : "staff member", all = kind === "students" ? (S.data.students || []).length : L.staff.length;
  openModal({ title: `Delete ${n} ${what}${n > 1 ? "s" : ""}?`, body: `<div class="stack"><div class="alert bad">${icon("alert")}<div><p>${kind === "students" ? "Their attendance, marks, leave and fee records are deleted too." : "Their sign-in accounts are removed. Classes they teach will show “No teacher”."} <b>This cannot be undone.</b>${n >= all && all ? " This is every " + what + " in the system." : ""} Take a backup first from Backup &amp; Restore if you may need them again.</p></div></div>
    <div class="field"><label for="del-type">Type <b>DELETE</b> to confirm</label><input class="input" id="del-type" autocomplete="off" placeholder="DELETE"></div></div>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-bad" data-act="sel-del-go" data-kind="${kind}">Delete ${n}</button>` });
};
ACT["sel-del-go"] = async t => {
  if (($("#del-type")?.value || "").trim() !== "DELETE") { toast("Type DELETE in the box to confirm.", "info"); return; }
  const kind = t.dataset.kind, ids = [...selSet(kind)].filter(i => i !== S.me.id), done = await busyBtn(t); let ok = 0, bad = 0, first = "";
  try {
    for (let i = 0; i < ids.length; i += 6) {
      await Promise.all(ids.slice(i, i + 6).map(id => q(sb.rpc("admin_delete_person", { p_person: id })).then(() => ok++, e => { bad++; first ||= errMsg(e); })));
      toast(`Deleting… ${Math.min(i + 6, ids.length)} of ${ids.length}`, "info");
    }
  } finally { done(); }
  selMap()[kind] = []; closeModal();
  toast(`${ok} deleted${bad ? `, ${bad} could not be deleted (${first})` : ""}`, bad ? "bad" : "ok");
  if (kind === "students") S.data.students = null; await refresh(); try { await loadLookups(); rerender(); } catch { }
};

ACT["sel-move"] = () => {
  const n = selSet("students").length;
  openModal({ title: `Move ${n} student${n > 1 ? "s" : ""} to a class`, body: `<form id="mv-form" data-form="selmove" novalidate class="form-grid">${fld({ n: "section", l: "New class", req: true, opts: L.sections.slice().sort((a, b) => sectionLabel(a).localeCompare(sectionLabel(b))).map(s => [s.id, sectionLabel(s)]), full: true })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="mv-form" data-busy="Moving…">Move</button>` });
};
FORM.selmove = async (v, btn) => {
  const ids = selSet("students"), done = await busyBtn(btn);
  try { await q(sb.from("student_profiles").update({ section_id: v.section }).in("person_id", ids)); const d = deptOfSection(v.section); if (d) await q(sb.from("people").update({ department_id: d }).in("id", ids)); } finally { done(); }
  closeModal(); toast(`${ids.length} moved`, "ok"); selMap().students = []; S.data.students = null; refresh();
};
ACT["sel-status"] = () => {
  const n = selSet("students").length;
  openModal({ title: `Set status for ${n} student${n > 1 ? "s" : ""}`, body: `<form id="st-form" data-form="selstatus" novalidate class="form-grid">${fld({ n: "status", l: "Status", req: true, opts: ["Active", "Discontinued", "Alumni"], full: true })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="st-form" data-busy="Saving…">Save</button>` });
};
FORM.selstatus = async (v, btn) => {
  const ids = selSet("students"), done = await busyBtn(btn);
  try { await q(sb.from("student_profiles").update({ status: v.status }).in("person_id", ids)); } finally { done(); }
  closeModal(); toast(`${ids.length} updated`, "ok"); selMap().students = []; S.data.students = null; refresh();
};

/* ================= v44 safety: forced password change, day rollover, login-sheet warning ================= */
function openMustChange() {
  openModal({ title: "Choose your own password", body: `<form id="mcp-form" data-form="mustchange" novalidate class="stack">
    <p class="muted">The college office gave you a temporary password. Please choose a new one that only you know before you continue.</p>
    ${fld({ n: "password", l: "New password", type: "password", req: true, attrs: 'minlength="8" autocomplete="new-password"', hint: "At least 8 characters." })}
    ${fld({ n: "password2", l: "Repeat new password", type: "password", req: true, attrs: 'minlength="8" autocomplete="new-password"' })}
    <button class="btn btn-primary" type="submit" data-busy="Saving…">Save password</button></form>` });
  const x = document.querySelector("#modal-root .modal-h .icon-btn"); if (x) x.remove();
}
FORM.mustchange = async (v, btn, form) => {
  if (!samePw(v, form)) return;
  if (/^tcas@/i.test(v.password)) return toast("Please choose a password that is different from the default one.", "bad");
  const done = await busyBtn(btn);
  try {
    const { error } = await sb.auth.updateUser({ password: v.password }); if (error) throw error;
    await q(sb.from("people").update({ must_change_password: false }).eq("id", S.me.id));
    S.me.must_change_password = false; closeModal(); toast("Password changed", "ok");
  } catch (e) { toast(errMsg(e), "bad"); } finally { done(); }
};
setInterval(() => {
  try { if (S.me && S.me.must_change_password === true && !document.querySelector("#mcp-form")) openMustChange(); } catch {}
}, 1200);
/* the app stays open past midnight (installed on a phone): reload so the day, day order and date limits are right */
{ const day0 = TODAY; document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && iso(new Date()) !== day0 && !document.querySelector(".ts-full")) location.reload(); }); }

/* ================= v46 motion: lite mode + rest when hidden ================= */
{
  const root = document.documentElement, mm = q => { try { return matchMedia(q).matches; } catch { return false; } };
  const lite = () => mm("(max-width: 900px)") || mm("(hover: none)") || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  const apply = () => root.classList.toggle("lite", !!lite());
  apply(); addEventListener("resize", apply, { passive: true });
  document.addEventListener("visibilitychange", () => root.classList.toggle("paused", document.hidden));
}
/* ================= Admin: change or edit student attendance (any class, date and hour) ================= */
LOAD.admin.attedit = async () => {
  const ui = (S.ui.ae ||= {});
  if (!ui.date) ui.date = TODAY;
  if (!ui.sec || !byId(L.sections, ui.sec)) ui.sec = L.sections.find(x => secInScope(x.id) && L.allocations.some(a => a.section_id === x.id))?.id || L.sections.find(x => secInScope(x.id))?.id;
  const al = L.allocations.filter(a => a.section_id === ui.sec);
  if (!al.some(a => a.id === ui.cs)) ui.cs = al[0]?.id;
  if (!ui.period) ui.period = "1";
  S.data.aeRoster = []; S.data.aeExisting = 0; ui.state = {};
  if (!ui.cs) return;
  const key = `${ui.cs}|${ui.date}`;
  if (ui.pkey !== key) { const d = dayOrderFor(parseISO(ui.date)); const hit = d ? (await q(sb.from("timetables").select("period,day_order").eq("class_subject_id", ui.cs).eq("day_order", d).limit(1)))[0] : null; ui.period = String(hit?.period || ui.period || 1); ui.pkey = key; }
  const [r, ex] = await Promise.all([roster(ui.sec), q(sb.from("attendance").select("student_id,status").eq("class_subject_id", ui.cs).eq("date", ui.date).eq("period", Number(ui.period)))]);
  S.data.aeRoster = r; S.data.aeExisting = ex.length;
  r.forEach(s => (ui.state[s.id] = "present")); ex.forEach(x => (ui.state[x.student_id] = x.status));
};
VIEWS.admin.attedit = () => {
  const ui = S.ui.ae || {}, r = S.data.aeRoster || [], st = ui.state || {};
  const al = L.allocations.filter(a => a.section_id === ui.sec), hol = hdFor(ui.date, depOfCourse(courseOf(byId(L.sections, ui.sec))), "students"), dOrd = dayOrderFor(parseISO(ui.date));
  const A = r.filter(s => st[s.id] === "absent").length, OD = r.filter(s => st[s.id] === "on_duty").length, P = r.length - A - OD;
  return `${pageHead("Edit attendance", "Correct or fill the attendance of any class, date and hour. Tap a student to change: present, absent, on duty.")}
  <section class="card"><div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
    <div class="field"><label for="ae-sec">Class</label><select class="input" id="ae-sec" data-ui="aeSecSel" data-reload="1">${L.sections.filter(x => secInScope(x.id) && L.allocations.some(a => a.section_id === x.id)).map(x => `<option value="${x.id}" ${x.id === ui.sec ? "selected" : ""}>${esc(sectionLabel(x))}</option>`).join("")}</select></div>
    <div class="field"><label for="ae-cs">Subject</label><select class="input" id="ae-cs" data-ui="aeCsSel" data-reload="1">${al.map(a => `<option value="${a.id}" ${a.id === ui.cs ? "selected" : ""}>${esc(subjectOf(a)?.name || "?")}</option>`).join("")}</select></div>
    <div class="field"><label for="ae-d">Date</label><input class="input" type="date" id="ae-d" data-ui="aeDateSel" data-reload="1" value="${ui.date}" max="${TODAY}"><span class="hint">${dOrd ? `Day Order ${ROMAN[dOrd]}` : "No day order"}</span></div>
    <div class="field"><label for="ae-p">Period</label><select class="input" id="ae-p" data-ui="aePeriodSel" data-reload="1">${periodsOf(byId(L.sections, byId(L.allocations, ui.cs)?.section_id)?.year || 1).map((p, i) => `<option value="${i + 1}" ${String(i + 1) === String(ui.period) ? "selected" : ""}>Period ${p[0]} (${p[1]}–${p[2]})</option>`).join("")}</select></div>
  </div></section>
  ${hol ? `<div class="alert warn">${icon("alert")}<div><p>${esc(hol)} is a holiday. As administrator you can still record attendance for it.</p></div></div>` : ""}
  ${S.data.aeExisting ? `<div class="alert info">${icon("info")}<div><p>Attendance for this hour is already recorded. Saving will change it.</p></div></div>` : `<div class="alert info">${icon("info")}<div><p>Nothing is recorded for this hour yet. Saving will add it.</p></div></div>`}
  <section class="card stack"><div class="row between"><div><b>${P}</b> present · <b>${A}</b> absent · <b>${OD}</b> on duty · ${r.length} students</div>
    <div class="row"><button class="btn btn-ghost btn-sm" data-act="ae-all" data-v="present">All present</button><button class="btn btn-ghost btn-sm" data-act="ae-all" data-v="absent">All absent</button></div></div>
    ${r.length ? `<div class="att-grid">${r.map((s, i) => { const v = st[s.id] || "present"; return `<button class="att-st ${v === "absent" ? "a" : v === "on_duty" ? "od" : "p"}" data-act="ae-cycle" data-id="${s.id}" aria-label="${esc(s.name)}: ${stLabel(v)}"><b>${i + 1}</b><span>${esc(s.name)}</span><small>${s.roll ? "Roll " + esc(s.roll) + " · " : ""}${stLabel(v)}</small></button>`; }).join("")}</div>
    <div class="row" style="justify-content:flex-end">${S.data.aeExisting ? `<button class="btn btn-ghost" data-act="ae-clear">${icon("trash", "sm")} Remove this hour</button>` : ""}<button class="btn btn-primary" data-act="ae-save">${icon("ok", "sm")} Save attendance</button></div>` : empty("No active students in this class yet.")}
  </section>`;
};
/* the filters write into S.ui.ae */
document.addEventListener("change", e => {
  const t = e.target.closest?.("[data-ui^='ae']"); if (!t) return;
  const ui = (S.ui.ae ||= {}), k = t.dataset.ui;
  if (k === "aeSecSel") { ui.sec = t.value; ui.cs = null; } else if (k === "aeCsSel") ui.cs = t.value; else if (k === "aeDateSel") { ui.date = t.value || TODAY; ui.pkey = null; } else if (k === "aePeriodSel") ui.period = t.value;
  S.ui[k] = undefined;
}, true);
ACT["ae-cycle"] = t => { const ui = S.ui.ae, order = ["present", "absent", "on_duty"], cur = ui.state[t.dataset.id] || "present"; ui.state[t.dataset.id] = order[(order.indexOf(cur) + 1) % 3]; rerender(); };
ACT["ae-all"] = t => { const ui = S.ui.ae; (S.data.aeRoster || []).forEach(s => (ui.state[s.id] = t.dataset.v)); rerender(); };
ACT["ae-save"] = async t => {
  const ui = S.ui.ae, rows = (S.data.aeRoster || []).map(s => ({ student_id: s.id, class_subject_id: ui.cs, date: ui.date, period: Number(ui.period), status: ui.state[s.id] || "present", marked_by: S.me.id }));
  const done = await busyBtn(t);
  try { await q(sb.from("attendance").upsert(rows, { onConflict: "student_id,class_subject_id,date,period" })); S.data.aeExisting = rows.length; toast(`Attendance saved for ${rows.length} students`, "ok"); }
  catch (e) { toast(errMsg(e), "bad"); } finally { done(); }
  rerender();
};
ACT["ae-clear"] = () => {
  const ui = S.ui.ae;
  confirmBox("Remove this hour's attendance?", `All attendance recorded for <b>${esc(csLabel(ui.cs))}</b> on <b>${esc(ui.date)}</b>, period ${esc(ui.period)} will be deleted. This cannot be undone.`, "Remove", async () => {
    await q(sb.from("attendance").delete().eq("class_subject_id", ui.cs).eq("date", ui.date).eq("period", Number(ui.period)));
    S.data.aeExisting = 0; toast("Attendance removed", "ok"); refresh();
  }, true);
};
/* a shortcut on the attendance overview */
{ const _av = VIEWS.admin.attendance; VIEWS.admin.attendance = () => _av().replace(/(<section class="card stack"><div class="field")/, `<div class="alert info">${icon("info")}<div><p>To change or fill in attendance, use <a href="#attedit"><b>Edit Attendance</b></a>.</p></div></div>$1`); }
/* ---------- v51: login — methods (password / email code), human check, lockout ---------- */
S.cap = S.cap || {}; S.lock = S.lock || { n: 0, until: 0 };
const CODE_LEN = 6, OTP_WAIT = 45;
const LOCK_AFTER = 5;
function lockLeft() { return Math.max(0, Math.ceil((S.lock.until - Date.now()) / 1000)); }
function lockFail() { S.lock.n++; if (S.lock.n >= LOCK_AFTER) { S.lock.until = Date.now() + Math.min(300, 15 * 2 ** (S.lock.n - LOCK_AFTER)) * 1000; } }
function lockCheck() { const s = lockLeft(); if (s) { loginMsg(`Too many attempts. Please wait ${s} seconds and try again.`); return true; } return false; }

/* ----- human check: Cloudflare Turnstile when a site key is configured, otherwise a simple on-page check ----- */
const hasTs = () => !!CFG.turnstileSiteKey;
const CAP_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I, which look alike
function capNew() { S.cap.code = Array.from(crypto.getRandomValues(new Uint8Array(5)), n => CAP_CHARS[n % CAP_CHARS.length]).join(""); }
const capOk = () => hasTs() ? !!S.cap.token : (S.cap.until || 0) > Date.now();
function capInner() {
  if (hasTs()) return "";
  return `<label for="cap-in">Enter the code shown <span class="req">*</span></label>
    <div class="cap-top"><canvas id="cap-cv" width="360" height="104" role="img" aria-label="Security code picture"></canvas><button type="button" class="cap-new" data-act="cap-new">New code</button></div>
    <input class="input" id="cap-in" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="5 letters or numbers">`;
}
function capHtml() { return `<div class="cap" id="cap" ${hasTs() ? "data-ts" : ""}>${capInner()}</div>`; }
function capDraw() {
  const cv = document.getElementById("cap-cv"); if (!cv) return; if (!S.cap.code) capNew();
  if (cv.dataset.code === S.cap.code) return; cv.dataset.code = S.cap.code;
  const c = cv.getContext("2d"), rnd = n => Math.random() * n;
  c.fillStyle = "#EAF3FF"; c.fillRect(0, 0, 360, 104);
  for (let i = 0; i < 7; i++) { c.strokeStyle = `hsla(${200 + rnd(40)},70%,45%,.45)`; c.lineWidth = 2; c.beginPath(); c.moveTo(rnd(360), rnd(104)); c.bezierCurveTo(rnd(360), rnd(104), rnd(360), rnd(104), rnd(360), rnd(104)); c.stroke(); }
  c.font = "700 56px monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#06245A";
  [...S.cap.code].forEach((ch, i) => { c.save(); c.translate(48 + i * 66, 52 + rnd(16) - 8); c.rotate(rnd(.6) - .3); c.fillText(ch, 0, 0); c.restore(); });
}
function capRenew() { capNew(); const i = document.getElementById("cap-in"); if (i) i.value = ""; capDraw(); }
ACT["cap-new"] = capRenew;
function capReset() {
  if (hasTs()) { S.cap.token = ""; try { window.turnstile && S.cap.wid != null && window.turnstile.reset(S.cap.wid); } catch (_) { } }
  else capRenew();
}
function capGate() {
  const inp = hasTs() ? null : document.getElementById("cap-in");
  if (inp) {
    if (inp.value.trim().toUpperCase() === S.cap.code) { S.cap.until = Date.now() + 5 * 60000; return { token: null }; }
    loginMsg("The security code does not match. Please enter the new code."); capRenew();
  } else {
    if (capOk()) return { token: hasTs() ? S.cap.token : null };
    loginMsg(hasTs() ? "Please wait for the security check to finish, then try again." : "The security check has expired. Tap Change and enter the code again.");
  }
  const el = document.getElementById("cap"); if (el) { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
  return null;
}
let tsLoading;
function loadTs() { return tsLoading ||= new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true; s.onload = res; s.onerror = () => { tsLoading = null; rej(new Error("captcha")); }; document.head.appendChild(s); }); }
function capMount() {
  const el = document.getElementById("cap"); if (!el || !hasTs() || el.dataset.m) return; el.dataset.m = 1;
  el.innerHTML = `<div class="cap-wait">Loading security check…</div>`;
  loadTs().then(() => {
    if (!el.isConnected) return; el.innerHTML = "";
    S.cap.wid = window.turnstile.render(el, { sitekey: CFG.turnstileSiteKey, theme: "auto", callback: t => { S.cap.token = t; }, "expired-callback": () => { S.cap.token = ""; }, "error-callback": () => { S.cap.token = ""; } });
  }).catch(() => { if (el.isConnected) el.innerHTML = `<div class="cap-wait bad">Security check could not load. Check your internet and refresh.</div>`; });
}

/* ----- sign-in body (method switch, password, email code) ----- */
const eyeBtn = `<button type="button" class="pw-eye" data-act="pw-eye" aria-label="Show or hide password"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="sl" d="M4 4l16 16"/></svg></button>`;
const honey = `<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">`;
function signinBody() {
  const m = S.ui.signMethod || "pw", step = S.ui.otpStep || 1;
  const seg = `<div class="lg-seg" data-m="${m}" role="group" aria-label="Sign-in method"><i></i>
    <button type="button" aria-pressed="${m === "pw"}" data-act="sign-method" data-v="pw">${icon("shield", "sm")} Password</button>
    <button type="button" aria-pressed="${m === "otp"}" data-act="sign-method" data-v="otp">${icon("mail", "sm")} Email code</button></div>`;
  let form;
  if (m === "pw") form = `<form class="stack" data-form="signin" id="signin-form" novalidate>${honey}
      ${fld({ n: "email", l: "College email or register number", type: "text", req: true, val: S.ui.lastEmail || "", attrs: 'autocomplete="username" autocapitalize="none" spellcheck="false"' })}
      <div class="field" data-f="password"><label for="f-password">Password <span class="req">*</span></label><div class="pw-wrap"><input class="input" id="f-password" name="password" type="password" required autocomplete="current-password">${eyeBtn}</div><div class="lg-str" data-l="0" aria-hidden="true"><i></i><i></i><i></i><i></i></div><span class="msg"></span></div>
      <div class="row between"><span class="muted" style="font-size:.78rem">Default? Ask the college office.</span><button type="button" class="link" data-act="forgot">Forgot password?</button></div>
      ${capHtml()}
      <button class="btn btn-primary btn-block" type="submit">Sign in ${icon("right", "sm")}</button></form>`;
  else if (step === 1) form = `<form class="stack" data-form="otp-send" id="otp-form" novalidate>${honey}
      <p class="muted" style="font-size:.86rem">We will email you a ${CODE_LEN}-digit code. No password needed.</p>
      ${fld({ n: "email", l: "Email address", type: "email", req: true, val: S.ui.lastEmail || "", attrs: 'autocomplete="username" inputmode="email" autocapitalize="none"' })}
      ${capHtml()}
      <button class="btn btn-primary btn-block" type="submit">Send me a code ${icon("right", "sm")}</button>
      <p class="muted" style="font-size:.76rem">Students with a college ID login (no real email) should use the Password tab.</p></form>`;
  else form = `<form class="stack" data-form="otp-verify" id="otp-form" novalidate>${honey}
      <div class="otp-to">Code sent to <b>${esc(S.ui.otpEmail || "")}</b> <button type="button" class="link" data-act="otp-back">Change</button></div>
      <div class="field" data-f="code"><div class="otp-boxes" id="otp-boxes">${Array.from({ length: CODE_LEN }, (_, i) => `<input class="otp-box" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="${i === 0 ? CODE_LEN : 1}" ${i === 0 ? 'autocomplete="one-time-code"' : 'autocomplete="off"'} aria-label="Digit ${i + 1}">`).join("")}</div>
        <input type="hidden" name="code" required data-pattern="^\\d{${CODE_LEN}}$" data-msg="Enter the ${CODE_LEN}-digit code."><span class="msg"></span></div>
      ${hasTs() ? capHtml() : ""}
      <button class="btn btn-primary btn-block" type="submit">Verify and sign in ${icon("right", "sm")}</button>
      <div class="otp-resend"><span id="otp-count"></span><button type="button" class="link" id="otp-resend" data-act="otp-resend" hidden>Send a new code</button></div></form>`;
  return `${seg}${form}<div class="lg-trust">${icon("shield", "sm")}<span>Encrypted sign-in · Protected by a human check</span></div>`;
}
ACT["sign-method"] = t => { S.ui.signMethod = t.dataset.v; S.ui.otpStep = 1; S.ui.loginError = ""; S.ui.loginInfo = ""; render(); };
ACT["otp-back"] = () => { S.ui.otpStep = 1; S.ui.loginInfo = ""; render(); };
ACT["pw-eye"] = t => { const i = t.parentElement.querySelector("input"); const show = i.type === "password"; i.type = show ? "text" : "password"; t.classList.toggle("open", show); };
ACT["otp-resend"] = async t => {
  if (lockCheck()) return; if (!S.ui.otpEmail) return; const done = await busyBtn(t);
  await sendOtp(S.ui.otpEmail, true); done();
};

const markFresh = () => { SESS.fresh = true; setTimeout(() => { SESS.fresh = false; }, 15000); };
FORM.signin = async (v, btn) => {
  if (v.website) return; if (lockCheck()) return;
  const g = capGate(); if (!g) return; markFresh();
  const done = await busyBtn(btn); btn.classList.add("lg-load"); S.ui.loginError = ""; S.ui.lastEmail = v.email;
  const { error } = await sb.auth.signInWithPassword({ email: v.email, password: v.password, ...(g.token ? { options: { captchaToken: g.token } } : {}) });
  capReset(); btn.classList.remove("lg-load");
  if (error) { done(); lockFail(); const l = lockLeft(); loginMsg(l ? `Too many attempts. Please wait ${l} seconds.` : errMsg(error)); }
  else { S.lock.n = 0; btn.classList.add("lg-ok"); lgHi(v.email); }
};
async function sendOtp(email, again) {
  const g = capGate(); if (!g) return false;
  S.ui.lastEmail = email;
  const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false, ...(g.token ? { captchaToken: g.token } : {}) } });
  capReset();
  if (error && !/not allowed|not found|signups|no user/i.test(error.message || "")) { loginMsg(errMsg(error)); return false; }
  S.ui.otpEmail = email; S.ui.otpStep = 2; S.ui.otpAt = Date.now(); S.ui.loginError = "";
  S.ui.loginInfo = `If ${email} has an account, a ${CODE_LEN}-digit code is on its way. It stays valid for a few minutes.`; render(); return true;
}
FORM["otp-send"] = async (v, btn) => { if (v.website) return; if (lockCheck()) return; const done = await busyBtn(btn); await sendOtp(v.email); done(); };
FORM["otp-verify"] = async (v, btn) => {
  if (v.website) return; if (lockCheck()) return;
  const done = await busyBtn(btn); markFresh(); btn.classList.add("lg-load");
  const { error } = await sb.auth.verifyOtp({ email: S.ui.otpEmail, token: v.code, type: "email" });
  btn.classList.remove("lg-load");
  if (error) { done();
    lockFail(); loginMsg(lockLeft() ? `Too many attempts. Please wait ${lockLeft()} seconds.` : "That code is wrong or has expired. Check the latest email or request a new code.");
    const bx = $("#otp-boxes"); if (bx) { bx.classList.remove("shake"); void bx.offsetWidth; bx.classList.add("shake"); $$(".otp-box", bx).forEach(i => { i.value = ""; i.classList.remove("on"); }); $("#otp-form [name=code]").value = ""; $$(".otp-box", bx)[0].focus(); }
  } else { S.lock.n = 0; btn.classList.add("lg-ok"); lgHi(S.ui.otpEmail); }
};

/* code boxes: type, paste, backspace, auto-submit */
function otpSync(bx) { const bs = $$(".otp-box", bx); const code = bs.map(i => i.value).join(""); bs.forEach(i => i.classList.toggle("on", !!i.value)); const h = bx.closest("form").querySelector("[name=code]"); h.value = code; return code; }
function otpFill(bx, digits) { const bs = $$(".otp-box", bx); digits.slice(0, CODE_LEN).split("").forEach((d, i) => bs[i].value = d); const code = otpSync(bx); (bs[Math.min(digits.length, CODE_LEN - 1)]).focus(); if (code.length === CODE_LEN) bx.closest("form").requestSubmit(); }
document.addEventListener("input", e => {
  const el = e.target; if (!el.classList?.contains("otp-box")) return; const bx = el.parentElement, bs = $$(".otp-box", bx), i = bs.indexOf(el);
  const d = el.value.replace(/\D/g, "");
  if (d.length > 1) { bs.forEach(b => b.value = ""); otpFill(bx, d); return; }
  el.value = d; const code = otpSync(bx); if (d && bs[i + 1]) bs[i + 1].focus();
  if (code.length === CODE_LEN) bx.closest("form").requestSubmit();
});
document.addEventListener("keydown", e => {
  const el = e.target; if (!el.classList?.contains("otp-box")) return; const bs = $$(".otp-box", el.parentElement), i = bs.indexOf(el);
  if (e.key === "Backspace" && !el.value && bs[i - 1]) { bs[i - 1].value = ""; bs[i - 1].focus(); otpSync(el.parentElement); e.preventDefault(); }
  else if (e.key === "ArrowLeft" && bs[i - 1]) bs[i - 1].focus(); else if (e.key === "ArrowRight" && bs[i + 1]) bs[i + 1].focus();
});
document.addEventListener("paste", e => { const el = e.target; if (!el.classList?.contains("otp-box")) return; const d = (e.clipboardData?.getData("text") || "").replace(/\D/g, ""); if (!d) return; e.preventDefault(); $$(".otp-box", el.parentElement).forEach(b => b.value = ""); otpFill(el.parentElement, d); });

/* mount helpers after each render: captcha widget, focus code box, resend countdown */
let lgRaf = 0;
const lgFirst = e => { const n = (e || "").split("@")[0].replace(/[._\d]+/g, " ").trim().split(" ")[0] || ""; return n ? n[0].toUpperCase() + n.slice(1) : ""; };
function lgHi(email) {
  if (document.getElementById("lg-hi")) return; const el = document.createElement("div"); el.id = "lg-hi"; el.className = "lg-hi";
  el.innerHTML = `<div role="status"><span class="spin"></span><h2>Signing you in…</h2></div>`;
  document.body.appendChild(el); const t0 = Date.now();
  const iv = setInterval(() => { if ((S.me && Date.now() - t0 > 300) || Date.now() - t0 > 7000) { clearInterval(iv); el.classList.add("out"); setTimeout(() => el.remove(), 400); } }, 100);
}
const pwScore = p => { let s = 0; if (p.length >= 8) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) s++; return p ? Math.max(1, s) : 0; };
document.addEventListener("input", e => { if (e.target.id === "f-password") { const b = e.target.closest(".field")?.querySelector(".lg-str"); if (b) b.dataset.l = pwScore(e.target.value); } });
function lgTick() {
  lgRaf = 0; capMount(); capDraw(); 
  const bx = $("#otp-boxes"); if (bx && !bx.dataset.f) { bx.dataset.f = 1; $(".otp-box", bx)?.focus({ preventScroll: true }); }
  const c = $("#otp-count"); if (c) { const left = Math.max(0, OTP_WAIT - Math.floor((Date.now() - (S.ui.otpAt || 0)) / 1000)); c.textContent = left ? `Resend in ${left}s` : ""; const r = $("#otp-resend"); if (r) r.hidden = !!left; }
}
new MutationObserver(() => { if (!lgRaf) lgRaf = requestAnimationFrame(lgTick); }).observe(document.body, { childList: true, subtree: true });
setInterval(() => { if ($("#otp-count")) lgTick(); }, 1000);

/* ---------- v53: password reset by code (no email needed). The code is shown to the admin only ---------- */
const forgotMail = ACT.forgot;
const rsMsg = (m, ok) => { const e = $("#rs-msg"); if (e) e.innerHTML = m ? `<div class="alert ${ok ? "ok" : "bad"}">${icon(ok ? "ok" : "alert")}<div><p>${esc(m)}</p></div></div>` : ""; };
function rsStep1() {
  openModal({ title: "Reset your password", body: `<form id="rs-form" data-form="forgot-req" novalidate class="stack"><div id="rs-msg"></div>
    <p class="muted">Enter your college ID or email. The college office will get a one-time code for you. Show your ID card to the office to receive it, then come back here and enter it.</p>
    ${fld({ n: "email", l: "College ID or email", req: true, val: S.ui.lastEmail || "", attrs: 'autocomplete="username" autocapitalize="none"' })}
    <div class="row between"><button type="button" class="link" data-act="forgot-have">I already have a code</button><button type="button" class="link" data-act="forgot-mail">Email me a link instead</button></div></form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="rs-form">Request code</button>` });
}
function rsStep2(id) {
  openModal({ title: "Enter your reset code", body: `<form id="rs-form2" data-form="forgot-do" novalidate class="stack"><div id="rs-msg"></div>
    <p class="muted">Ask the college office for the 8-digit code. It works for 15 minutes.</p>
    ${fld({ n: "email", l: "College ID or email", req: true, val: id || "", attrs: 'autocomplete="username" autocapitalize="none"' })}
    ${fld({ n: "code", l: "Reset code", req: true, attrs: 'inputmode="numeric" maxlength="8" autocomplete="one-time-code" data-pattern="^\\d{8}$" data-msg="Enter the 8-digit code."' })}
    ${fld({ n: "password", l: "New password", type: "password", req: true, attrs: 'minlength="8" autocomplete="new-password"', hint: "At least 8 characters." })}
    ${fld({ n: "password2", l: "Confirm new password", type: "password", req: true, attrs: 'autocomplete="new-password"' })}</form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="rs-form2">Set new password</button>` });
}
ACT.forgot = rsStep1;
ACT["forgot-have"] = () => { const v = $("#f-email")?.value || ""; closeModal(); rsStep2(v); };
ACT["forgot-mail"] = () => { closeModal(); forgotMail(); };
FORM["forgot-req"] = async (v, btn) => {
  const done = await busyBtn(btn); S.ui.lastEmail = v.email;
  try { await q(sb.rpc("request_password_reset", { p_identifier: v.email })); } finally { done(); }
  closeModal(); rsStep2(v.email); toast("Request sent. Ask the college office for your code.", "info");
};
FORM["forgot-do"] = async (v, btn, form) => {
  if (!samePw(v, form)) return;
  const done = await busyBtn(btn); let r;
  try { r = await q(sb.rpc("reset_password_with_code", { p_identifier: v.email, p_code: v.code, p_password: v.password })); } finally { done(); }
  if (r === "ok") { closeModal(); S.ui.loginMode = "signin"; S.ui.signMethod = "pw"; S.ui.lastEmail = v.email; S.ui.loginError = ""; S.ui.loginInfo = "Password changed. Sign in with your new password."; S.lock.n = 0; render(); }
  else rsMsg(r === "weak" ? "Choose a password of 8 to 72 characters." : "That code is wrong or has expired. Check the code with the college office, or request a new one.");
};

/* admin dashboard card */
{ const l0 = LOAD.admin.dashboard, v0 = VIEWS.admin.dashboard;
  const loadResets = async () => { try { S.data.resets = await q(sb.from("password_resets").select("id,code,created_at,expires_at,attempts,people(full_name,role,email)").is("used_at", null).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false })) || []; } catch (e) { console.warn(e); S.data.resets = S.data.resets || []; } };
  LOAD.admin.dashboard = async () => { await Promise.all([l0(), loadResets()]); };
  const card = () => { const rs = S.data.resets || [];
    return `<section class="card stack" id="rs-card"><div class="row between"><div class="row"><h3 style="margin:0">Password reset requests</h3>${rs.length ? `<span class="badge bad">${rs.length} waiting</span>` : ""}</div><button class="btn btn-ghost btn-sm" data-act="rs-refresh">Refresh</button></div>
      ${rs.length ? rs.map(x => { const left = Math.max(1, Math.round((new Date(x.expires_at) - Date.now()) / 60000)); const c = String(x.code);
        return `<div class="rs-row"><div class="rs-who"><b>${esc(x.people?.full_name || "Unknown")}</b><span class="muted">${esc(x.people?.role || "")} · ${esc(x.people?.email || "")}</span></div><div class="rs-code" aria-label="Reset code">${esc(c.slice(0, 4))} ${esc(c.slice(4))}</div><div class="rs-act"><span class="muted">${left} min left</span><button class="btn btn-ghost btn-sm" data-act="rs-done" data-id="${esc(x.id)}">Done</button></div></div>`; }).join("") : `<p class="muted" style="margin:0">No pending requests.</p>`}
      <p class="muted" style="font-size:.78rem;margin:0">Give a code only to the person it belongs to, after checking their ID card. Codes expire in 15 minutes and work once.</p></section>`; };
  VIEWS.admin.dashboard = () => { const h = v0(), k = h.indexOf("</section>"); return k < 0 ? card() + h : h.slice(0, k + 10) + card() + h.slice(k + 10); };
  ACT["rs-refresh"] = () => refresh();
  ACT["rs-done"] = async t => { try { await q(sb.from("password_resets").update({ used_at: new Date().toISOString() }).eq("id", t.dataset.id)); } catch (e) { toast(errMsg(e), "bad"); } refresh(); };
  /* Only look for new reset requests: reloading the whole dashboard every 30 seconds made it stutter. */
  setInterval(async () => { if (!document.getElementById("rs-card") || document.hidden || document.querySelector(".modal, #modal-root .sheet")) return;
    const before = JSON.stringify(S.data.resets || []); await loadResets();
    if (document.getElementById("rs-card") && (S.data.resets?.length || before !== JSON.stringify(S.data.resets || []))) rerender(); }, 30000); }
/* ================= v60: gate passes (students + staff) and visitor log (gate security) ================= */
const GP_STATUS = { pending_hod: ["Waiting for HOD", "warn"], pending_principal: ["Waiting for Principal", "warn"], approved: ["Approved", "ok"], rejected: ["Rejected", "bad"], cancelled: ["Cancelled", ""] };
const gpFmtD = d => d ? new Date(d + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
const gpT = t => { if (!t) return "–"; const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`; };
const gpAt = ts => ts ? new Date(ts).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "";
const gpAtD = ts => ts ? new Date(ts).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
const gpNo = g => "GP-" + String(g.id).slice(0, 6).toUpperCase();
const gpWho = id => byId(L.staff, id)?.full_name || "";
const isPrincipalMe = () => S.me?.role === "admin" || /^principal/i.test(byId(L.fprofiles, S.me?.id)?.designation || "");
const gpIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

FETCH.gatepasses = () => q(sb.from("gate_passes").select("*").order("created_at", { ascending: false }).limit(300));
FETCH.visitors = async () => {
  const rows = await q(sb.from("visitors").select("*").order("in_at", { ascending: false }).limit(300)); S.data.vph = {};
  const paths = rows.map(r => r.photo_path).filter(Boolean);
  if (paths.length && sb.storage?.from("visitor-photos")?.createSignedUrls) { try { const { data } = await sb.storage.from("visitor-photos").createSignedUrls(paths, 3600); (data || []).forEach(d => { if (d.signedUrl) S.data.vph[d.path] = d.signedUrl; }); } catch (e) { console.warn(e); } }
  return rows;
};

/* ----- navigation, per role ----- */
function gateNav() {
  const r = S.me?.role, pr = isPrincipalMe();
  const drop = a => a.map(g => [g[0], g[1].filter(x => x[0] !== "gatepass" && x[0] !== "visitors")]).filter(g => g[1].length || !/^Gate/.test(g[0]));
  ["student", "faculty", "hod", "office", "admin"].forEach(k => { NAV[k] = drop(NAV[k]); });
  if (r === "student") NAV.student.find(g => g[0] === "Services")?.[1].push(["gatepass", "Gate Pass", "id"]);
  else if (r === "faculty" || r === "hod" || r === "office") NAV[r].push(["Gate", [["gatepass", "Gate Pass", "id"], ...(pr || r === "office" ? [["visitors", "Visitors", "users"]] : [])]]);
  else if (r === "admin") (NAV.admin.find(g => g[0] === "Office") || NAV.admin[NAV.admin.length - 1])[1].push(["gatepass", "Gate Passes", "id"], ["visitors", "Visitors", "users"]);
  if (r === "faculty" || r === "hod") { const b = BOTTOM[r]; if (b && !b.includes("gatepass") && b.length > 4) b.length = 4; }
}
{ const _lm = loadMe; loadMe = async () => { await _lm(); gateNav(); }; }

/* ----- pass cards ----- */
function gpTrail(g) {
  const bits = [];
  if (g.kind === "student") bits.push(g.hod_at ? (g.status === "rejected" && !g.final_at ? `HOD: rejected` : `HOD: approved${gpWho(g.hod_by) ? " · " + esc(gpWho(g.hod_by)) : ""}`) : (g.status === "pending_hod" ? "HOD: waiting" : ""));
  bits.push(g.final_at ? (g.status === "rejected" ? "Principal: rejected" : `Principal: approved${gpWho(g.final_by) ? " · " + esc(gpWho(g.final_by)) : ""}`) : (g.status === "pending_principal" ? "Principal: waiting" : ""));
  const rem = g.final_remark || g.hod_remark;
  return `<div class="muted" style="font-size:.78rem">${bits.filter(Boolean).join(" → ")}${rem && g.status === "rejected" ? `<br>Reason: ${esc(rem)}` : ""}</div>`;
}
function gpUse(g) { if (g.return_at) return `<div class="gp-use ok">Returned ${gpAt(g.return_at)} (left ${gpAt(g.exit_at)})</div>`; if (g.exit_at) return `<div class="gp-use warn">Left the gate at ${gpAt(g.exit_at)}. Not yet returned.</div>`; return ""; }
function gpCard(g, o = {}) {
  const st = GP_STATUS[g.status] || [g.status, ""];
  const mine = g.person_id === S.me.id;
  return `<div class="gp-card"><div class="row between"><div style="min-width:0"><b>${esc(o.who ? g.person_name : gpFmtD(g.pass_date))}</b><div class="muted" style="font-size:.8rem">${o.who ? `${esc(g.class_label || "")}${g.person_ref ? " · " + esc(g.person_ref) : ""} · ${gpFmtD(g.pass_date)}` : `${esc(gpNo(g))}${g.shift ? " · " + esc(g.shift) : ""}`}</div></div>${badge(st[0], st[1])}</div>
    <p style="margin:6px 0">${esc(g.reason)}</p><div class="gp-meta"><span>Out ${gpT(g.out_time)}</span><span>In ${gpT(g.in_time)}</span>${o.who && g.shift ? `<span>${esc(g.shift)}</span>` : ""}</div>${gpTrail(g)}${gpUse(g)}
    <div class="row" style="margin-top:8px;flex-wrap:wrap">${o.actions || ""}${g.status === "approved" && mine && !g.return_at ? `<button class="btn btn-primary btn-sm" data-act="gp-qr" data-id="${g.id}">${icon("id", "sm")} Show QR</button>` : ""}${g.status === "approved" && mine ? `<button class="btn btn-ghost btn-sm" data-act="gp-print" data-id="${g.id}">${icon("download", "sm")} Print pass</button>` : ""}${mine && !g.exit_at && ["pending_hod", "pending_principal", "approved"].includes(g.status) ? `<button class="btn btn-ghost btn-sm" data-act="gp-cancel" data-id="${g.id}">Cancel</button>` : ""}</div></div>`;
}
const gpApproveBtns = g => `<button class="btn btn-primary btn-sm" data-act="gp-ok" data-id="${g.id}">Approve</button><button class="btn btn-ghost btn-sm" data-act="gp-no" data-id="${g.id}">Reject</button>`;

/* ----- the page for students, staff, HOD, office, admin ----- */
function gpView() {
  const all = S.data.gatepasses || [], me = S.me, isStu = me.role === "student", sp = S.sp || {};
  const mine = all.filter(g => g.person_id === me.id);
  const forHod = me.role === "hod" ? all.filter(g => g.status === "pending_hod" && g.person_id !== me.id) : [];
  const forPrin = isPrincipalMe() ? all.filter(g => g.status === "pending_principal" && g.person_id !== me.id) : [];
  const ident = isStu ? `${esc(me.full_name)} · ${esc(sectionLabel(mySection()))}` : `${esc(me.full_name)} · ${esc(deptName(me.department_id) || "")}`;
  const apprSec = (title, list) => list.length ? `<section class="card stack"><div class="row between"><h3 style="margin:0">${title}</h3>${badge(list.length + " waiting", "warn")}</div>${list.map(g => gpCard(g, { who: true, actions: gpApproveBtns(g) })).join("")}</section>` : "";
  const form = me.role === "admin" ? "" : `<section class="card stack"><h3 style="margin:0">${icon("id")} New gate pass</h3><div class="muted" style="font-size:.85rem">${ident}</div>
    <form data-form="gp-new" novalidate class="stack"><div class="form-grid">
      ${fld({ n: "date", l: "Date", type: "date", req: true, val: gpIST(), attrs: `min="${gpIST()}" max="${new Date(Date.now() + (5.5 + 168) * 3600e3).toISOString().slice(0, 10)}"` })}
      ${fld({ n: "shift", l: "Shift", opts: ["I Shift", "II Shift"], blank: "–" })}
      ${fld({ n: "out_time", l: "Out time", type: "time", req: true })}
      ${fld({ n: "in_time", l: "In time (if returning)", type: "time" })}
      ${fld({ n: "reason", l: "Reason", type: "textarea", req: true, full: true, ph: "Why do you need to leave the campus?", attrs: 'maxlength="300" rows="2"' })}</div>
      <div class="muted" style="font-size:.8rem">${isStu ? "Goes to your HOD, then the Principal." : "Goes to the Principal for approval."} Show the approved pass at the gate.</div>
      <button class="btn btn-primary" type="submit" data-busy="Sending…">Request gate pass</button></form></section>`;
  const adminAll = me.role === "admin" ? `<section class="card stack"><h3 style="margin:0">All gate passes</h3>${all.length ? all.slice(0, 60).map(g => gpCard(g, { who: true, actions: `<button class="btn btn-ghost btn-sm" data-act="gp-edit" data-id="${g.id}">${icon("pencil", "sm")} Edit</button><button class="btn btn-ghost btn-sm" style="color:var(--bad,#D92D20)" data-act="gp-del" data-id="${g.id}">${icon("trash", "sm")} Delete</button>` })).join("") : empty("No gate passes yet.", "id")}</section>` : "";
  return `${pageHead("Gate pass", "Ask permission to go out during college hours. The Principal approves; gate security checks the approved pass.")}
  ${apprSec("Student passes waiting for you (HOD)", forHod)}${apprSec("Waiting for Principal approval", forPrin)}${form}
  ${me.role === "admin" ? adminAll : `<section class="card stack"><h3 style="margin:0">My gate passes</h3>${mine.length ? mine.map(g => gpCard(g)).join("") : empty("You have not asked for a gate pass yet.", "id")}</section>`}`;
}
["student", "faculty", "hod", "office", "admin"].forEach(r => { LOAD[r].gatepass = () => need(["gatepasses"]); VIEWS[r].gatepass = gpView; });

FORM["gp-new"] = async (v, btn) => {
  const done = await busyBtn(btn);
  try { await q(sb.rpc("gate_pass_request", { p_reason: v.reason, p_date: v.date, p_out: v.out_time || null, p_in: v.in_time || null, p_shift: v.shift || null })); toast("Gate pass requested"); await refresh(); } finally { done(); }
};
ACT["gp-ok"] = async t => { const done = await busyBtn(t); try { await q(sb.rpc("gate_pass_decide", { p_id: t.dataset.id, p_ok: true, p_remark: null })); toast("Approved"); await refresh(); } catch (e) { toast(errMsg(e), "bad"); } finally { done(); } };
ACT["gp-no"] = t => { S.ui.gpRej = t.dataset.id; openModal({ title: "Reject gate pass", body: `<form id="gp-rej" data-form="gp-rej" novalidate class="stack">${fld({ n: "remark", l: "Reason for rejecting", type: "textarea", req: true, attrs: 'maxlength="200" rows="3"' })}</form>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-bad" type="submit" form="gp-rej" data-busy="Saving…">Reject</button>` }); };
FORM["gp-rej"] = async (v, btn) => { const done = await busyBtn(btn); try { await q(sb.rpc("gate_pass_decide", { p_id: S.ui.gpRej, p_ok: false, p_remark: v.remark })); closeModal(); toast("Rejected"); await refresh(); } finally { done(); } };
ACT["gp-cancel"] = t => confirmBox("Cancel this gate pass?", "The pass will no longer be valid.", "Cancel pass", async () => { await q(sb.rpc("gate_pass_cancel", { p_id: t.dataset.id })); toast("Gate pass cancelled"); await refresh(); });
ACT["gp-print"] = t => {
  const g = (S.data.gatepasses || []).find(x => x.id === t.dataset.id); if (!g) return; const st = S.settings || {}, stu = g.kind === "student";
  const stamp = (id, at) => id || at ? `<div class="stp">Approved digitally${gpWho(id) ? "<br>" + esc(gpWho(id)) : ""}<br>${esc(gpAtD(at))}</div>` : "";
  printHTML("Gate pass", `<style>.gpp{font-family:"Times New Roman",serif;max-width:720px;margin:30px auto;border:1px solid #888;padding:34px 40px;position:relative}.gpp h2{text-align:center;margin:0;font-size:20px}.gpp .pl{text-align:center;font-size:13px;margin:4px 0 14px}.gpp h3{text-align:center;text-decoration:underline;margin:0 0 18px}.gpp .r{text-align:right;font-weight:bold;margin-bottom:14px}.gpp p{margin:16px 0;font-size:15px}.gpp b{font-weight:bold}.gpp u{display:inline-block;max-width:100%;box-sizing:border-box;min-width:150px;border-bottom:1px solid #000;padding:0 8px;text-decoration:none}.gpp .two{display:flex;gap:30px}.gpp .two p{flex:1}.gpp .sig{display:flex;justify-content:space-between;margin-top:70px;font-weight:bold;font-size:14px}.gpp .stp{font-weight:normal;font-size:11px;color:#14532D;margin-bottom:6px}.gpp .no{margin-top:26px;font-size:11px;color:#555}</style>
  <div class="gpp"><h2>${esc((st.college_name || "").toUpperCase())}</h2><div class="pl">${esc((st.college_place || "").toUpperCase())}</div><h3>GATE PASS</h3><div class="r">DATE: ${esc(gpFmtD(g.pass_date))}</div>
  <p><b>Name of the ${stu ? "Student" : "Staff"} :</b> <u style="min-width:380px">${esc(g.person_name)}</u></p>
  <div class="two"><p><b>${stu ? "Class &amp; Section" : "Department"}:</b> <u>${esc(g.class_label || "")}</u></p><p><b>Shift :</b> <u style="min-width:110px">${esc(g.shift || "")}</u></p></div>
  <p><b>Reason:</b> <u style="min-width:420px">${esc(g.reason)}</u></p>
  <div class="two"><p><b>Out Time:</b> <u>${g.out_time ? gpT(g.out_time) : ""}</u></p><p><b>In Time:</b> <u style="min-width:110px">${g.in_time ? gpT(g.in_time) : ""}</u></p></div>
  <div class="sig"><div>${stu ? stamp(g.hod_by, g.hod_at) + "HOD" : "SIGNATURE OF THE STAFF"}</div><div style="text-align:right">${stamp(g.final_by, g.final_at)}PRINCIPAL</div></div>
  <div class="no">Pass no. ${esc(gpNo(g))}${g.person_ref ? " · " + esc(g.person_ref) : ""} · Digitally approved in Tagore Connect. Valid only on the date shown.</div></div>`);
};

/* ----- gate security: today's passes ----- */
const gpOutNow = all => all.filter(g => g.exit_at && !g.return_at);
VIEWS.security.dashboard = () => {
  const all = (S.data.gatepasses || []).filter(g => g.status === "approved"), today = gpIST();
  const todays = all.filter(g => g.pass_date === today || (g.exit_at && !g.return_at)), out = gpOutNow(all);
  const inside = (S.data.visitors || []).filter(v => !v.out_at).length;
  const act = g => g.return_at ? "" : g.exit_at ? `<button class="btn btn-primary btn-sm" data-act="gp-mark" data-id="${g.id}" data-w="in">Mark IN (returned)</button>` : g.pass_date === today ? `<button class="btn btn-primary btn-sm" data-act="gp-mark" data-id="${g.id}" data-w="out">Mark OUT (leaving)</button>` : "";
  const order = g => g.return_at ? 2 : g.exit_at ? 0 : 1;
  return `${pageHead("Gate", `${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} · approved gate passes and visitors`, `<a class="btn btn-ghost" href="#visitors">${icon("users", "sm")} Register visitor</a>`)}
  <button class="btn btn-primary gp-scanbig" data-act="gp-scan"><span>${icon("id")}</span><b>Scan gate pass QR</b><small>Student or staff shows the QR from their login</small></button>
  <a class="btn btn-primary gp-scanbig" href="#late" style="background:linear-gradient(90deg,#0E7A58,#15966B);box-shadow:0 10px 24px rgba(21,150,107,.3);text-decoration:none;color:#fff"><span>${icon("clock")}</span><b>Student Late Register</b><small>Scan the student ID card to note late arrival</small></a>
  <div class="grid g4">${stat("Passes today", todays.length, "approved", "id", "")}${stat("Out of campus", out.length, "not yet returned", "clock", out.length ? "warn" : "")}${stat("Visitors inside", inside, "not yet left", "users", "")}</div>
  <section class="card stack"><h3 style="margin:0">Approved gate passes</h3><span class="muted" style="font-size:.82rem">Check the person's ID card, then tap Mark OUT. Mark IN when they return.</span>
    ${todays.length ? todays.sort((a, b) => order(a) - order(b)).map(g => gpCard(g, { who: true, actions: act(g) })).join("") : empty("No approved gate passes for today.", "id")}</section>`;
};
LOAD.security.dashboard = () => need(["gatepasses", "visitors"]);
ACT["gp-mark"] = async t => { const done = await busyBtn(t); try { await q(sb.rpc("gate_pass_mark", { p_id: t.dataset.id, p_what: t.dataset.w })); toast(t.dataset.w === "out" ? "Marked out" : "Marked in"); await refresh(); } catch (e) { toast(errMsg(e), "bad"); } finally { done(); } };

/* ----- visitors: register with photo (security) and the log (everyone allowed) ----- */
async function vShrink(file, max = 900) {
  let src, w, h; try { src = await createImageBitmap(file); w = src.width; h = src.height; } catch (_) { const u = URL.createObjectURL(file); src = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = u; }); w = src.naturalWidth; h = src.naturalHeight; }
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return { blob: await new Promise(r => c.toBlob(r, "image/jpeg", .82)), url: c.toDataURL("image/jpeg", .7) };
}
document.addEventListener("change", async e => {
  if (e.target.id !== "v-photo" || !e.target.files[0]) return;
  try { const r = await vShrink(e.target.files[0]); S.ui.vBlob = r.blob; const p = document.getElementById("v-prev"); if (p) { p.src = r.url; p.hidden = false; } const l = document.getElementById("v-photo-lbl"); if (l) l.lastChild.textContent = " Retake photo"; } catch (err) { toast("Could not read that photo. Try again.", "bad"); }
});
const meetLabel = v => v.meet + (v.whom ? " · " + v.whom : "");
function visitorCard(v, canAct) {
  const img = S.data.vph?.[v.photo_path];
  return `<div class="v-card"><button class="v-ph" ${img ? `data-act="v-zoom" data-id="${v.id}"` : "disabled"} aria-label="Photo">${img ? `<img src="${esc(img)}" alt="">` : icon("user")}</button>
    <div style="min-width:0;flex:1"><div class="row between"><b>${esc(v.name)}</b>${v.out_at ? badge("Left " + gpAt(v.out_at), "") : badge("Inside", "warn")}</div>
      <div class="muted" style="font-size:.8rem">To meet: ${esc(meetLabel(v))} · ${gpAtD(v.in_at)}</div><div style="font-size:.88rem;margin:3px 0">${esc(v.purpose)}</div>
      <div class="muted" style="font-size:.76rem">${[v.phone, v.vehicle, v.id_proof ? "ID: " + v.id_proof : ""].filter(Boolean).map(esc).join(" · ")}</div>
      ${canAct && !v.out_at ? `<button class="btn btn-ghost btn-sm" style="margin-top:6px" data-act="v-out" data-id="${v.id}">Mark left</button>` : ""}</div></div>`;
}
function visitorLog(canAct) {
  const rng = S.ui.vRange || "today", today = gpIST(), rows = (S.data.visitors || []).filter(v => rng === "all" || (rng === "week" ? Date.now() - new Date(v.in_at) < 7 * 864e5 : new Date(new Date(v.in_at).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10) === today));
  return `<section class="card stack"><div class="row between"><h3 style="margin:0">Visitor log</h3>${chips("vRange", [["today", "Today"], ["week", "7 days"], ["all", "All"]], rng)}</div>${rows.length ? rows.map(v => visitorCard(v, canAct)).join("") : empty("No visitors in this period.", "users")}</section>`;
}
VIEWS.security.visitors = () => `${pageHead("Visitors", "Register anyone who comes to meet the Principal or the office. Take their photo at the gate.")}
  <section class="card stack"><h3 style="margin:0">${icon("users")} New visitor</h3><form data-form="visitor-add" novalidate class="stack"><div class="form-grid">
    <div class="field full"><label>Visitor photo <span class="req">*</span></label><div class="v-cam"><img id="v-prev" alt="" hidden><label class="btn btn-ghost" for="v-photo" id="v-photo-lbl">${icon("upload")} Take photo</label><input type="file" id="v-photo" accept="image/*" capture="environment" hidden></div></div>
    ${fld({ n: "name", l: "Visitor name", req: true, attrs: 'maxlength="100" autocomplete="off"' })}
    ${fld({ n: "phone", l: "Mobile number", type: "tel", attrs: 'inputmode="tel" maxlength="15" data-pattern="^[0-9+ -]{6,15}$" data-msg="Enter a valid mobile number."' })}
    ${fld({ n: "meet", l: "Wants to meet", req: true, val: "Principal", opts: ["Principal", "Office", "Other"], blank: "Select…" })}
    ${fld({ n: "whom", l: "Person / department (optional)", attrs: 'maxlength="100"' })}
    ${fld({ n: "purpose", l: "Purpose of visit", type: "textarea", req: true, full: true, attrs: 'maxlength="300" rows="2"' })}
    ${fld({ n: "vehicle", l: "Vehicle no. (optional)", attrs: 'maxlength="20" autocapitalize="characters"' })}
    ${fld({ n: "id_proof", l: "ID checked", opts: ["Aadhaar", "Driving licence", "Voter ID", "PAN", "Other", "None shown"], blank: "Select…", hint: "Only note which ID was shown. Do not type the ID number." })}</div>
    <button class="btn btn-primary" type="submit" data-busy="Saving…">Register visitor</button></form></section>${visitorLog(true)}`;
LOAD.security.visitors = () => { S.ui.vBlob = null; return need(["visitors"]); };
["faculty", "hod", "office", "admin"].forEach(r => { LOAD[r].visitors = () => need(["visitors"]); VIEWS[r].visitors = () => `${pageHead("Visitors", "People who came to meet the Principal or the office, registered by gate security.")}${visitorLog(r === "admin" || r === "office")}`; });
FORM["visitor-add"] = async (v, btn) => {
  if (!S.ui.vBlob) throw new Error("Take the visitor's photo first.");
  const done = await busyBtn(btn);
  try {
    const path = `v/${Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, "0")).join("")}.jpg`, up = await sb.storage.from("visitor-photos").upload(path, S.ui.vBlob, { contentType: "image/jpeg" }); if (up.error) throw up.error;
    await q(sb.from("visitors").insert({ name: v.name.trim(), phone: v.phone || null, purpose: v.purpose.trim(), meet: v.meet, whom: v.whom ? v.whom.trim() : null, vehicle: v.vehicle ? v.vehicle.trim().toUpperCase() : null, id_proof: v.id_proof || null, photo_path: path, logged_by: S.me.id }));
    S.ui.vBlob = null; toast("Visitor registered"); await refresh();
  } finally { done(); }
};
ACT["v-out"] = async t => { const done = await busyBtn(t); try { await q(sb.from("visitors").update({ out_at: new Date().toISOString() }).eq("id", t.dataset.id)); toast("Marked as left"); await refresh(); } catch (e) { toast(errMsg(e), "bad"); } finally { done(); } };
ACT["v-zoom"] = t => { const v = (S.data.visitors || []).find(x => x.id === t.dataset.id), img = S.data.vph?.[v?.photo_path]; if (!v || !img) return; openModal({ title: v.name, body: `<img src="${esc(img)}" alt="" style="width:100%;border-radius:14px"><p class="muted" style="margin:8px 0 0">${esc(meetLabel(v))} · ${esc(gpAtD(v.in_at))}</p>`, foot: `<button class="btn btn-ghost" data-act="close-modal">Close</button>` }); };


/* ----- QR gate pass: the person shows it, security scans it and sees the live status ----- */
const gpUrl = g => location.origin + location.pathname + "#gp=" + g.id;
const gpVerify = key => q(sb.rpc("gate_pass_verify", { p_key: key }));
const gpKeyOf = txt => { const t = String(txt || "").trim(); const m = t.match(/#gp=([0-9a-f-]{6,36})/i); if (m) return m[1]; if (/^(gp-)?[0-9a-f-]{6,36}$/i.test(t)) return t; return ""; };
function gpDetail(g) {
  const hod = g.hod_name || "", fin = g.final_name || "";
  const appr = [g.kind === "student" && g.hod_at ? `HOD${hod ? " " + esc(hod) : ""} (${gpAtD(g.hod_at)})` : "", g.final_at ? `Principal${fin ? " " + esc(fin) : ""} (${gpAtD(g.final_at)})` : ""].filter(Boolean).join("<br>");
  return `<div class="gpq-rows"><div><span>Name</span><b>${esc(g.person_name)}</b></div><div><span>${g.kind === "student" ? "Class · Reg no" : "Department"}</span><b>${esc([g.class_label, g.person_ref].filter(Boolean).join(" · ") || "–")}</b></div>
  <div><span>Date</span><b>${gpFmtD(g.pass_date)}</b></div><div><span>Time</span><b>Out ${gpT(g.out_time)} · In ${gpT(g.in_time)}</b></div>
  <div><span>Reason</span><b>${esc(g.reason)}</b></div><div><span>Approved by</span><b>${appr || "–"}</b></div><div><span>Pass no</span><b>${esc(gpNo(g))}</b></div></div>`;
}
ACT["gp-qr"] = async t => {
  const id = t.dataset.id, g = (S.data.gatepasses || []).find(x => x.id === id); if (!g) return;
  openModal({ title: "Gate pass QR", body: `<div class="gpq-qr"><div id="gp-qrbox" class="gpq-box"></div><div class="gpq-no">${esc(gpNo(g))}</div><p class="muted" style="font-size:.8rem;margin:4px 0 0">Show this QR to the gate security. They scan it and see your approved pass.</p></div><div id="gpq-det">${gpDetail(g)}</div>` });
  setTimeout(() => { const b = document.getElementById("gp-qrbox"); if (!b) return; if (window.QRCode) new QRCode(b, { text: gpUrl(g), width: 220, height: 220, colorDark: "#0B2545", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M }); else b.innerHTML = `<b class="mono">${esc(gpNo(g))}</b>`; }, 40);
  try { const v = await gpVerify(id); const d = document.getElementById("gpq-det"); if (d) d.innerHTML = gpDetail(v); } catch (_) { }
};
function gpVerdict(g) {
  const today = g.today;
  if (g.status !== "approved") return ["bad", "NOT APPROVED", (GP_STATUS[g.status] || [g.status])[0]];
  if (g.return_at) return ["mute", "ALREADY RETURNED", `Left ${gpAt(g.exit_at)}, back ${gpAt(g.return_at)}`];
  if (g.exit_at) return ["warn", "OUT OF CAMPUS", `Left at ${gpAt(g.exit_at)}. Mark IN when back.`];
  if (g.pass_date < today) return ["bad", "EXPIRED", `This pass was for ${gpFmtD(g.pass_date)}`];
  if (g.pass_date > today) return ["warn", "NOT TODAY", `Valid on ${gpFmtD(g.pass_date)}`];
  return ["ok", "APPROVED · ALLOW", "Valid today"];
}
function gpStop() { const v = S.ui.gpStream; if (v) { v.getTracks().forEach(t => t.stop()); S.ui.gpStream = null; } S.ui.gpScan = false; }
async function gpShow(key) {
  gpStop(); openModal({ title: "Gate pass", body: `<div class="muted" style="padding:24px;text-align:center">Checking pass…</div>` });
  try {
    const g = await gpVerify(key), [cls, head, sub] = gpVerdict(g), canMark = ["security", "admin"].includes(S.me?.role) && g.status === "approved" && !g.return_at && (g.exit_at || g.pass_date === g.today);
    const act = g.exit_at ? "in" : "out";
    const body = document.querySelector(".modal-b") || document.querySelector(".modal");
    body.innerHTML = `<div class="gpq-verdict ${cls}"><b>${head}</b><span>${esc(sub)}</span></div>${gpDetail(g)}${canMark ? `<button class="btn btn-primary" style="width:100%;margin-top:12px" data-act="gp-mark2" data-id="${g.id}" data-w="${act}">${act === "out" ? "Mark OUT (let them leave)" : "Mark IN (returned)"}</button>` : ""}<button class="btn btn-ghost" style="width:100%;margin-top:8px" data-act="gp-scan">Scan another</button>`;
  } catch (e) { const body = document.querySelector(".modal-b") || document.querySelector(".modal"); body.innerHTML = `<div class="gpq-verdict bad"><b>NOT FOUND</b><span>${esc(errMsg(e))}</span></div><button class="btn btn-ghost" style="width:100%;margin-top:10px" data-act="gp-scan">Try again</button>`; }
}
ACT["gp-mark2"] = async t => { const done = await busyBtn(t); try { await q(sb.rpc("gate_pass_mark", { p_id: t.dataset.id, p_what: t.dataset.w })); toast(t.dataset.w === "out" ? "Marked out" : "Marked in"); closeModal(); await refresh(); } catch (e) { toast(errMsg(e), "bad"); } finally { done(); } };
ACT["gp-scan"] = async () => {
  gpStop();
  openModal({ title: "Scan gate pass", body: `<div class="gpq-cam"><video id="gp-vid" playsinline muted></video><i class="gpq-frame"></i></div><p id="gp-cammsg" class="muted" style="font-size:.8rem;text-align:center;margin:8px 0">Point the camera at the QR code.</p>
  <form data-form="gp-code" novalidate class="row" style="gap:8px"><input class="input" name="code" placeholder="or type pass no, e.g. GP-1A2B3C" autocomplete="off" style="flex:1"><button class="btn btn-primary">Check</button></form>` });
  const msg = t => { const m = document.getElementById("gp-cammsg"); if (m) m.textContent = t; };
  if (!navigator.mediaDevices?.getUserMedia) return msg("Camera not available here. Type the pass number, or scan with your phone's camera app.");
  if (!("BarcodeDetector" in window)) return msg("This browser cannot scan inside the app. Scan with your phone's camera app (it opens the pass), or type the pass number.");
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); S.ui.gpStream = stream; S.ui.gpScan = true;
    const vid = document.getElementById("gp-vid"); if (!vid) return gpStop(); vid.srcObject = stream; await vid.play();
    const det = new BarcodeDetector({ formats: ["qr_code"] });
    const loop = async () => { if (!S.ui.gpScan || !document.getElementById("gp-vid")) return gpStop(); try { const r = await det.detect(vid); const k = r[0] && gpKeyOf(r[0].rawValue); if (k) return gpShow(k); } catch (_) { } setTimeout(loop, 250); };
    loop();
  } catch (e) { msg("Camera blocked. Allow camera access, or type the pass number."); }
};
FORM["gp-code"] = async v => { const k = gpKeyOf(v.code); if (!k) throw new Error("Enter the pass number from the pass, like GP-1A2B3C."); gpShow(k); };
document.addEventListener("click", e => { if (S.ui?.gpScan && e.target.closest?.(".modal-x,[data-act='close-modal'],.modal-bg")) gpStop(); });

/* opened from a scanned link: .../#gp=<id> */
{
  const grab = () => { const m = location.hash.match(/^#gp=([0-9a-f-]{6,36})/i); if (!m) return; try { sessionStorage.setItem("gp_pending", m[1]); } catch (_) { } history.replaceState(null, "", location.pathname + location.search); };
  grab(); window.addEventListener("hashchange", grab);
  setInterval(() => { let k = ""; try { k = sessionStorage.getItem("gp_pending") || ""; } catch (_) { } if (!k || !S.me || !S.settings) return; try { sessionStorage.removeItem("gp_pending"); } catch (_) { } gpShow(k); }, 700);
}


/* ----- admin: edit or delete any gate pass ----- */
ACT["gp-edit"] = t => {
  const g = (S.data.gatepasses || []).find(x => x.id === t.dataset.id); if (!g) return; S.ui.gpEdit = g.id;
  openModal({ title: `Edit ${gpNo(g)} · ${g.person_name}`, body: `<form id="gp-edit" data-form="gp-edit" novalidate class="stack"><div class="form-grid">
    ${fld({ n: "date", l: "Date", type: "date", req: true, val: g.pass_date })}
    ${fld({ n: "shift", l: "Shift", opts: ["I Shift", "II Shift"], blank: "–", val: g.shift || "" })}
    ${fld({ n: "out_time", l: "Out time", type: "time", req: true, val: (g.out_time || "").slice(0, 5) })}
    ${fld({ n: "in_time", l: "In time", type: "time", val: (g.in_time || "").slice(0, 5) })}
    ${fld({ n: "status", l: "Status", req: true, opts: Object.entries(GP_STATUS).map(([k, v]) => [k, v[0]]), val: g.status, full: true })}
    ${fld({ n: "reason", l: "Reason", type: "textarea", req: true, full: true, val: g.reason, attrs: 'maxlength="300" rows="3"' })}</div></form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" form="gp-edit" type="submit" data-busy="Saving…">Save changes</button>` });
};
FORM["gp-edit"] = async (v, btn) => {
  const done = await busyBtn(btn);
  try { await q(sb.rpc("gate_pass_admin_save", { p_id: S.ui.gpEdit, p_date: v.date, p_shift: v.shift || null, p_out: v.out_time, p_in: v.in_time || null, p_reason: v.reason, p_status: v.status })); closeModal(); toast("Gate pass updated"); await refresh(); } finally { done(); }
};
ACT["gp-del"] = t => confirmBox("Delete this gate pass?", "It is removed for good, including its approval history. This cannot be undone.", "Delete", async () => { await q(sb.rpc("gate_pass_admin_delete", { p_id: t.dataset.id })); toast("Gate pass deleted"); await refresh(); }, true);

/* boot() is called at the end of erp.js, after every page is registered */


/* ================= Student late register =================
   Gate security scans the Roll No. QR on the student's ID card. The date and time are stored.
   Students see their own entries. Admin and HOD see the report by department and year. */
const lateT = ts => ts ? new Date(ts).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "";
const lateD = d => d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
const lateYear = y => y ? (ROMAN[y] || y) + " year" : "–";
FETCH.lateToday = () => q(sb.from("student_late_entries").select("*").eq("late_date", gpIST()).order("scanned_at", { ascending: false }));
FETCH.myLate = () => q(sb.from("student_late_entries").select("*").eq("student_id", S.me.id).order("late_date", { ascending: false }).limit(300));
FETCH.lateRep = () => { const a = S.ui.lFrom, b = S.ui.lTo; return fetchAll(() => sb.from("student_late_entries").select("*").gte("late_date", a).lte("late_date", b).order("late_date", { ascending: false }).order("scanned_at", { ascending: false })); };

/* ----- security: scanner + today's list ----- */
NAV.security[0][1].push(["late", "Late Register", "clock"]); BOTTOM.security.push("late");
VIEWS.security.late = () => {
  const rows = S.data.lateToday || [];
  return `${pageHead("Student Late Register", `${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} · scan the student's ID card`)}
  <button class="btn btn-primary gp-scanbig" data-act="late-scan"><span>${icon("clock")}</span><b>Scan student ID card</b><small>The QR on the ID card holds the College Roll No.</small></button>
  <section class="card stack"><h3 style="margin:0">Type or scan with a handheld scanner</h3>
    <form data-form="late-code" novalidate class="row" style="gap:8px"><input class="input" name="roll" placeholder="College Roll No." autocomplete="off" autocapitalize="characters" style="flex:1"><button class="btn btn-primary" type="submit">Add late entry</button></form></section>
  <div class="grid g4">${stat("Late today", rows.length, "students", "clock", rows.length ? "warn" : "")}</div>
  <section class="card stack"><h3 style="margin:0">Late today</h3>
    ${table(["Time", "Roll No.", "Name", "Class"], rows.map(r => `<tr><td>${esc(lateT(r.scanned_at))}</td><td class="mono">${esc(r.roll_no)}</td><td><b>${esc(r.student_name)}</b></td><td>${esc(r.class_label || "–")}</td></tr>`), "No late entries yet today.")}</section>`;
};
LOAD.security.late = () => need(["lateToday"]);
const lateBox = () => document.querySelector(".modal-b") || document.querySelector(".modal");
async function lateRecord(roll) {
  gpStop(); openModal({ title: "Late entry", body: `<div class="muted" style="padding:24px;text-align:center">Saving…</div>` });
  try {
    const r = await q(sb.rpc("record_late_entry", { p_roll: roll })), dup = r.status === "duplicate";
    S.ui.lateDirty = true;
    lateBox().innerHTML = `<div class="gpq-verdict ${dup ? "warn" : "ok"}"><b>${dup ? "ALREADY RECORDED TODAY" : "LATE ENTRY SAVED"}</b><span>${dup ? "First scan was at " : "Time: "}${esc(lateT(r.at))}</span></div>
    <div class="gpq-rows"><div><span>Name</span><b>${esc(r.name)}</b></div><div><span>Roll No.</span><b>${esc(r.roll_no)}</b></div><div><span>Class</span><b>${esc(r.class || "–")}</b></div><div><span>Department</span><b>${esc(r.department || "–")}</b></div></div>
    <button class="btn btn-primary" style="width:100%;margin-top:12px" data-act="late-scan">Scan next student</button><button class="btn btn-ghost" style="width:100%;margin-top:8px" data-act="late-done">Done</button>`;
  } catch (e) {
    lateBox().innerHTML = `<div class="gpq-verdict bad"><b>NOT SAVED</b><span>${esc(errMsg(e))}</span></div><button class="btn btn-primary" style="width:100%;margin-top:10px" data-act="late-scan">Scan again</button><button class="btn btn-ghost" style="width:100%;margin-top:8px" data-act="late-done">Close</button>`;
  }
}
async function lateAfter() { if (!S.ui.lateDirty) return; S.ui.lateDirty = false; if (S.route === "late") { try { await refresh(); } catch (_) { } } }
ACT["late-done"] = () => { closeModal(); lateAfter(); };
ACT["late-scan"] = async () => {
  gpStop();
  openModal({ title: "Scan student ID card", body: `<div class="gpq-cam"><video id="gp-vid" playsinline muted></video><i class="gpq-frame"></i></div><p id="gp-cammsg" class="muted" style="font-size:.8rem;text-align:center;margin:8px 0">Point the camera at the QR on the ID card.</p>
  <form data-form="late-code" novalidate class="row" style="gap:8px"><input class="input" name="roll" placeholder="or type College Roll No." autocomplete="off" autocapitalize="characters" style="flex:1"><button class="btn btn-primary">Add</button></form>` });
  const msg = t => { const m = document.getElementById("gp-cammsg"); if (m) m.textContent = t; };
  if (!navigator.mediaDevices?.getUserMedia) return msg("Camera not available here. Type the Roll No. below.");
  if (!("BarcodeDetector" in window)) return msg("This browser cannot scan inside the app. Type the Roll No., or use a handheld scanner.");
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); S.ui.gpStream = stream; S.ui.gpScan = true;
    const vid = document.getElementById("gp-vid"); if (!vid) return gpStop(); vid.srcObject = stream; await vid.play();
    const det = new BarcodeDetector({ formats: ["qr_code"] });
    const loop = async () => { if (!S.ui.gpScan || !document.getElementById("gp-vid")) return gpStop(); try { const r = await det.detect(vid); const k = r[0] && String(r[0].rawValue || "").trim(); if (k) return lateRecord(k.slice(0, 40)); } catch (_) { } setTimeout(loop, 250); };
    loop();
  } catch (e) { msg("Camera blocked. Allow camera access, or type the Roll No."); }
};
FORM["late-code"] = async (v, btn, form) => { const k = String(v.roll || "").trim(); if (!k) throw new Error("Type the College Roll No. or scan the ID card."); if (form?.reset) form.reset(); lateRecord(k.slice(0, 40)); };
document.addEventListener("click", e => { if (S.ui?.lateDirty && e.target.closest?.(".modal-x,.modal-bg,[data-act='close-modal']")) setTimeout(lateAfter, 50); });

/* ----- student: my late entries ----- */
NAV.student.find(g => g[0] === "Services")?.[1].push(["mylate", "My Late Entries", "clock"]);
VIEWS.student.mylate = () => {
  const rows = S.data.myLate || [], mo = TODAY.slice(0, 7), inMo = rows.filter(r => r.late_date.startsWith(mo)).length;
  return `${pageHead("My Late Entries", "Days you were marked late at the college gate")}
  <div class="grid g4">${stat("This month", inMo, "late entries", "clock", inMo ? "warn" : "ok")}${stat("Total", rows.length, "all time", "list", "")}</div>
  <section class="card stack">${table(["Date", "Time"], rows.map(r => `<tr><td>${esc(lateD(r.late_date))}</td><td>${esc(lateT(r.scanned_at))}</td></tr>`), "No late entries. Keep it up!")}</section>`;
};
LOAD.student.mylate = () => need(["myLate"]);

/* ----- admin and HOD: report by department and year ----- */
grpPush("admin", /office/i, ["latereport", "Student Late Register", "clock"]); grpPush("hod", /^students/i, ["latereport", "Student Late Register", "clock"]);
const lateFilter = () => {
  const dep = S.ui.lDept || "", yr = S.ui.lYear || "", qs = (S.ui.lQ || "").trim().toLowerCase();
  return (S.data.lateRep || []).filter(r => (!dep || r.department_id === dep) && (!yr || String(r.year) === yr) && (!qs || (r.roll_no + " " + r.student_name).toLowerCase().includes(qs)));
};
function lateView() {
  const isAdmin = S.me.role === "admin", rows = lateFilter(), YRS = [1, 2, 3, 4];
  const stu = new Map(); rows.forEach(r => { const o = stu.get(r.student_id) || { r, n: 0, last: r.late_date }; o.n++; if (r.late_date > o.last) o.last = r.late_date; stu.set(r.student_id, o); });
  const depIds = [...new Set(rows.map(r => r.department_id || ""))].sort((a, b) => (a ? deptName(a) : "~").localeCompare(b ? deptName(b) : "~"));
  const cell = (d, y) => rows.filter(r => (r.department_id || "") === d && (y == null || r.year === y)).length;
  const matrix = table(["Department", ...YRS.map(lateYear), "Total"], depIds.map(d => `<tr><td><b>${esc(d ? deptName(d) : "Not set")}</b></td>${YRS.map(y => `<td>${cell(d, y) || '<span class="faint">–</span>'}</td>`).join("")}<td><b>${cell(d, null)}</b></td></tr>`), "No late entries in this period.");
  const studs = [...stu.values()].sort((a, b) => b.n - a.n || a.r.student_name.localeCompare(b.r.student_name));
  const SHOW = 500;
  return `${pageHead("Student Late Register", isAdmin ? "Late entries scanned at the gate, by department and year" : "Late entries of your department's students", `<button class="btn btn-ghost" data-act="late-xlsx">${icon("download", "sm")} Excel</button>`)}
  <section class="card"><div class="form-grid">
    <div class="field"><label>From</label><input class="input" type="date" value="${esc(S.ui.lFrom)}" max="${TODAY}" data-ui="lFrom" data-reload="1"></div>
    <div class="field"><label>To</label><input class="input" type="date" value="${esc(S.ui.lTo)}" max="${TODAY}" data-ui="lTo" data-reload="1"></div>
    ${isAdmin ? deptSelect("lDept") : ""}
    <div class="field"><label>Year</label><select class="input" data-ui="lYear"><option value="">All years</option>${YRS.map(y => `<option value="${y}" ${S.ui.lYear === String(y) ? "selected" : ""}>${lateYear(y)}</option>`).join("")}</select></div>
    <div class="field"><label>Search</label><input class="input" data-ui="lQ" value="${esc(S.ui.lQ || "")}" placeholder="Roll No. or name" autocomplete="off"></div></div></section>
  <div class="grid g4">${stat("Late entries", rows.length, "in this period", "clock", rows.length ? "warn" : "")}${stat("Students", stu.size, "were late", "users", "")}${stat("Most late", studs[0] ? studs[0].n : "–", studs[0] ? studs[0].r.student_name : "", "alert", "")}</div>
  <section class="card stack"><h3 style="margin:0">Department and year wise</h3>${matrix}</section>
  <section class="card stack"><h3 style="margin:0">Student wise</h3>${table(["Roll No.", "Name", "Department", "Class", "Times late", "Last late"], studs.slice(0, SHOW).map(o => `<tr><td class="mono">${esc(o.r.roll_no)}</td><td><b>${esc(o.r.student_name)}</b></td><td>${esc(o.r.department_id ? deptName(o.r.department_id) : "–")}</td><td>${esc(o.r.class_label || "–")}</td><td>${badge(String(o.n), o.n >= 3 ? "bad" : "warn")}</td><td>${esc(lateD(o.last))}</td></tr>`), "No late entries in this period.")}</section>
  <section class="card stack"><h3 style="margin:0">All entries</h3>${table(["Date", "Time", "Roll No.", "Name", "Department", "Class", ...(isAdmin ? [""] : [])], rows.slice(0, SHOW).map(r => `<tr><td>${esc(lateD(r.late_date))}</td><td>${esc(lateT(r.scanned_at))}</td><td class="mono">${esc(r.roll_no)}</td><td><b>${esc(r.student_name)}</b></td><td>${esc(r.department_id ? deptName(r.department_id) : "–")}</td><td>${esc(r.class_label || "–")}</td>${isAdmin ? `<td><button class="btn btn-ghost btn-sm" data-act="late-del" data-id="${r.id}">Delete</button></td>` : ""}</tr>`), "No late entries in this period.")}${rows.length > SHOW ? `<span class="muted" style="font-size:.8rem">Showing the latest ${SHOW} of ${rows.length}. Narrow the dates, or use Excel for everything.</span>` : ""}</section>`;
}
VIEWS.admin.latereport = lateView; VIEWS.hod.latereport = lateView;
LOAD.admin.latereport = () => { S.ui.lFrom = S.ui.lFrom || TODAY.slice(0, 8) + "01"; S.ui.lTo = S.ui.lTo || TODAY; return need(["lateRep"]); };
LOAD.hod.latereport = LOAD.admin.latereport;
ACT["late-xlsx"] = () => {
  const rows = lateFilter(); if (!rows.length) return toast("No late entries to export.", "bad");
  saveXlsx(`student-late-register-${S.ui.lFrom}-to-${S.ui.lTo}.xlsx`, [["Date", "Time", "Roll No", "Name", "Department", "Year", "Class"], ...rows.map(r => [r.late_date, lateT(r.scanned_at), r.roll_no, r.student_name, r.department_id ? deptName(r.department_id) : "", r.year ? ROMAN[r.year] || r.year : "", r.class_label || ""])], "Late register");
};
ACT["late-del"] = t => confirmBox("Delete this late entry?", "It is removed from the register for good.", "Delete", async () => { await q(sb.from("student_late_entries").delete().eq("id", t.dataset.id)); toast("Entry deleted"); await refresh(); });


/* ---------- One staff member for the same subject in many classes ---------- */
const almultiClasses = subId => {
  const sub = byId(L.subjects, subId); if (!sub) return `<span class="muted">Choose a subject to see its classes.</span>`;
  const taken = new Set(L.allocations.filter(a => a.subject_id === subId).map(a => a.section_id));
  const secs = L.sections.filter(x => x.course_id === sub.course_id);
  return secs.length ? secs.map(x => `<label class="check" style="${taken.has(x.id) ? "opacity:.5" : ""}"><input type="checkbox" name="sec_${x.id}" ${taken.has(x.id) ? "disabled" : ""}> ${esc(sectionLabel(x))}${taken.has(x.id) ? ` <span class="muted">· already has ${esc(staffName(L.allocations.find(a => a.subject_id === subId && a.section_id === x.id)?.faculty_id))}</span>` : ""}</label>`).join("") : `<span class="muted">No classes for this course yet.</span>`;
};
ACT["al-multi"] = () => {
  const dep = S.me.role === "hod" ? S.me.department_id : "", subs = L.subjects.filter(x => !dep || byId(L.courses, x.course_id)?.department_id === dep).sort((a, b) => a.code.localeCompare(b.code)), t = teacherOpts();
  openModal({ title: "One staff member, many classes", body: `<form id="almulti-form" data-form="almulti" novalidate class="form-grid">
    <div class="field full"><label for="am-f">Staff member</label><select class="input" id="am-f" name="faculty_id"><option value="">Select…</option>${t.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select></div>
    <div class="field full"><label for="am-s">Subject</label><select class="input" id="am-s" name="subject_id" data-almulti="1"><option value="">Select…</option>${subs.map(x => `<option value="${x.id}">${esc(`${x.code} – ${x.name} (${byId(L.courses, x.course_id)?.code || ""}, Sem ${x.semester})`)}</option>`).join("")}</select></div>
    <div class="field full"><label>Classes this staff member teaches</label><div class="stack" id="am-secs">${almultiClasses("")}</div><span class="hint">Tick every class. Classes that already have a teacher for this subject are greyed out; edit those from the list.</span></div></form>`,
    foot: `<button class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="almulti-form" data-busy="Saving…">Save</button>` });
};
document.addEventListener("change", e => { if (e.target.dataset?.almulti) { const b = document.getElementById("am-secs"); if (b) b.innerHTML = almultiClasses(e.target.value); } });
FORM.almulti = async v => {
  if (!v.faculty_id) throw new Error("Choose the staff member.");
  if (!v.subject_id) throw new Error("Choose the subject.");
  const rows = Object.keys(v).filter(k => k.startsWith("sec_") && v[k]).map(k => ({ section_id: k.slice(4), subject_id: v.subject_id, faculty_id: v.faculty_id }));
  if (!rows.length) throw new Error("Tick at least one class.");
  await q(sb.from("class_subjects").insert(rows)); await reloadLookups(); closeModal();
  toast(`${staffName(v.faculty_id)} added to ${rows.length} class${rows.length === 1 ? "" : "es"}`); await refresh();
};


/* ---------- Every staff member: My Attendance, Circulars and Events ---------- */
LOAD.staffEv = () => need(["events"]);
const viewStaffEvents = () => {
  const cat = S.ui.evCat || "all", all = S.data.events || [];
  const list = [...all.filter(e => e.event_date >= TODAY).sort((a, b) => a.event_date.localeCompare(b.event_date)), ...all.filter(e => e.event_date < TODAY).sort((a, b) => b.event_date.localeCompare(a.event_date))].filter(e => cat === "all" || e.category === cat);
  return `${pageHead("College events", "Upcoming and past events of the college.")}
  ${chips("evCat", [["all", "All events"], ["Cultural", "Cultural"], ["NSS", "NSS"], ["Sports", "Sports"], ["Technical", "Technical"], ["Academic", "Academic"]], cat)}
  ${list.length ? `<div class="grid g2">${list.map(e => `<section class="card stack"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="date-tile"><b>${parseISO(e.event_date).getDate()}</b><span>${parseISO(e.event_date).toLocaleDateString("en-IN", { month: "short" })}</span></div><div style="flex:1;min-width:0"><div class="row" style="gap:6px">${badge(e.category, EV_TONE[e.category])}${e.event_date < TODAY ? badge("Completed", "plain") : ""}</div><h3 style="margin-top:6px">${esc(e.title)}</h3><div class="muted" style="font-size:.8rem;margin-top:2px">${e.venue ? esc(e.venue) : ""}</div></div></div>
    ${e.description ? `<p style="font-size:.86rem;white-space:pre-wrap">${esc(e.description)}</p>` : ""}${typeof mediaOf === "function" && mediaOf(e).length ? mediaGallery(mediaOf(e)) : ""}</section>`).join("")}</div>` : `<section class="card">${empty("No events to show.", "star")}</section>`}`;
};
["faculty", "hod", "office", "security"].forEach(r => {
  LOAD[r].events = () => (r !== "security" && canView("events") && LOAD.admin.events ? LOAD.admin.events() : LOAD.staffEv());
  VIEWS[r].events = () => (r !== "security" && canView("events") && VIEWS.admin.events ? VIEWS.admin.events() : viewStaffEvents());
});
["office", "security"].forEach(r => { VIEWS[r].notices = viewNotices; LOAD[r].notices = () => need(["notices"]); });
["security", "admin"].forEach(r => { LOAD[r].myatt = LOAD.faculty.myatt; VIEWS[r].myatt = VIEWS.faculty.myatt; });
NAV.faculty[0][1].push(["events", "Events", "star"]);
NAV.hod[0][1].push(["events", "Events", "star"]);
NAV.security[0][1].push(["myatt", "My Attendance", "check"], ["notices", "Circulars", "mega"], ["events", "Events", "star"]);
NAV.admin[0][1].push(["myatt", "My Attendance", "check"]);

/* Office and gate staff can use Leave request and Attendance request when the admin switches them on */
["office", "security"].forEach(r => {
  LOAD[r].myleave = LOAD.faculty.myleave; VIEWS[r].myleave = VIEWS.faculty.myleave;
  LOAD[r].attreq = LOAD.faculty.attreq; VIEWS[r].attreq = VIEWS.faculty.attreq;
});
NAV.security[0][1].push(["myleave", "Leave request", "file"], ["attreq", "Attendance request", "file"]);
{ const _on = officeNav; officeNav = function () { _on(); NAV.office[0][1].push(["myleave", "Leave request", "file"], ["attreq", "Attendance request", "file"]); }; officeNav(); }

{ const _as = ACT["att-save"]; ACT["att-save"] = function (t) { if (S.me?.role === "office" && !canManage("mark_attendance")) { toast("You have view-only access to attendance.", "info"); return; } return _as.apply(this, arguments); }; }

/* ----- Activity log (admin only; the database records password changes, deleted people and fee edits) ----- */
(NAV.admin.find(g => g[0] === "Office") || NAV.admin[NAV.admin.length - 1])[1].push(["activity", "Activity Log", "list"]);
LOAD.admin.activity = async () => { S.data.activity = await q(sb.from("admin_log").select("at,actor_name,action,details").order("at", { ascending: false }).limit(200)) || []; };
const activityAbout = d => {
  if (!d) return "";
  const a = d.after || d, b = d.before;
  if (!a.fee_head) return [d.name, d.role].filter(Boolean).join(" · ");
  const changed = b ? [["amount", "Amount"], ["status", "Status"], ["due_date", "Due date"], ["fee_head", "Fee"]].filter(([k]) => b[k] !== a[k]).map(([k, l]) => `${l}: ${b[k] ?? "-"} → ${a[k] ?? "-"}`) : [];
  return [`${a.fee_head} (₹${a.amount})`, ...changed].join(" · ");
};
VIEWS.admin.activity = () => `${pageHead("Activity Log", "Latest 200 password changes, deletions and fee edits.")}
  <section class="card">${table(["When", "Done by", "Action", "About"], (S.data.activity || []).map(r => `<tr><td>${esc(new Date(r.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }))}</td><td>${esc(r.actor_name || "System")}</td><td>${esc(r.action)}</td><td>${esc(activityAbout(r.details))}</td></tr>`), "Nothing recorded yet.")}</section>`;

/* ----- Login logo: floats, can be dragged and thrown, then comes back home ----- */
(() => {
  let el = null, x = 0, y = 0, vx = 0, vy = 0, held = false, px = 0, py = 0, raf = 0, idle = 0;
  const paint = () => { if (el) el.style.transform = `translate(${x}px,${y}px) scale(${held ? 1.12 : 1}) rotate(${vx * .4}deg)`; };
  const step = () => {
    raf = 0; if (!el || !el.isConnected || held) return;
    const free = performance.now() < idle;                 // flying freely after a throw
    if (!free) { vx += -x * .03; vy += -y * .03; }
    vx *= free ? .985 : .9; vy *= free ? .985 : .9; x += vx; y += vy;
    const r = el.getBoundingClientRect();
    if (r.left < 0 && vx < 0 || r.right > innerWidth && vx > 0) vx = -vx * .8;
    if (r.top < 0 && vy < 0 || r.bottom > innerHeight && vy > 0) vy = -vy * .8;
    paint();
    if (free || Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) > .5) raf = requestAnimationFrame(step);
    else { x = y = vx = vy = 0; el.style.transform = ""; el.classList.remove("moving"); }
  };
  document.addEventListener("pointerdown", e => {
    const g = e.target.closest?.(".goo"); if (!g) return;
    if (g !== el) { el = g; x = y = 0; }
    held = true; vx = vy = 0; px = e.clientX; py = e.clientY; el.classList.add("moving"); el.setPointerCapture(e.pointerId); paint(); e.preventDefault();
  });
  document.addEventListener("pointermove", e => { if (!held) return; vx = e.clientX - px; vy = e.clientY - py; x += vx; y += vy; px = e.clientX; py = e.clientY; paint(); });
  const up = () => { if (!held) return; held = false; const speed = Math.hypot(vx, vy); idle = performance.now() + (speed > 6 ? 1400 : 0); if (!raf) raf = requestAnimationFrame(step); };
  document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
})();
