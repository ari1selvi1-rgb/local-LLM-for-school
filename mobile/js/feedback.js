// Feedback: the student writes a short message, then opens their Mail app (or copies the text).
// Nothing is sent by the app itself: no server, no form service. The address lives in one constant so it is easy to change.
export const FEEDBACK_EMAIL = "ari1.selvi1@gmail.com";

/** Conservative length for the whole mailto: URL. Older iOS Mail / Safari often fail past ~2 000 characters. */
export const MAILTO_MAX = 2000;

export const FEEDBACK = {
  fr: {
    entryTitle: "Feedback",
    entryHint: "Une idée pour l'app, ou un problème à signaler ? Ça ouvre l'app Mail de ton téléphone. Rien n'est envoyé tout seul.",
    entryBtn: "✉️ Écrire un feedback",
    back: "← Retour",
    title: "Feedback",
    intro: "Choisis le type, écris ton message, puis envoie-le par e-mail. Tu peux relire le message dans Mail avant de l'envoyer.",
    idea: "💡 Idée",
    problem: "🐞 Problème",
    textLabel: "Ton message",
    placeholder: "Décris l'idée ou ce qui ne marche pas…",
    tech: "Joindre les infos techniques",
    techHint: "Version de l'app, modèle d'IA choisi, appareil, système, et la dernière erreur de l'IA s'il y en a une. Pas de contenu de leçon, pas de données personnelles.",
    privacy: "Le message s'ouvre dans l'app Mail. Tu l'envoies toi-même. Aucune leçon et aucune donnée personnelle n'est jointe.",
    send: "Envoyer par e-mail",
    copy: "Copier le message",
    copied: "Message copié. Si tu n'as pas d'app Mail, colle-le dans un e-mail vers l'adresse indiquée.",
    copyFail: "Impossible de copier. Sélectionne le texte ci-dessous et copie-le à la main.",
    needText: "Écris d'abord un court message.",
    to: "À",
    subjectLabel: "Objet",
    kindIdea: "Idée",
    kindProblem: "Problème",
    techHead: "Infos techniques (pas de contenu de leçon)",
    truncated: "… (raccourci pour tenir dans Mail)",
    noError: "aucune",
  },
  en: {
    entryTitle: "Feedback",
    entryHint: "An idea for the app, or a problem to report? This opens the Mail app on your phone. Nothing is sent by itself.",
    entryBtn: "✉️ Write feedback",
    back: "← Back",
    title: "Feedback",
    intro: "Pick a type, write your message, then send it by e-mail. You can review it in Mail before sending.",
    idea: "💡 Idea",
    problem: "🐞 Problem",
    textLabel: "Your message",
    placeholder: "Describe the idea or what is not working…",
    tech: "Attach technical info",
    techHint: "App version, chosen AI model, device, system, and the last AI error if there is one. No lesson content, no personal data.",
    privacy: "The message opens in the Mail app. You send it yourself. No lesson and no personal data is attached.",
    send: "Send by e-mail",
    copy: "Copy the message",
    copied: "Message copied. If you have no Mail app, paste it into an e-mail to the address shown.",
    copyFail: "Could not copy. Select the text below and copy it yourself.",
    needText: "Write a short message first.",
    to: "To",
    subjectLabel: "Subject",
    kindIdea: "Idea",
    kindProblem: "Problem",
    techHead: "Technical info (no lesson content)",
    truncated: "… (shortened to fit in Mail)",
    noError: "none",
  },
  de: {
    entryTitle: "Feedback",
    entryHint: "Eine Idee für die App, oder ein Problem? Das öffnet die Mail-App auf deinem Handy. Es wird nichts von allein geschickt.",
    entryBtn: "✉️ Feedback schreiben",
    back: "← Zurück",
    title: "Feedback",
    intro: "Wähle den Typ, schreib deinen Text, und schick ihn per E-Mail. In Mail kannst du ihn vorher noch lesen.",
    idea: "💡 Idee",
    problem: "🐞 Problem",
    textLabel: "Deine Nachricht",
    placeholder: "Beschreib die Idee oder was nicht klappt…",
    tech: "Technische Infos anhängen",
    techHint: "App-Version, gewähltes KI-Modell, Gerät, System, und der letzte KI-Fehler falls vorhanden. Kein Unterrichtsinhalt, keine persönlichen Daten.",
    privacy: "Die Nachricht öffnet sich in der Mail-App. Du schickst sie selbst. Keine Lektion und keine persönlichen Daten werden angehängt.",
    send: "Per E-Mail senden",
    copy: "Nachricht kopieren",
    copied: "Nachricht kopiert. Wenn du keine Mail-App hast, füge sie in eine E-Mail an die angezeigte Adresse ein.",
    copyFail: "Kopieren nicht möglich. Markiere den Text unten und kopiere ihn selbst.",
    needText: "Schreib zuerst eine kurze Nachricht.",
    to: "An",
    subjectLabel: "Betreff",
    kindIdea: "Idee",
    kindProblem: "Problem",
    techHead: "Technische Infos (kein Unterrichtsinhalt)",
    truncated: "… (gekürzt, damit es in Mail passt)",
    noError: "keine",
  },
};

export const fbLang = (lang) => (FEEDBACK[lang] ? lang : "fr");
export const fbT = (lang) => FEEDBACK[fbLang(lang)];

const kindLabel = (kind, lang) => (kind === "problem" ? fbT(lang).kindProblem : fbT(lang).kindIdea);

/** Subject like "[School Helper v0.6.0] Problème : …" */
export function feedbackSubject({ kind = "idea", version = "0.7.1", text = "", lang = "fr" } = {}) {
  const preview = String(text).replace(/\s+/g, " ").trim().slice(0, 60);
  const head = `[School Helper v${version}] ${kindLabel(kind, lang)}`;
  return preview ? `${head} : ${preview}` : head;
}

/** The model build as shown to people: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC" → "Asai 1.5B (q4f16_1)". The real download id itself is never changed. */
export const asaiBuild = (id) => {
  const s = String(id);
  const q = s.match(/-(q\w+)-MLC$/)?.[1];
  const name = /^Qwen2\.5-0\.5B/.test(s) ? "Asai 0.5B" : /^Qwen2\.5-1\.5B/.test(s) ? "Asai 1.5B" : /^Qwen3\.5-0\.8B/.test(s) ? "Asai 3.5 0.8B" : /^Qwen3\.5-4B/.test(s) ? "Asai 3.5 4B" : /^Qwen3-4B/.test(s) ? "Asai 3 4B" : s.replace(/^Qwen/, "Asai ");
  return q ? `${name} (${q})` : name;
};

/** Technical block only: version, model, device, UA, last AI error. Nothing from lessons or the chat. */
export function techInfo(info = {}, lang = "fr") {
  const t = fbT(lang);
  const ua = String(info.ua || "").slice(0, 180);
  const err = info.lastError;
  const errLine = err
    ? `${err.key || "error"}${err.detail ? ` — ${String(err.detail).replace(/\s+/g, " ").slice(0, 180)}` : ""}`
    : t.noError;
  return [
    t.techHead,
    `App: School Helper v${info.version || "?"} · ${info.build || "?"}`,
    `Model: ${info.modelKey || "?"}${info.modelLabel ? ` (${info.modelLabel})` : ""}${info.modelId ? ` · ${asaiBuild(info.modelId)}` : ""}`,
    `Device: ${info.deviceId || "?"}${info.deviceName ? ` (${info.deviceName})` : ""}`,
    `GPU: f16=${info.f16 === false ? "no" : "yes"}${info.lite ? " · lite mode" : ""}`,
    `User agent: ${ua || "?"}`,
    `Last AI error: ${errLine}`,
  ].join("\n");
}

export function feedbackBody({ text = "", includeTech = false, tech = "", lang = "fr" } = {}) {
  const msg = String(text).replace(/^\s+|\s+$/g, "");
  if (!includeTech || !tech) return msg;
  return `${msg}\n\n——\n${tech}`;
}

/** Plain text to copy when Mail is not set up (To + Subject + body). */
export function copyText({ to = FEEDBACK_EMAIL, subject, body, lang = "fr" } = {}) {
  const t = fbT(lang);
  return `${t.to} : ${to}\n${t.subjectLabel} : ${subject}\n\n${body}`;
}

function mailtoUrl(to, subject, body) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Build a mailto: URL, shortened to MAILTO_MAX if needed.
 * Technical info is cut first, then the message, so the URL stays under iOS Mail limits.
 */
export function buildMailto({
  to = FEEDBACK_EMAIL,
  kind = "idea",
  version = "0.7.1",
  text = "",
  includeTech = false,
  tech = "",
  lang = "fr",
  max = MAILTO_MAX,
} = {}) {
  const subject = feedbackSubject({ kind, version, text, lang });
  const cutNote = fbT(lang).truncated;
  let msg = String(text).replace(/^\s+|\s+$/g, "");
  let techBlock = includeTech ? String(tech || "") : "";
  const pack = (m, te) => {
    const body = feedbackBody({ text: m, includeTech: !!te, tech: te, lang });
    return { url: mailtoUrl(to, subject, body), body };
  };
  let out = pack(msg, techBlock);
  if (out.url.length <= max) return { url: out.url, subject, body: out.body, to, truncated: false };
  // 1. drop the technical block gradually
  while (techBlock.length > 40 && pack(msg, `${techBlock}${cutNote}`).url.length > max) {
    techBlock = techBlock.slice(0, Math.max(40, Math.floor(techBlock.length * 0.7)));
  }
  if (techBlock) techBlock = `${techBlock}${cutNote}`;
  out = pack(msg, techBlock);
  if (out.url.length <= max) return { url: out.url, subject, body: out.body, to, truncated: true };
  // 2. then shorten the message
  while (msg.length > 20 && pack(`${msg}${cutNote}`, techBlock).url.length > max) {
    msg = msg.slice(0, Math.max(20, Math.floor(msg.length * 0.7)));
  }
  out = pack(`${msg}${cutNote}`, techBlock);
  if (out.url.length <= max) return { url: out.url, subject, body: out.body, to, truncated: true };
  // 3. last resort: drop tech entirely and clip the message until it fits
  techBlock = "";
  while (pack(`${msg}${cutNote}`, "").url.length > max && msg.length > 8) msg = msg.slice(0, Math.max(8, msg.length - 40));
  out = pack(`${msg}${cutNote}`, "");
  return { url: out.url, subject, body: out.body, to, truncated: true };
}

export function composeFeedback(opts) {
  const mail = buildMailto(opts);
  return { ...mail, copy: copyText({ to: mail.to, subject: mail.subject, body: mail.body, lang: opts.lang }) };
}
