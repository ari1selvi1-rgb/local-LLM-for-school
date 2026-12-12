// Friendly, translated error messages (French, German, English) for AI problems.
// The raw technical text is kept for a "Details" toggle, never shown as the main message.

const TEXTS = {
  en: {
    "err.storage": "Not enough free storage on this device for the AI. Free some space or pick the small model.",
    "err.devicelostSmall": "The graphics chip stopped the AI, even with the small model (usually memory). I already tried once more in a lighter mode. Close the app completely (swipe it up), reopen it and try again. Lesson cards, methods and checked calculations work without the AI.",
    "err.devicelost": "The graphics chip stopped the AI, usually because of memory. Close other apps, reopen this app and try again, or use the small model (Asai p1).",
    "err.memory": "This device ran out of graphics memory. Try the small model (Asai p1) and close other apps.",
    "err.memoryLarge": "This device ran out of memory with the larger model. In the AI tab choose “Asai p1 — Small & safe” and close other apps.",
    "err.reloadfailed": "The AI stopped and I couldn't start it again. Close other apps and try again, or switch to the small model (Asai p1) in the AI tab.",
    "err.network": "The download failed. Check your Wi-Fi and try again; it continues where it stopped.",
    "err.other": "The AI could not start.",
    "err.details": "Details",
    "err.retry": "Try again",
    "ui.loadingAi": "Loading AI…",
    "ui.queued": "Waiting for the AI…",
    "ui.reloading": "The AI was paused by the phone. Reloading it…",
    "ui.rethink": "That answer repeated an earlier one. Thinking again…",
    "ui.loopRetry": "The AI was repeating itself. Trying once more…",
    "ui.messyRetry": "The AI's answer was muddled. Trying once more…",
    "ui.stuck": "Sorry, I'm going round in circles on this one. Try asking it differently, or check your lesson.",
    "model.bigWarnIpad": "This AI needs a lot of memory: it is at the limit of what iPadOS gives a web app (about 5 GB). Close other apps first. If the app closes by itself, it reopens in safe mode with the small model. Use it?",
    "model.bigWarn": "The smarter model needs a lot of memory. It is made for iPhone 15 Pro, 16 or 17. On other iPhones the app may close by itself; it then reopens in safe mode with the small model. Use it?",
    "safe.title": "The AI stopped the app last time",
    "safe.text": "Your iPhone closed the app while the AI was working, most likely because it ran out of memory. Nothing is loaded now. Your lessons are safe.",
    "safe.textBig": "Your iPhone closed the app while the smarter (big) AI was working: it needs more memory than this phone gives it. I switched back to the small model. Your lessons are safe.",
    "safe.retry": "Try again with the small model",
    "safe.delete": "Delete the AI download",
    "safe.deleted": "AI download deleted. You can download it again later.",
    "safe.rescue": "Rescue page",
  },
  fr: {
    "err.storage": "Pas assez de stockage libre sur cet appareil pour l'IA. Libère de la place ou choisis le petit modèle.",
    "err.devicelostSmall": "La puce graphique a arrêté l'IA, même avec le petit modèle (en général par manque de mémoire). J'ai déjà réessayé une fois en mode léger. Ferme complètement l'app (glisse-la vers le haut), rouvre-la et réessaie. Les fiches, les méthodes et les calculs vérifiés marchent sans l'IA.",
    "err.devicelost": "La puce graphique a arrêté l'IA, en général par manque de mémoire. Ferme les autres apps, rouvre celle-ci et réessaie, ou utilise le petit modèle (Asai p1).",
    "err.memory": "Cet appareil n'a plus assez de mémoire graphique. Essaie le petit modèle (Asai p1) et ferme les autres apps.",
    "err.memoryLarge": "Cet appareil n'a plus assez de mémoire pour le grand modèle. Dans l'onglet IA, choisis « Asai p1 — Small & safe » et ferme les autres apps.",
    "err.reloadfailed": "L'IA s'est arrêtée et je n'ai pas pu la relancer. Ferme les autres apps et réessaie, ou passe au petit modèle (Asai p1) dans l'onglet IA.",
    "err.network": "Le téléchargement a échoué. Vérifie ton Wi-Fi et réessaie ; il reprend là où il s'est arrêté.",
    "err.other": "L'IA n'a pas pu démarrer.",
    "err.details": "Détails",
    "err.retry": "Réessayer",
    "ui.loadingAi": "Chargement de l'IA…",
    "ui.queued": "En attente de l'IA…",
    "ui.reloading": "Le téléphone a mis l'IA en pause. Je la recharge…",
    "ui.rethink": "Cette réponse répétait une réponse précédente. Je réfléchis à nouveau…",
    "ui.loopRetry": "L'IA se répétait en boucle. J'essaie une nouvelle fois…",
    "ui.messyRetry": "La réponse de l'IA était confuse. J'essaie une nouvelle fois…",
    "ui.stuck": "Désolé, je tourne en rond sur cette question. Pose-la autrement, ou regarde dans ton cours.",
    "model.bigWarnIpad": "Cette IA a besoin de beaucoup de mémoire : elle est à la limite de ce qu'iPadOS donne à une web app (environ 5 Go). Ferme d'abord les autres apps. Si l'app se ferme toute seule, elle se rouvre en mode sans échec avec le petit modèle. L'utiliser ?",
    "model.bigWarn": "Le modèle plus intelligent a besoin de beaucoup de mémoire. Il est fait pour l'iPhone 15 Pro, 16 ou 17. Sur les autres iPhone, l'app peut se fermer toute seule ; elle se rouvre alors en mode sans échec avec le petit modèle. L'utiliser ?",
    "safe.title": "L'IA a arrêté l'app la dernière fois",
    "safe.text": "Ton iPhone a fermé l'app pendant que l'IA travaillait, sûrement par manque de mémoire. Rien n'est chargé maintenant. Tes leçons sont intactes.",
    "safe.textBig": "Ton iPhone a fermé l'app pendant que la grande IA travaillait : elle demande plus de mémoire que ce téléphone ne lui en donne. Je suis revenu au petit modèle. Tes leçons sont intactes.",
    "safe.retry": "Réessayer avec le petit modèle",
    "safe.delete": "Supprimer l'IA téléchargée",
    "safe.deleted": "IA supprimée. Tu pourras la retélécharger plus tard.",
    "safe.rescue": "Page de secours",
  },
  de: {
    "err.storage": "Zu wenig freier Speicher auf diesem Gerät für die KI. Schaffe Platz oder wähle das kleine Modell.",
    "err.devicelostSmall": "Der Grafikchip hat die KI gestoppt, sogar mit dem kleinen Modell (meist wegen des Speichers). Ich habe es schon einmal im leichten Modus versucht. Schliesse die App ganz (nach oben wischen), öffne sie neu und versuche es nochmal. Lernkarten, Methoden und geprüfte Rechnungen gehen ohne KI.",
    "err.devicelost": "Der Grafikchip hat die KI gestoppt, meist wegen des Speichers. Schliesse andere Apps, öffne diese App neu und versuche es nochmal, oder nimm das kleine Modell (Asai p1).",
    "err.memory": "Diesem Gerät ging der Grafikspeicher aus. Versuche das kleine Modell (Asai p1) und schliesse andere Apps.",
    "err.memoryLarge": "Diesem Gerät ging der Speicher mit dem grösseren Modell aus. Wähle im Tab KI « Asai p1 — Small & safe » und schliesse andere Apps.",
    "err.reloadfailed": "Die KI ist stehen geblieben und ich konnte sie nicht wieder starten. Schliesse andere Apps und versuche es nochmal, oder wechsle im Tab KI zum kleinen Modell (Asai p1).",
    "err.network": "Der Download ist fehlgeschlagen. Prüfe dein WLAN und versuche es nochmal; er macht dort weiter, wo er aufgehört hat.",
    "err.other": "Die KI konnte nicht starten.",
    "err.details": "Technische Details",
    "err.retry": "Nochmal versuchen",
    "ui.loadingAi": "KI wird geladen…",
    "ui.queued": "Warte auf die KI…",
    "ui.reloading": "Das Handy hat die KI pausiert. Ich lade sie neu…",
    "ui.rethink": "Diese Antwort wiederholte eine frühere. Ich denke nochmal nach…",
    "ui.loopRetry": "Die KI hat sich immer wiederholt. Ich versuche es nochmal…",
    "ui.messyRetry": "Die Antwort der KI war wirr. Ich versuche es nochmal…",
    "ui.stuck": "Sorry, ich drehe mich bei dieser Frage im Kreis. Frag anders, oder schau in deinen Unterlagen nach.",
    "model.bigWarnIpad": "Diese KI braucht viel Speicher: sie ist an der Grenze dessen, was iPadOS einer Web-App gibt (etwa 5 GB). Schliess zuerst andere Apps. Wenn sich die App schliesst, öffnet sie im abgesicherten Modus mit dem kleinen Modell. Trotzdem benutzen?",
    "model.bigWarn": "Das klügere Modell braucht viel Speicher. Es ist für iPhone 15 Pro, 16 oder 17 gedacht. Auf anderen iPhones kann sich die App schliessen; sie öffnet dann im abgesicherten Modus mit dem kleinen Modell. Trotzdem benutzen?",
    "safe.title": "Die KI hat die App letztes Mal gestoppt",
    "safe.text": "Dein iPhone hat die App geschlossen, während die KI arbeitete, wahrscheinlich wegen zu wenig Speicher. Jetzt ist nichts geladen. Deine Lektionen sind sicher.",
    "safe.textBig": "Dein iPhone hat die App geschlossen, während die grosse KI arbeitete: sie braucht mehr Speicher, als dieses Handy ihr gibt. Ich bin zum kleinen Modell zurück. Deine Lektionen sind sicher.",
    "safe.retry": "Nochmal mit dem kleinen Modell",
    "safe.delete": "KI-Download löschen",
    "safe.deleted": "KI-Download gelöscht. Du kannst sie später wieder herunterladen.",
    "safe.rescue": "Notfallseite",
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
  const large = !!modelKey && modelKey !== "small"; // every model bigger than the 0.5B
  if (/quota|QuotaExceeded/i.test(msg)) return "err.storage";
  if (/out of memory|OOM|maxBufferSize|maxStorageBufferBindingSize|allocat/i.test(msg)) return large ? "err.memoryLarge" : "err.memory";
  if (/disposed|device (was )?lost|Instance reference|Instance dropped|DeviceLost/i.test(msg)) return large ? "err.memoryLarge" : modelKey === "small" ? "err.devicelostSmall" : "err.devicelost";
  if (/ModelNotLoaded|not loaded before trying to complete|EngineTimeout/i.test(msg)) return "err.reloadfailed";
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
