// Friendly, translated error messages (French, German, English) for AI problems.
// The raw technical text is kept for a "Details" toggle, never shown as the main message.

const TEXTS = {
  en: {
    "err.storage": "Not enough free storage on this device for the AI. Free some space or pick the small model.",
    "err.devicelost": "The graphics chip stopped the AI, usually because of memory. Close other apps, reopen this app and try again, or use the small model (0.5B).",
    "err.memory": "This device ran out of graphics memory. Try the small model (0.5B) and close other apps.",
    "err.memoryLarge": "This device ran out of memory with the larger model. In the AI tab choose “Small & fast” (0.5B) and close other apps.",
    "err.reloadfailed": "The AI stopped and I couldn't start it again. Close other apps and try again, or switch to the small model (0.5B) in the AI tab.",
    "err.network": "The download failed. Check your Wi-Fi and try again; it continues where it stopped.",
    "err.other": "The AI could not start.",
    "err.details": "Details",
    "err.retry": "Try again",
    "ui.loadingAi": "Loading AI…",
    "ui.queued": "Waiting for the AI…",
    "ui.reloading": "The AI was paused by the phone. Reloading it…",
  },
  fr: {
    "err.storage": "Pas assez de stockage libre sur cet appareil pour l'IA. Libère de la place ou choisis le petit modèle.",
    "err.devicelost": "La puce graphique a arrêté l'IA, en général par manque de mémoire. Ferme les autres apps, rouvre celle-ci et réessaie, ou utilise le petit modèle (0.5B).",
    "err.memory": "Cet appareil n'a plus assez de mémoire graphique. Essaie le petit modèle (0.5B) et ferme les autres apps.",
    "err.memoryLarge": "Cet appareil n'a plus assez de mémoire pour le grand modèle. Dans l'onglet IA, choisis « Small & fast » (0.5B) et ferme les autres apps.",
    "err.reloadfailed": "L'IA s'est arrêtée et je n'ai pas pu la relancer. Ferme les autres apps et réessaie, ou passe au petit modèle (0.5B) dans l'onglet IA.",
    "err.network": "Le téléchargement a échoué. Vérifie ton Wi-Fi et réessaie ; il reprend là où il s'est arrêté.",
    "err.other": "L'IA n'a pas pu démarrer.",
    "err.details": "Détails",
    "err.retry": "Réessayer",
    "ui.loadingAi": "Chargement de l'IA…",
    "ui.queued": "En attente de l'IA…",
    "ui.reloading": "Le téléphone a mis l'IA en pause. Je la recharge…",
  },
  de: {
    "err.storage": "Zu wenig freier Speicher auf diesem Gerät für die KI. Schaffe Platz oder wähle das kleine Modell.",
    "err.devicelost": "Der Grafikchip hat die KI gestoppt, meist wegen des Speichers. Schliesse andere Apps, öffne diese App neu und versuche es nochmal, oder nimm das kleine Modell (0.5B).",
    "err.memory": "Diesem Gerät ging der Grafikspeicher aus. Versuche das kleine Modell (0.5B) und schliesse andere Apps.",
    "err.memoryLarge": "Diesem Gerät ging der Speicher mit dem grösseren Modell aus. Wähle im Tab KI « Small & fast » (0.5B) und schliesse andere Apps.",
    "err.reloadfailed": "Die KI ist stehen geblieben und ich konnte sie nicht wieder starten. Schliesse andere Apps und versuche es nochmal, oder wechsle im Tab KI zum kleinen Modell (0.5B).",
    "err.network": "Der Download ist fehlgeschlagen. Prüfe dein WLAN und versuche es nochmal; er macht dort weiter, wo er aufgehört hat.",
    "err.other": "Die KI konnte nicht starten.",
    "err.details": "Technische Details",
    "err.retry": "Nochmal versuchen",
    "ui.loadingAi": "KI wird geladen…",
    "ui.queued": "Warte auf die KI…",
    "ui.reloading": "Das Handy hat die KI pausiert. Ich lade sie neu…",
  },
};

export const LANGS = Object.keys(TEXTS);

/** Pick fr/de/en from a language code like "fr-CH"; default English. */
export function langFrom(code) {
  const c = String(code ?? "").toLowerCase().slice(0, 2);
  return LANGS.includes(c) ? c : "en";
}

export function tr(key, lang = "en") {
  return (TEXTS[lang] && TEXTS[lang][key]) || TEXTS.en[key] || key;
}

/** Which message fits this error? modelKey "better" → suggest the 0.5B model on memory problems. */
export function errorKey(e, { modelKey } = {}) {
  const msg = `${e?.name || ""} ${e?.message || e}`;
  const large = modelKey === "better";
  if (/quota|QuotaExceeded/i.test(msg)) return "err.storage";
  if (/out of memory|OOM|maxBufferSize|maxStorageBufferBindingSize|allocat/i.test(msg)) return large ? "err.memoryLarge" : "err.memory";
  if (/device (was )?lost|Instance reference|Instance dropped|DeviceLost/i.test(msg)) return large ? "err.memoryLarge" : "err.devicelost";
  if (/ModelNotLoaded|not loaded before trying to complete/i.test(msg)) return "err.reloadfailed";
  if (/fetch|network|NetworkError|Failed to load/i.test(msg)) return "err.network";
  return "err.other";
}

/** Technical text for the Details toggle. */
export function errorDetail(e) {
  const name = e?.name && e.name !== "Error" ? `${e.name}: ` : "";
  const msg = String(e?.message || e);
  const stack = e?.stack ? String(e.stack) : "";
  const extra = stack && !stack.startsWith(msg) && !stack.includes(msg) ? `\n${stack}` : "";
  return (name + msg + extra).trim().slice(0, 1200);
}

export function friendly(e, { lang = "en", modelKey } = {}) {
  return { text: tr(errorKey(e, { modelKey }), lang), key: errorKey(e, { modelKey }), detail: errorDetail(e) };
}
