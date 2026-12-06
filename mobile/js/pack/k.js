// Compact card builder for the v0.4 packs: mk("ph")(id, titleFr, titleEn, keywords, fr, en, more?)
export const mk = (s) => (id, tfr, ten, kw, fr, en, more) => ({ id, s, t: { fr: tfr, en: ten }, kw, fr: fr.trim(), en: en.trim(), ...(more ? { more: more.map(([f, e]) => ({ fr: f.trim(), en: e.trim() })) } : {}) });
