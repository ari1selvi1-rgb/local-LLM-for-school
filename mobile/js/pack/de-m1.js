// Allemand M1 (B1/B2): Konjunktiv, Passiv, Infinitivsätze, Genitiv, Textproduktion. Source: programme d'allemand École Moser / Collège de Genève (M1 DF, niveau B1-B2).
import { mk } from "./k.js";
const c = mk("de");
export const DE_M1 = [
c("de-konjunktiv2-vergangenheit", "Konjunktiv II de la Vergangenheit (hätte/wäre + Partizip II)", "Konjunktiv II past (hätte/wäre + past participle)",
"konjunktiv ii vergangenheit konjunktiv 2 hatte ware hätte wäre partizip irreal bedingungssatz wenn ich gewusst hätte past subjunctive unreal conditional regret",
`**Forme** : *hätte* / *wäre* (au Konjunktiv II) + **Partizip II** (mêmes auxiliaires que le Perfekt).
- *Ich **hätte** dich **angerufen**.* = Je t'aurais appelé.
- *Wir **wären** früher **gekommen**.* = Nous serions venus plus tôt.
**Condition irréelle dans le passé** :
*Wenn ich das **gewusst hätte**, **wäre** ich nicht **gekommen**.* = Si j'avais su, je ne serais pas venu.
Sans *wenn* (le verbe en tête) : ***Hätte** ich das gewusst, wäre ich nicht gekommen.*
**Regret / reproche** : *Hättest du doch gelernt!* ; *Du **hättest** mehr lernen **sollen**.* (modal : double infinitif).
⚠️ Dans la subordonnée, *hätte/wäre* va à la **fin** : *…, wenn er Zeit gehabt **hätte**.*`,
`**Form**: *hätte* / *wäre* (Konjunktiv II) + **past participle** (same auxiliaries as the Perfekt).
- *Ich **hätte** dich **angerufen**.* = I would have called you.
- *Wir **wären** früher **gekommen**.* = We would have come earlier.
**Unreal condition in the past**:
*Wenn ich das **gewusst hätte**, **wäre** ich nicht **gekommen**.* = If I had known, I wouldn't have come.
Without *wenn* (verb first): ***Hätte** ich das gewusst, wäre ich nicht gekommen.*
**Regret / reproach**: *Hättest du doch gelernt!*; *Du **hättest** mehr lernen **sollen**.* (modal: double infinitive).
⚠️ In the subordinate clause *hätte/wäre* goes to the **end**: *…, wenn er Zeit gehabt **hätte**.*`),

c("de-passiv-zeiten", "Passiv : temps, avec verbe modal, Zustandspassiv", "Passive: tenses, with modal verbs, state passive",
"passiv zeiten passiv perfekt prateritum worden wurde modalverb muss gemacht werden zustandspassiv ist geschlossen von durch passive tenses state passive",
`**Vorgangspassiv** = *werden* + Partizip II :
- Präsens : *Das Haus **wird** gebaut.*
- Präteritum : *Das Haus **wurde** 1900 gebaut.*
- Perfekt : *Das Haus **ist** gebaut **worden**.* (⚠️ *worden*, pas *geworden*)
- avec **modal** : *Die Aufgabe **muss** heute **gemacht werden**.* ; passé : *Sie **musste** gemacht werden.*
**Agent** : *von* + datif (personne) : *Das Buch wurde **von** Goethe geschrieben.* ; *durch* (moyen, cause) : *Die Stadt wurde **durch** ein Erdbeben zerstört.*
**Zustandspassiv** (résultat, état) = *sein* + Partizip II : *Die Tür **ist** geschlossen.* (elle est fermée) ≠ *Die Tür **wird** geschlossen.* (on la ferme).
Dans une subordonnée : *…, dass das Haus gebaut **wird**.* / *…, dass es gebaut **worden ist**.*`,
`**Process passive** = *werden* + past participle:
- Present: *Das Haus **wird** gebaut.* (The house is being built.)
- Präteritum: *Das Haus **wurde** 1900 gebaut.*
- Perfekt: *Das Haus **ist** gebaut **worden**.* (⚠️ *worden*, not *geworden*)
- with a **modal**: *Die Aufgabe **muss** heute **gemacht werden**.*; past: *Sie **musste** gemacht werden.*
**Agent**: *von* + dative (person): *Das Buch wurde **von** Goethe geschrieben.*; *durch* (means, cause): *Die Stadt wurde **durch** ein Erdbeben zerstört.*
**State passive** = *sein* + past participle: *Die Tür **ist** geschlossen.* (it is closed) ≠ *Die Tür **wird** geschlossen.* (someone is closing it).
In a subordinate clause: *…, dass das Haus gebaut **wird**.* / *…, dass es gebaut **worden ist**.*`),

c("de-konjunktiv1", "Konjunktiv I et discours indirect (indirekte Rede)", "Konjunktiv I and reported speech (indirekte Rede)",
"konjunktiv i konjunktiv 1 indirekte rede discours indirect sei habe er sagt dass zeitungssprache reported speech indirect speech",
`Le **Konjunktiv I** sert à rapporter les paroles de quelqu'un (journaux, textes formels) sans les prendre à son compte.
**Forme** : radical de l'infinitif + *-e, -est, -e, -en, -et, -en*. Surtout à la 3e personne : *er komme, er habe, er könne* ; ***sein*** : *ich sei, du sei(e)st, er sei, wir seien, sie seien*.
- Direct : *Er sagt: „Ich **bin** krank."* → Indirect : *Er sagt, er **sei** krank.*
- Passé : *Sie sagte, sie **habe** keine Zeit **gehabt**.* / *er **sei** nach Bern **gefahren**.*
- Futur : *Er sagt, er **werde** kommen.*
Si le Konjunktiv I = indicatif (ex. *sie haben*), on prend le **Konjunktiv II** : *Sie sagen, sie **hätten** keine Zeit.*
À l'oral, on utilise souvent l'indicatif ou *würde*.`,
`**Konjunktiv I** is used to report what someone said (newspapers, formal texts) without vouching for it.
**Form**: infinitive stem + *-e, -est, -e, -en, -et, -en*. Mostly 3rd person: *er komme, er habe, er könne*; ***sein***: *ich sei, du sei(e)st, er sei, wir seien, sie seien*.
- Direct: *Er sagt: „Ich **bin** krank."* → Reported: *Er sagt, er **sei** krank.* (He says he is ill.)
- Past: *Sie sagte, sie **habe** keine Zeit **gehabt**.* / *er **sei** nach Bern **gefahren**.*
- Future: *Er sagt, er **werde** kommen.*
If Konjunktiv I looks like the indicative (e.g. *sie haben*), use **Konjunktiv II**: *Sie sagen, sie **hätten** keine Zeit.*
In speech people often use the indicative or *würde*.`),

c("de-infinitivsaetze", "Infinitivsätze : um … zu, ohne … zu, (an)statt … zu", "Infinitive clauses: um … zu, ohne … zu, (an)statt … zu",
"infinitivsatz infinitivsatze um zu ohne zu statt zu anstatt zu damit finalsatz but infinitive clause in order to without instead of",
`Le verbe à l'**infinitif avec *zu*** va à la **fin** ; virgule avant.
- ***um … zu*** (but, « pour ») : *Ich lerne Deutsch, **um** in Berlin **zu** studieren.*
- ***ohne … zu*** (« sans ») : *Er ging, **ohne** sich **zu** verabschieden.*
- ***(an)statt … zu*** (« au lieu de ») : *Sie spielt, **statt** ihre Hausaufgaben **zu** machen.*
Verbes séparables : *zu* au milieu : *um früh **aufzustehen***.
**um … zu** ou **damit** ? *um … zu* seulement si le **sujet est le même** ; sinon *damit* + verbe à la fin :
*Ich erkläre es dir, **damit** du es **verstehst**.* (sujets différents)
Pas de *wollen/sollen* dans une proposition de but : le but est déjà exprimé.`,
`The verb in the **infinitive with *zu*** goes to the **end**; comma before.
- ***um … zu*** (purpose, "in order to"): *Ich lerne Deutsch, **um** in Berlin **zu** studieren.*
- ***ohne … zu*** ("without …-ing"): *Er ging, **ohne** sich **zu** verabschieden.*
- ***(an)statt … zu*** ("instead of …-ing"): *Sie spielt, **statt** ihre Hausaufgaben **zu** machen.*
Separable verbs: *zu* in the middle: *um früh **aufzustehen***.
**um … zu** or **damit**? *um … zu* only if the **subject is the same**; otherwise *damit* + verb at the end:
*Ich erkläre es dir, **damit** du es **verstehst**.* (different subjects)
Don't add *wollen/sollen* in a purpose clause: the purpose is already expressed.`),

c("de-genitiv-praepositionen", "Prépositions + génitif (wegen, trotz, während, statt)", "Prepositions with the genitive (wegen, trotz, während, statt)",
"genitiv praepositionen prapositionen mit genitiv wegen trotz wahrend während statt innerhalb ausserhalb aufgrund des der genitive prepositions because of despite during",
`Prépositions suivies du **génitif** (langue écrite) :
- ***wegen*** (à cause de) : *wegen **des** Regen**s***
- ***trotz*** (malgré) : *trotz **der** Kälte*
- ***während*** (pendant) : *während **des** Unterricht**s***
- ***(an)statt*** (au lieu de) : *statt **eines** Brief**es***
- ***innerhalb / außerhalb*** (à l'intérieur / extérieur de) : *innerhalb **einer** Woche*
- ***aufgrund*** (en raison de)
Génitif : *des/eines* + nom masculin/neutre en **-(e)s** ; *der/einer* pour le féminin et le pluriel.
Adjectif : *wegen **des schlechten** Wetter**s***.
À l'oral, on entend souvent le datif (*wegen dem Regen*), mais à l'écrit (examen !) : génitif.`,
`Prepositions followed by the **genitive** (written German):
- ***wegen*** (because of): *wegen **des** Regen**s***
- ***trotz*** (despite): *trotz **der** Kälte*
- ***während*** (during): *während **des** Unterricht**s***
- ***(an)statt*** (instead of): *statt **eines** Brief**es***
- ***innerhalb / außerhalb*** (within / outside): *innerhalb **einer** Woche*
- ***aufgrund*** (on account of)
Genitive: *des/eines* + masculine/neuter noun ending in **-(e)s**; *der/einer* for feminine and plural.
Adjective: *wegen **des schlechten** Wetter**s***.
In speech you often hear the dative (*wegen dem Regen*), but in writing (exams!): genitive.`),

c("de-plusquamperfekt", "Plusquamperfekt et nachdem", "Pluperfect (Plusquamperfekt) and nachdem",
"plusquamperfekt plus-que-parfait hatte war partizip nachdem vorzeitigkeit pluperfect past perfect had done after",
`**Forme** : *hatte* / *war* (Präteritum) + **Partizip II**. Il exprime une action **antérieure** à une autre action passée.
- *Ich **hatte** schon **gegessen**, als er anrief.* = J'avais déjà mangé quand il a appelé.
- *Sie **war** schon **gegangen**.* = Elle était déjà partie.
**nachdem** (après que) : subordonnée au Plusquamperfekt + principale au Präteritum (ou Perfekt) :
***Nachdem** er die Prüfung **bestanden hatte**, **feierte** er mit Freunden.*
Au présent : *Nachdem er gegessen **hat**, **geht** er spazieren.* (Perfekt + Präsens).
⚠️ *nach* (+ datif) est une préposition : *nach dem Essen* ; *nachdem* est une conjonction (verbe à la fin).`,
`**Form**: *hatte* / *war* (Präteritum) + **past participle**. It shows an action **before** another past action.
- *Ich **hatte** schon **gegessen**, als er anrief.* = I had already eaten when he called.
- *Sie **war** schon **gegangen**.* = She had already left.
**nachdem** (after): subordinate clause in the Plusquamperfekt + main clause in the Präteritum (or Perfekt):
***Nachdem** er die Prüfung **bestanden hatte**, **feierte** er mit Freunden.*
In the present: *Nachdem er gegessen **hat**, **geht** er spazieren.* (Perfekt + Präsens).
⚠️ *nach* (+ dative) is a preposition: *nach dem Essen*; *nachdem* is a conjunction (verb at the end).`),

c("de-temporalsaetze", "Subordonnées de temps : bevor, seit, während, bis, sobald", "Time clauses: bevor, seit, während, bis, sobald",
"temporalsatz temporale konjunktionen bevor seit seitdem wahrend während bis sobald solange als wenn nachdem time clauses conjunctions before since while until as soon as",
`Toutes envoient le verbe conjugué à la **fin** :
- ***bevor*** (avant que) : *Wasch dir die Hände, **bevor** du **isst**.*
- ***seit / seitdem*** (depuis que) : *Seit er in Genf **wohnt**, spricht er Französisch.* (présent pour une action qui dure)
- ***während*** (pendant que) : *Während ich **koche**, deckst du den Tisch.*
- ***bis*** (jusqu'à ce que) : *Warte hier, **bis** ich **komme**.*
- ***sobald*** (dès que) : *Ich rufe dich an, **sobald** ich **ankomme**.*
- ***solange*** (aussi longtemps que)
- ***als*** (une fois dans le passé) / ***wenn*** (chaque fois, ou présent/futur) / ***nachdem*** (après que).
Si la subordonnée est en tête, la principale commence par le **verbe** : *Bevor ich gehe, **rufe** ich dich an.*`,
`All of them send the conjugated verb to the **end**:
- ***bevor*** (before): *Wasch dir die Hände, **bevor** du **isst**.*
- ***seit / seitdem*** (since): *Seit er in Genf **wohnt**, spricht er Französisch.* (present tense for something still going on)
- ***während*** (while): *Während ich **koche**, deckst du den Tisch.*
- ***bis*** (until): *Warte hier, **bis** ich **komme**.*
- ***sobald*** (as soon as): *Ich rufe dich an, **sobald** ich **ankomme**.*
- ***solange*** (as long as)
- ***als*** (once in the past) / ***wenn*** (whenever, or present/future) / ***nachdem*** (after).
If the subordinate clause comes first, the main clause starts with the **verb**: *Bevor ich gehe, **rufe** ich dich an.*`),

c("de-verben-praepositionen", "Verbes à préposition et da-/wo-Komposita", "Verbs with prepositions and da-/wo- compounds",
"verben mit prapositionen warten auf denken an sich interessieren fur fur träumen von da-komposita wo-komposita darauf worauf daran woran verbs with prepositions",
`Beaucoup de verbes ont une **préposition fixe** (à apprendre avec le cas) :
- *warten **auf** + A* (attendre), *denken **an** + A* (penser à), *sich interessieren **für** + A*, *sich freuen **auf** + A* (se réjouir de, futur) / ***über** + A* (passé/présent), *träumen **von** + D*, *Angst haben **vor** + D*, *teilnehmen **an** + D*, *sich erinnern **an** + A*.
**Choses** → ***da(r)-*** + préposition ; question ***wo(r)-*** :
*Ich warte **auf** den Bus.* → *Ich warte **darauf**.* — ***Worauf** wartest du?*
**Personnes** → préposition + pronom : *Ich warte **auf ihn**.* — ***Auf wen** wartest du?*
*-r-* devant une voyelle : *daran, darüber, worüber*.
*da-* annonce aussi une subordonnée : *Ich freue mich **darauf**, dass du kommst.*`,
`Many verbs have a **fixed preposition** (learn it with its case):
- *warten **auf** + A* (wait for), *denken **an** + A* (think of), *sich interessieren **für** + A*, *sich freuen **auf** + A* (look forward to) / ***über** + A* (be pleased about), *träumen **von** + D*, *Angst haben **vor** + D*, *teilnehmen **an** + D*, *sich erinnern **an** + A* (remember).
**Things** → ***da(r)-*** + preposition; question ***wo(r)-***:
*Ich warte **auf** den Bus.* → *Ich warte **darauf**.* — ***Worauf** wartest du?*
**People** → preposition + pronoun: *Ich warte **auf ihn**.* — ***Auf wen** wartest du?*
*-r-* before a vowel: *daran, darüber, worüber*.
*da-* can also point to a clause: *Ich freue mich **darauf**, dass du kommst.*`),

c("de-relativsatz-erweitert", "Relativsätze avancées : avec préposition, wo, was, wer", "Advanced relative clauses: with prepositions, wo, was, wer",
"relativsatz praposition mit dem mit der in dem wo was wer alles was das was relativpronomen genitiv dessen deren advanced relative clause with preposition",
`- **Préposition + pronom relatif** (cas exigé par la préposition) : *Das ist der Freund, **mit dem** ich nach Rom fahre.* ; *die Stadt, **in der** ich wohne* ; *das Thema, **für das** ich mich interessiere*.
- **Génitif** : ***dessen*** (masc./neutre), ***deren*** (fém./pluriel) : *der Mann, **dessen** Auto rot ist* ; *die Frau, **deren** Sohn ich kenne*.
- ***wo*** pour un lieu : *die Stadt, **wo** ich wohne* (= in der).
- ***was*** après *alles, nichts, etwas, das (Beste)* ou toute une phrase : *Das ist **alles, was** ich weiß.* ; *Er kam zu spät, **was** mich ärgerte.*
- ***wer*** (celui qui) : ***Wer** zu spät kommt, (der) muss warten.*
Toujours : virgule + verbe conjugué **à la fin**.`,
`- **Preposition + relative pronoun** (case required by the preposition): *Das ist der Freund, **mit dem** ich nach Rom fahre.*; *die Stadt, **in der** ich wohne*; *das Thema, **für das** ich mich interessiere*.
- **Genitive**: ***dessen*** (masc./neuter), ***deren*** (fem./plural): *der Mann, **dessen** Auto rot ist* (whose car); *die Frau, **deren** Sohn ich kenne*.
- ***wo*** for a place: *die Stadt, **wo** ich wohne* (= in der).
- ***was*** after *alles, nichts, etwas, das (Beste)* or a whole clause: *Das ist **alles, was** ich weiß.*; *Er kam zu spät, **was** mich ärgerte.*
- ***wer*** (whoever): ***Wer** zu spät kommt, (der) muss warten.*
Always: comma + conjugated verb **at the end**.`),

c("de-partizip-adjektiv", "Participes employés comme adjectifs (Partizip I et II)", "Participles used as adjectives (Partizip I and II)",
"partizip i partizip ii als adjektiv partizipialattribut lachend gekocht das spielende kind participle as adjective present participle past participle attributive",
`- **Partizip I** = infinitif + *-d* : action **en cours**, sens actif. *das **spielende** Kind* (l'enfant qui joue), *ein **lachender** Mann*.
- **Partizip II** : action **terminée** ou sens passif. *das **gekochte** Ei* (l'œuf cuit), *die **reparierte** Uhr*.
Devant un nom, ils prennent les **terminaisons d'adjectif** : *mit dem **schlafenden** Hund*, *ein **gestohlenes** Fahrrad*.
**Groupe participial** (langue écrite) : *der **seit zwei Jahren in Genf lebende** Student* = der Student, der seit zwei Jahren in Genf lebt.`,
`- **Partizip I** = infinitive + *-d*: action **in progress**, active meaning. *das **spielende** Kind* (the playing child), *ein **lachender** Mann*.
- **Partizip II**: **finished** action or passive meaning. *das **gekochte** Ei* (the boiled egg), *die **reparierte** Uhr*.
Before a noun they take **adjective endings**: *mit dem **schlafenden** Hund*, *ein **gestohlenes** Fahrrad*.
**Extended participle phrase** (written German): *der **seit zwei Jahren in Genf lebende** Student* = der Student, der seit zwei Jahren in Genf lebt.`),

c("de-zweiteilige-konnektoren", "Conjonctions doubles : sowohl … als auch, weder … noch, je … desto", "Two-part conjunctions: sowohl … als auch, weder … noch, je … desto",
"zweiteilige konnektoren sowohl als auch weder noch entweder oder nicht nur sondern auch je desto zwar aber two-part conjunctions both and neither nor either or the more the more",
`- ***sowohl … als auch*** (aussi bien … que) : *Ich spreche **sowohl** Deutsch **als auch** Englisch.*
- ***weder … noch*** (ni … ni) : *Er trinkt **weder** Kaffee **noch** Tee.*
- ***entweder … oder*** (soit … soit) : ***Entweder** du kommst mit, **oder** du bleibst hier.*
- ***nicht nur … sondern auch*** (non seulement … mais aussi)
- ***zwar … aber*** (certes … mais) : *Das Handy ist **zwar** teuer, **aber** gut.*
- ***je … desto / umso*** (plus … plus) : verbe **à la fin** après *je*, **inversion** après *desto* :
***Je** mehr ich **lerne**, **desto** besser **werden** meine Noten.*`,
`- ***sowohl … als auch*** (both … and): *Ich spreche **sowohl** Deutsch **als auch** Englisch.*
- ***weder … noch*** (neither … nor): *Er trinkt **weder** Kaffee **noch** Tee.*
- ***entweder … oder*** (either … or): ***Entweder** du kommst mit, **oder** du bleibst hier.*
- ***nicht nur … sondern auch*** (not only … but also)
- ***zwar … aber*** (admittedly … but): *Das Handy ist **zwar** teuer, **aber** gut.*
- ***je … desto / umso*** (the more … the more): verb **at the end** after *je*, **inversion** after *desto*:
***Je** mehr ich **lerne**, **desto** besser **werden** meine Noten.*`),

c("de-n-deklination", "La n-Deklination (der Junge → den Jungen)", "Weak nouns: n-declension (der Junge → den Jungen)",
"n-deklination schwache nomen junge mensch student herr kollege nachbar name weak nouns n declension masculine",
`Certains noms **masculins** prennent **-(e)n** à tous les cas sauf au nominatif singulier :
| | singulier | pluriel |
|---|---|---|
| Nom. | der Student | die Studenten |
| Akk. | den Student**en** | die Studenten |
| Dat. | dem Student**en** | den Studenten |
| Gen. | des Student**en** | der Studenten |
Qui ? Les masculins en **-e** désignant des êtres vivants (*der Junge, der Kollege, der Löwe, der Franzose*), en **-ent, -ant, -ist, -oge** (*der Präsident, der Polizist, der Biologe*), et *der Mensch, der Herr (den Herrn), der Nachbar, der Held*.
*Ich kenne **den Jungen**.* ; *Ich spreche mit **dem Nachbarn**.* ; Ausnahme : *der Name → des Namens*.`,
`Some **masculine** nouns add **-(e)n** in every case except the nominative singular:
| | singular | plural |
|---|---|---|
| Nom. | der Student | die Studenten |
| Acc. | den Student**en** | die Studenten |
| Dat. | dem Student**en** | den Studenten |
| Gen. | des Student**en** | der Studenten |
Which ones? Masculine nouns in **-e** for living beings (*der Junge, der Kollege, der Löwe, der Franzose*), in **-ent, -ant, -ist, -oge** (*der Präsident, der Polizist, der Biologe*), and *der Mensch, der Herr (den Herrn), der Nachbar, der Held*.
*Ich kenne **den Jungen**.*; *Ich spreche mit **dem Nachbarn**.*; exception: *der Name → des Namens*.`),

c("de-lassen", "Le verbe lassen", "The verb lassen",
"lassen faire faire laisser lasse reparieren sich lassen let have something done allow",
`***lassen*** + infinitif (sans *zu*) a deux sens :
1. **faire faire** : *Ich **lasse** mein Fahrrad **reparieren**.* (je fais réparer mon vélo) ; *Sie **lässt** sich die Haare **schneiden**.*
2. **laisser, permettre** : *Meine Eltern **lassen** mich am Wochenende länger **ausgehen**.*
Conjugaison : *ich lasse, du **lässt**, er **lässt**, wir lassen* ; Präteritum *ließ* ; Perfekt avec infinitif : *Ich **habe** das Auto **reparieren lassen**.* (double infinitif).
*sich lassen* = « se laisser / pouvoir être » : *Das **lässt sich** leicht **erklären**.* (cela s'explique facilement).
*lassen* seul = laisser (un objet) : *Ich habe mein Handy zu Hause **gelassen**.*`,
`***lassen*** + infinitive (no *zu*) has two meanings:
1. **have something done**: *Ich **lasse** mein Fahrrad **reparieren**.* (I'm having my bike repaired); *Sie **lässt** sich die Haare **schneiden**.*
2. **let, allow**: *Meine Eltern **lassen** mich am Wochenende länger **ausgehen**.*
Conjugation: *ich lasse, du **lässt**, er **lässt**, wir lassen*; Präteritum *ließ*; Perfekt with an infinitive: *Ich **habe** das Auto **reparieren lassen**.* (double infinitive).
*sich lassen* = "can be …-ed": *Das **lässt sich** leicht **erklären**.* (That can be easily explained.)
*lassen* alone = leave (something): *Ich habe mein Handy zu Hause **gelassen**.*`),

c("de-eroerterung", "Textproduktion : Erörterung / Stellungnahme", "Writing: argumentative essay (Erörterung / Stellungnahme)",
"erorterung erörterung stellungnahme argumentation aufsatz textproduktion einleitung hauptteil schluss pro contra argumente schreiben argumentative essay writing german essay",
`**Aufbau** :
1. **Einleitung** : Thema vorstellen, Aktualität, Leitfrage. *In letzter Zeit wird oft diskutiert, ob …*
2. **Hauptteil** : Argumente (These → Begründung → Beispiel). Lineare Erörterung (nur pro oder contra) oder **dialektische** (pro und contra, stärkstes Argument zuletzt).
3. **Schluss** : eigene Meinung, Fazit. *Zusammenfassend lässt sich sagen, dass …*
**Redemittel** :
- *Ein wichtiges Argument dafür/dagegen ist, dass …*
- *Außerdem / Darüber hinaus / Hinzu kommt, dass …*
- *Einerseits …, andererseits …* ; *Zwar …, aber …*
- *Meiner Meinung nach …* (+ Verb : *Meiner Meinung nach **ist** das …*)
- *Aus diesen Gründen bin ich der Ansicht, dass …*
⚠️ Wortstellung prüfen : V2 im Hauptsatz, Verb am Ende im Nebensatz.`,
`**Structure**:
1. **Einleitung** (introduction): present the topic, why it matters, the key question. *In letzter Zeit wird oft diskutiert, ob …*
2. **Hauptteil** (main part): arguments (claim → reason → example). Linear (only for or against) or **dialectical** (for and against, strongest argument last).
3. **Schluss** (conclusion): your opinion, summary. *Zusammenfassend lässt sich sagen, dass …*
**Useful phrases**:
- *Ein wichtiges Argument dafür/dagegen ist, dass …*
- *Außerdem / Darüber hinaus / Hinzu kommt, dass …*
- *Einerseits …, andererseits …*; *Zwar …, aber …*
- *Meiner Meinung nach …* (+ verb: *Meiner Meinung nach **ist** das …*)
- *Aus diesen Gründen bin ich der Ansicht, dass …*
⚠️ Check word order: V2 in main clauses, verb at the end in subordinate clauses.`),

c("de-formeller-brief", "Lettre / e-mail formelle en allemand", "Formal letter / e-mail in German",
"formeller brief e-mail formell anrede sehr geehrte damen und herren mit freundlichen grussen bewerbung beschwerde formal letter email salutation sign-off",
`**Aufbau** :
- **Betreff** : *Anfrage zum Sprachkurs*
- **Anrede** : *Sehr geehrte Frau Müller,* / *Sehr geehrter Herr Meier,* / *Sehr geehrte Damen und Herren,* (→ après la virgule, minuscule : *ich schreibe Ihnen, weil …*)
- **Einleitung** : *ich schreibe Ihnen, weil …* / *mit großem Interesse habe ich Ihre Anzeige gelesen.*
- **Hauptteil** : *Ich möchte mich über … beschweren.* / *Könnten Sie mir bitte mitteilen, ob …?*
- **Schluss** : *Ich freue mich auf Ihre Antwort.* / *Vielen Dank im Voraus.*
- **Gruß** : *Mit freundlichen Grüßen* (sans virgule) + nom.
**Sie** de politesse : *Sie, Ihnen, Ihr* avec **majuscule**.
Informel : *Liebe Anna, / Lieber Tom,* … *Viele Grüße / Liebe Grüße*.`,
`**Structure**:
- **Subject line** (Betreff): *Anfrage zum Sprachkurs*
- **Salutation**: *Sehr geehrte Frau Müller,* / *Sehr geehrter Herr Meier,* / *Sehr geehrte Damen und Herren,* (→ after the comma, lower case: *ich schreibe Ihnen, weil …*)
- **Opening**: *ich schreibe Ihnen, weil …* / *mit großem Interesse habe ich Ihre Anzeige gelesen.*
- **Main part**: *Ich möchte mich über … beschweren.* / *Könnten Sie mir bitte mitteilen, ob …?*
- **Closing**: *Ich freue mich auf Ihre Antwort.* / *Vielen Dank im Voraus.*
- **Sign-off**: *Mit freundlichen Grüßen* (no comma) + name.
Polite **Sie**: *Sie, Ihnen, Ihr* with a **capital letter**.
Informal: *Liebe Anna, / Lieber Tom,* … *Viele Grüße / Liebe Grüße*.`),

c("de-meinung-diskussion", "Donner son avis, être d'accord, contredire (Redemittel)", "Giving opinions, agreeing, disagreeing (useful phrases)",
"meinung aussern meinung sagen zustimmen widersprechen diskussion redemittel ich finde dass ich bin der meinung da hast du recht ich sehe das anders giving opinion agree disagree discussion phrases",
`**Meinung** : *Ich finde / glaube / denke, dass …* (verbe à la fin) ; *Meiner Meinung nach* + verbe : *Meiner Meinung nach **sollte** man …* ; *Ich bin der Meinung / Ansicht, dass …*
**Zustimmen** : *Da hast du recht.* / *Das sehe ich auch so.* / *Ich bin ganz deiner Meinung.* / *Genau!*
**Widersprechen** : *Das sehe ich anders.* / *Da bin ich anderer Meinung.* / *Ich bin nicht sicher, ob …* / *Das stimmt nicht ganz, denn …*
**Teilweise** : *Da hast du teilweise recht, aber …* / *Einerseits …, andererseits …*
**Nachfragen** : *Wie meinst du das?* / *Kannst du ein Beispiel geben?*
**Abschließen** : *Alles in allem …* / *Kurz gesagt …*`,
`**Opinion**: *Ich finde / glaube / denke, dass …* (verb at the end); *Meiner Meinung nach* + verb: *Meiner Meinung nach **sollte** man …*; *Ich bin der Meinung / Ansicht, dass …*
**Agreeing**: *Da hast du recht.* / *Das sehe ich auch so.* / *Ich bin ganz deiner Meinung.* / *Genau!*
**Disagreeing**: *Das sehe ich anders.* / *Da bin ich anderer Meinung.* / *Ich bin nicht sicher, ob …* / *Das stimmt nicht ganz, denn …*
**Partly**: *Da hast du teilweise recht, aber …* / *Einerseits …, andererseits …*
**Asking**: *Wie meinst du das?* / *Kannst du ein Beispiel geben?*
**Wrapping up**: *Alles in allem …* / *Kurz gesagt …*`),
];
