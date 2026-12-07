// v0.6: which device is this, and which AI sizes can it run? (pure functions, tested in tests/devices.test.mjs)
//
// The limit that matters on iPhone is NOT the phone's RAM: Safari and Home-Screen web apps run in a WebKit
// "WebContent" process that iOS kills above 2048 MiB, on every iPhone (6, 8 or 12 GB). The AI's weights on the
// graphics chip count against that. On iPad the same process may use up to 5120 MiB (measured on an iPad Air M3).
// Sources: musetric/musetric#1088, leehack/llama-web-bridge#257 (see docs/v0.6.0-plan.md).
// We keep 20–25% of that limit free (the app itself, a photo being read, music in the background), so:
//   iPhone: 2048 MiB × 0.75–0.8 ≈ 1536–1638 MiB for the whole app  → models up to ~1.65 GB ("at the limit") on 8 GB+ iPhones
//   iPhone with 6 GB (15, 15 Plus, older): WebKit may use a lower 1.5 GB soft limit there (not verified) → small model only
//   iPad (M1 or newer): 5120 MiB × 0.75 ≈ 3840 MiB → the 4B model (≈3.4 GB) fits
// Apple hides the exact iPhone model from web pages and Safari has no navigator.deviceMemory, so the student picks
// the device once; the screen size only pre-selects a guess.

export const TIERS = {
  iphone6: { key: "iphone6", label: "iPhone with 6 GB", capMB: 1536, budgetMB: 1150, models: ["small"],
    note: "iPhone 15 / 15 Plus and older iPhones: only the small AI is safe (iOS may give a web app only ~1.5 GB here)." },
  iphone8: { key: "iphone8", label: "iPhone with 8–12 GB", capMB: 2048, budgetMB: 1650, models: ["small", "better", "exp"],
    note: "iOS lets a web app use about 2 GB, whatever the phone's RAM. The 1.5B AI uses about 1.65 GB: it fits, but it is at the limit." },
  ipad: { key: "ipad", label: "iPad (M1 chip or newer)", capMB: 5120, budgetMB: 4000, models: ["small", "better", "exp", "ipad35", "ipad4b"],
    note: "An iPad lets a web app use up to about 5 GB, so the 4B AIs fit there (the Qwen 3.5 4B with only ~1.2 GB to spare: close other apps)." },
  unknown: { key: "unknown", label: "Not chosen yet", capMB: 2048, budgetMB: 1650, models: ["small", "better", "exp"],
    note: "Choose your device so the app can offer the right AI sizes." },
  computer: { key: "computer", label: "Computer / Android", capMB: null, budgetMB: 4000, models: ["small", "better", "exp", "ipad35", "ipad4b"],
    note: "On a computer the limit depends on the browser and graphics card." },
};

// RAM from Apple's Xcode files as reported by MacRumors (Apple does not publish it). The 18 base model is not out yet (spring 2027).
export const DEVICES = [
  { id: "iphone15", name: "iPhone 15", ramGB: 6, tier: "iphone6" },
  { id: "iphone15plus", name: "iPhone 15 Plus", ramGB: 6, tier: "iphone6" },
  { id: "iphone15pro", name: "iPhone 15 Pro", ramGB: 8, tier: "iphone8" },
  { id: "iphone15promax", name: "iPhone 15 Pro Max", ramGB: 8, tier: "iphone8" },
  { id: "iphone16", name: "iPhone 16", ramGB: 8, tier: "iphone8" },
  { id: "iphone16plus", name: "iPhone 16 Plus", ramGB: 8, tier: "iphone8" },
  { id: "iphone16pro", name: "iPhone 16 Pro", ramGB: 8, tier: "iphone8" },
  { id: "iphone16promax", name: "iPhone 16 Pro Max", ramGB: 8, tier: "iphone8" },
  { id: "iphone16e", name: "iPhone 16e", ramGB: 8, tier: "iphone8" },
  { id: "iphone17", name: "iPhone 17", ramGB: 8, tier: "iphone8" },
  { id: "iphoneair", name: "iPhone Air", ramGB: 12, tier: "iphone8" },
  { id: "iphone17pro", name: "iPhone 17 Pro", ramGB: 12, tier: "iphone8" },
  { id: "iphone17promax", name: "iPhone 17 Pro Max", ramGB: 12, tier: "iphone8" },
  { id: "iphone18pro", name: "iPhone 18 Pro", ramGB: 12, tier: "iphone8" },
  { id: "iphone18promax", name: "iPhone 18 Pro Max", ramGB: 12, tier: "iphone8" },
  { id: "iphoneold", name: "Older iPhone / I don't know", ramGB: null, tier: "iphone6" },
  { id: "ipadm", name: "iPad with M1 chip or newer (Air, Pro, iPad mini A17 Pro)", ramGB: 8, tier: "ipad" },
  { id: "ipadold", name: "Other / older iPad", ramGB: null, tier: "iphone6" },
  { id: "computer", name: "Computer or Android", ramGB: null, tier: "computer" },
];
export const deviceById = (id) => DEVICES.find((d) => d.id === id) || null;

// Portrait screen size in CSS points → which iPhones have it (a guess: several models share a size).
const SCREENS = {
  "393x852": ["iphone15", "iphone15pro", "iphone16"],
  "430x932": ["iphone15plus", "iphone15promax", "iphone16plus"],
  "402x874": ["iphone16pro", "iphone17", "iphone17pro", "iphone18pro"],
  "440x956": ["iphone16promax", "iphone17promax", "iphone18promax"],
  "420x912": ["iphoneair"],
  "390x844": ["iphone16e", "iphoneold"],
};

/** Best guess from the screen. Returns { candidates, tier|null } — tier only when every candidate has the same one. */
export function guessDevice({ width, height, ios = true, touch = 5 } = {}) {
  if (!ios) return { candidates: ["computer"], tier: "computer" };
  const w = Math.min(width, height), h = Math.max(width, height);
  if (w >= 700 && touch > 1) return { candidates: ["ipadm", "ipadold"], tier: null };
  const candidates = SCREENS[`${w}x${h}`] || [];
  const tiers = new Set(candidates.map((c) => deviceById(c).tier));
  return { candidates, tier: tiers.size === 1 ? [...tiers][0] : null };
}

export function tierOf(deviceId, { ios = true } = {}) {
  const d = deviceById(deviceId);
  if (d) return TIERS[d.tier];
  return ios ? TIERS.unknown : TIERS.computer;
}

/** Which models to show for a tier: { shown: [keys], hidden: [{key, why}] }. */
export function modelsForTier(tier, models) {
  const shown = Object.keys(models).filter((k) => tier.models.includes(k));
  const hidden = Object.keys(models).filter((k) => !tier.models.includes(k)).map((k) => ({
    key: k,
    why: k === "ipad4b" || k === "ipad35" ? `Only on iPad or a computer: iOS lets a web app on iPhone use about 2 GB, and this AI needs about ${(models[k].memoryMB / 1000).toFixed(1)} GB.`
      : "Too big for this device: iOS would close the app.",
  }));
  return { shown, hidden };
}

/**
 * Memory guard before loading a model. ok=false → do not load. atLimit → warn first (it may still be closed by iOS).
 */
export function guardModel(tier, model, { f16 = true } = {}) {
  if (!tier.models.includes(model.key)) return { ok: false, reason: "tier" };
  // Without shader-f16 the f32 build is used, which needs more memory (the 4B ones no longer fit an iPad).
  const mem = !f16 && model.memoryMB32 ? model.memoryMB32 : model.memoryMB;
  if (tier.capMB && mem > tier.budgetMB) return { ok: false, reason: "f32" };
  const atLimit = mem > tier.budgetMB * 0.9;
  return { ok: true, atLimit };
}

/** Reading a photo needs memory too (OCR ≈ 150–250 MB, an estimate): free a big AI first when both would not fit. */
export function mustUnloadForOcr(tier, loadedModel, ocrMB = 250) {
  if (!loadedModel) return false;
  if (!tier.capMB) return false; // computer
  return loadedModel.memoryMB + ocrMB > tier.budgetMB;
}

/** Settings from 0.5.0 and older: keep the chosen model when it still exists, nothing else to change. */
export function migrateSettings({ modelKey, deviceId } = {}, models) {
  const out = { modelKey: models[modelKey] ? modelKey : "small", deviceId: deviceById(deviceId) ? deviceId : null };
  return out;
}
