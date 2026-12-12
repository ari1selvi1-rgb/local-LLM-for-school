// Built-in lesson cards: French (grammaire, conjugaison, orthographe, littérature) for GE 11.
export const FR = [
{
  id: "fr-nature-fonction", s: "fr",
  t: { fr: "Nature et fonction d'un mot", en: "Word class (nature) and function (fonction)" },
  kw: "nature fonction classe grammaticale word class function grammaire analyse grammaticale",
  fr: `- La **nature** (classe grammaticale) ne change pas : nom, verbe, adjectif, déterminant, pronom, adverbe, préposition, conjonction, interjection. On la trouve dans le dictionnaire.
- La **fonction** dépend du rôle du mot **dans la phrase** : sujet, COD, COI, attribut, complément circonstanciel, complément du nom, épithète…

*Le chat dort.* → « chat » : **nature** nom commun ; **fonction** sujet du verbe *dort*.`,
  en: `- The **nature** (word class) never changes: noun, verb, adjective, determiner, pronoun, adverb, preposition, conjunction, interjection. It is in the dictionary.
- The **function** depends on the word's job **in the sentence**: subject, direct object (COD), indirect object (COI), complement (attribut), adverbial (CC), noun complement, épithète…

*Le chat dort.* → "chat": **nature** common noun; **function** subject of the verb *dort*.`,
},
{
  id: "fr-classes-mots", s: "fr",
  t: { fr: "Les classes de mots", en: "French word classes" },
  kw: "classes de mots nom verbe adjectif adverbe determinant pronom preposition conjonction coordination subordination mais ou et donc or ni car",
  fr: `**Variables** (changent de forme) : nom, déterminant (le, un, ce, mon…), adjectif, pronom (il, le, lui, qui…), verbe.
**Invariables** : adverbe (vite, très, souvent), préposition (à, de, pour, avec, sans…), conjonction de coordination (**mais, ou, et, donc, or, ni, car**), conjonction de subordination (que, quand, parce que, si, bien que…), interjection (oh !).

*Mon petit frère court **très** vite **dans** le jardin.* → mon : déterminant possessif ; petit : adjectif ; très : adverbe ; dans : préposition.`,
  en: `**Variable** (change form): noun, determiner (le, un, ce, mon…), adjective, pronoun (il, le, lui, qui…), verb.
**Invariable**: adverb (vite, très, souvent), preposition (à, de, pour, avec, sans…), coordinating conjunction (**mais, ou, et, donc, or, ni, car**), subordinating conjunction (que, quand, parce que, si, bien que…), interjection (oh!).

*Mon petit frère court **très** vite **dans** le jardin.* → mon: possessive determiner; petit: adjective; très: adverb; dans: preposition.`,
},
{
  id: "fr-fonctions", s: "fr",
  t: { fr: "Les fonctions dans la phrase", en: "Functions in the French sentence" },
  kw: "fonctions sujet cod coi attribut du sujet complement circonstanciel epithete complement du nom fonction subject object",
  fr: `- **Sujet** : qui est-ce qui fait l'action ? *Léa mange.*
- **COD** (complément d'objet direct) : verbe + qui ? / quoi ? sans préposition. *Léa mange **une pomme**.*
- **COI** : verbe + à qui ? / de quoi ? avec préposition. *Elle parle **à son frère**.*
- **Attribut du sujet** : après un verbe d'état (être, paraître, sembler, devenir, rester…). *Elle est **contente**.*
- **Complément circonstanciel** : temps, lieu, manière, cause, but… déplaçable et supprimable. ***Le matin**, elle court **au parc**.*`,
  en: `- **Sujet** (subject): who does the action? *Léa mange.*
- **COD** (direct object): verb + whom/what? with no preposition. *Léa mange **une pomme**.*
- **COI** (indirect object): verb + to whom / of what? with a preposition. *Elle parle **à son frère**.*
- **Attribut du sujet** (subject complement): after a linking verb (être, paraître, sembler, devenir, rester…). *Elle est **contente**.*
- **Complément circonstanciel** (adverbial): time, place, manner, cause, purpose… can be moved or removed. ***Le matin**, elle court **au parc**.*`,
},
{
  id: "fr-cod-coi", s: "fr",
  t: { fr: "COD ou COI ?", en: "COD or COI (direct vs indirect object)?" },
  kw: "cod coi complement d objet direct indirect direct object indirect object pronoms le la les lui leur en y",
  fr: `- **COD** : directement après le verbe, sans préposition (question *qui ? quoi ?*). *J'aime **le chocolat**.* → pronoms : **le, la, l', les, me, te, nous, vous**.
- **COI** : avec une préposition **à** ou **de** (question *à qui ? à quoi ? de qui ? de quoi ?*). *Je pense **à mes vacances**.* → pronoms : **lui, leur, y, en**.

- *Je donne **un livre** (COD) **à Paul** (COI).* → Je **le lui** donne.
- ⚠️ Attribut ≠ COD : *Il est **médecin*** → attribut (verbe d'état).`,
  en: `- **COD** (direct object): right after the verb, no preposition (question *qui ? quoi ?*). *J'aime **le chocolat**.* → pronouns: **le, la, l', les, me, te, nous, vous**.
- **COI** (indirect object): with the preposition **à** or **de** (*à qui ? de quoi ?*). *Je pense **à mes vacances**.* → pronouns: **lui, leur, y, en**.

- *Je donne **un livre** (COD) **à Paul** (COI).* → Je **le lui** donne.
- ⚠️ Attribut ≠ COD: *Il est **médecin*** → attribut (linking verb).`,
},
{
  id: "fr-phrase-complexe", s: "fr",
  t: { fr: "Phrase simple, phrase complexe, propositions", en: "Simple and complex sentences, clauses" },
  kw: "phrase simple phrase complexe proposition independante juxtaposee coordonnee subordonnee principale clause sentence verbe conjugue",
  fr: `Une **proposition** = un verbe conjugué et ses compléments.
- **Phrase simple** : un seul verbe conjugué. *Il pleut.*
- **Phrase complexe** : plusieurs verbes conjugués, donc plusieurs propositions :
  - **juxtaposées** (virgule, point-virgule, deux-points) : *Il pleut, je reste chez moi.*
  - **coordonnées** (mais, ou, et, donc, or, ni, car) : *Il pleut, **donc** je reste chez moi.*
  - **principale + subordonnée** (que, qui, quand, parce que…) : *Je reste chez moi **parce qu'il pleut**.*`,
  en: `A **clause** (proposition) = one conjugated verb and its complements.
- **Simple sentence**: one conjugated verb. *Il pleut.*
- **Complex sentence**: several conjugated verbs, so several clauses:
  - **juxtaposed** (comma, semicolon, colon): *Il pleut, je reste chez moi.*
  - **coordinated** (mais, ou, et, donc, or, ni, car): *Il pleut, **donc** je reste chez moi.*
  - **main + subordinate** (que, qui, quand, parce que…): *Je reste chez moi **parce qu'il pleut**.*`,
},
{
  id: "fr-relative", s: "fr",
  t: { fr: "La subordonnée relative (qui, que, dont, où)", en: "French relative clauses (qui, que, dont, où)" },
  kw: "subordonnee relative proposition relative pronom relatif qui que dont ou lequel laquelle antecedent french relative pronoun",
  fr: `Elle complète un **nom** (l'antécédent) et commence par un **pronom relatif**.
- **qui** = sujet : *Le garçon **qui** chante est mon frère.*
- **que** = COD : *Le livre **que** je lis est passionnant.*
- **dont** = complément introduit par *de* : *Le film **dont** je parle…* (parler **de**)
- **où** = lieu ou temps : *La ville **où** j'habite…* / *Le jour **où** il est parti…*
- **lequel, laquelle…** après une préposition : *La table **sur laquelle** j'écris.*`,
  en: `It describes a **noun** (the antecedent) and starts with a **relative pronoun**.
- **qui** = subject: *Le garçon **qui** chante est mon frère.* (The boy who sings…)
- **que** = direct object: *Le livre **que** je lis est passionnant.* (The book (that) I'm reading…)
- **dont** = complement with *de*: *Le film **dont** je parle…* (parler **de**)
- **où** = place or time: *La ville **où** j'habite…* / *Le jour **où** il est parti…*
- **lequel, laquelle…** after a preposition: *La table **sur laquelle** j'écris.*`,
},
{
  id: "fr-subordonnees-circ", s: "fr",
  t: { fr: "Subordonnées conjonctives et circonstancielles", en: "French conjunctive and adverbial clauses" },
  kw: "subordonnee conjonctive completive circonstancielle cause consequence but temps condition concession parce que bien que pour que quand si subjonctif",
  fr: `- **Complétive** (introduite par *que*), souvent COD : *Je pense **que tu as raison**.*
- **Circonstancielles** :
  - temps : *quand, lorsque, pendant que, avant que* (+ subjonctif), *après que* (+ indicatif)
  - cause : *parce que, puisque, comme*
  - conséquence : *si bien que, de sorte que*
  - but : *pour que, afin que* (+ subjonctif)
  - concession : *bien que, quoique* (+ subjonctif)
  - condition : *si* (+ indicatif) : *Si tu viens, je serai content.* (jamais « si tu viendrais »)`,
  en: `- **Completive clause** (with *que*), often a direct object: *Je pense **que tu as raison**.*
- **Adverbial clauses**:
  - time: *quand, lorsque, pendant que, avant que* (+ subjunctive), *après que* (+ indicative)
  - cause: *parce que, puisque, comme*
  - consequence: *si bien que, de sorte que*
  - purpose: *pour que, afin que* (+ subjunctive)
  - concession: *bien que, quoique* (+ subjunctive)
  - condition: *si* (+ indicative): *Si tu viens, je serai content.* (never "si tu viendrais")`,
},
{
  id: "fr-present", s: "fr",
  t: { fr: "Le présent de l'indicatif", en: "French present tense (présent)" },
  kw: "present indicatif conjugaison conjugation groupe premier deuxieme troisieme terminaisons endings er ir",
  fr: `- **1er groupe** (-er) : -e, -es, -e, -ons, -ez, -ent → *je chante, tu chantes, il chante, nous chantons, vous chantez, ils chantent*.
- **2e groupe** (-ir, nous -issons) : -is, -is, -it, -issons, -issez, -issent → *je finis, nous finissons*.
- **3e groupe** (le reste) : souvent -s, -s, -t / -d : *je prends, il prend ; je fais, vous faites*.
- **être** : suis, es, est, sommes, êtes, sont. **avoir** : ai, as, a, avons, avez, ont. **aller** : vais, vas, va, allons, allez, vont.`,
  en: `- **1st group** (-er): -e, -es, -e, -ons, -ez, -ent → *je chante, tu chantes, il chante, nous chantons, vous chantez, ils chantent*.
- **2nd group** (-ir, nous -issons): -is, -is, -it, -issons, -issez, -issent → *je finis, nous finissons*.
- **3rd group** (all others): often -s, -s, -t / -d: *je prends, il prend; je fais, vous faites*.
- **être**: suis, es, est, sommes, êtes, sont. **avoir**: ai, as, a, avons, avez, ont. **aller**: vais, vas, va, allons, allez, vont.`,
},
{
  id: "fr-temps-recit", s: "fr",
  t: { fr: "Les temps du récit", en: "Tenses used in a narrative (temps du récit)" },
  kw: "temps du recit temps recit recits narration narratif raconter histoire conte roman conjugaison passe simple imparfait plus-que-parfait conditionnel present de narration passe compose premier plan arriere-plan tenses narrative story storytelling",
  fr: `Dans un récit **au passé** (conte, roman), on utilise surtout :
- **Passé simple** = **premier plan** : les actions principales, ponctuelles, qui font avancer l'histoire. *Soudain, il **ouvrit** la porte.*
- **Imparfait** = **arrière-plan** : descriptions, habitudes, actions qui durent. *Il **faisait** nuit ; le vent **soufflait**.*
- **Plus-que-parfait** = **antériorité** : une action déjà terminée avant le moment raconté. *Il **avait oublié** ses clés.*
- **Conditionnel présent** = **futur dans le passé**. *Il savait qu'elle **viendrait**.*

Récit **ancré dans le présent** (journal, témoignage, récit à l'oral) : **passé composé** (actions) + **imparfait** (descriptions) : *Hier, je **suis allé** au parc ; il **faisait** beau.* On peut aussi raconter au **présent de narration** pour rendre l'action plus vivante.
Dans les dialogues, les personnages parlent avec les temps de l'oral (présent, passé composé, futur).`,
  en: `In a narrative **set in the past** (tale, novel), French mainly uses:
- **Passé simple** = **foreground**: the main, one-off actions that move the story on. *Soudain, il **ouvrit** la porte.* (Suddenly he opened the door.)
- **Imparfait** = **background**: descriptions, habits, ongoing actions. *Il **faisait** nuit ; le vent **soufflait**.* (It was dark; the wind was blowing.)
- **Plus-que-parfait** = something that happened **earlier**, before the moment told. *Il **avait oublié** ses clés.* (He had forgotten his keys.)
- **Conditionnel présent** = **future in the past**. *Il savait qu'elle **viendrait**.* (He knew she would come.)

A story **anchored in the present** (diary, testimony, spoken story): **passé composé** (actions) + **imparfait** (descriptions): *Hier, je **suis allé** au parc ; il **faisait** beau.* You can also tell it in the **présent de narration** (narrative present) to make it more vivid.
In dialogue, characters speak with everyday spoken tenses (present, passé composé, future).`,
  more: [{
    fr: `**Un exemple, temps par temps :**
« Il **était** sept heures. La pluie **tombait** depuis le matin. Marc **avait fini** ses devoirs. Soudain, le téléphone **sonna** ; Marc **décrocha**. Il **comprit** tout de suite que la soirée **serait** longue. »
- *était, tombait* → imparfait : le décor
- *avait fini* → plus-que-parfait : avant le reste
- *sonna, décrocha, comprit* → passé simple : les actions qui font avancer l'histoire
- *serait* → conditionnel : futur vu depuis le passé

**Astuce :** si l'action répond à « et ensuite, que se passe-t-il ? » → passé simple ; si elle répond à « comment était-ce ? » → imparfait.`,
    en: `**An example, tense by tense:**
« Il **était** sept heures. La pluie **tombait** depuis le matin. Marc **avait fini** ses devoirs. Soudain, le téléphone **sonna** ; Marc **décrocha**. Il **comprit** tout de suite que la soirée **serait** longue. »
- *était, tombait* → imparfait: the setting
- *avait fini* → plus-que-parfait: before everything else
- *sonna, décrocha, comprit* → passé simple: the actions that move the story on
- *serait* → conditionnel: the future seen from the past

**Tip:** if it answers "and then what happened?" → passé simple; if it answers "what was it like?" → imparfait.`,
  }],
  deny: ["calendrier|week-end|lundi|jours de la semaine|heures? de la journ", "\"a\" et \"un\""],
},
{
  id: "fr-imparfait-ps", s: "fr",
  t: { fr: "Imparfait ou passé simple ?", en: "Imparfait or passé simple?" },
  kw: "imparfait passe simple recit narration temps du passe arriere-plan premier plan action description habitude",
  fr: `Dans un récit au passé :
- **Imparfait** = arrière-plan : description, habitude, action qui dure. Terminaisons : -ais, -ais, -ait, -ions, -iez, -aient. *Il **faisait** beau, les oiseaux **chantaient**.*
- **Passé simple** = premier plan : actions ponctuelles, qui font avancer l'histoire. *Soudain, un bruit **retentit** et Paul **sortit**.*
- Passé simple : 1er groupe -ai, -as, -a, -âmes, -âtes, -èrent (*il chanta*) ; autres -is / -us (*il finit, il prit, il fut, il eut*).`,
  en: `In a story in the past:
- **Imparfait** = background: description, habit, ongoing action. Endings: -ais, -ais, -ait, -ions, -iez, -aient. *Il **faisait** beau, les oiseaux **chantaient**.*
- **Passé simple** = foreground: one-off actions that move the story on. *Soudain, un bruit **retentit** et Paul **sortit**.*
- Passé simple endings: 1st group -ai, -as, -a, -âmes, -âtes, -èrent (*il chanta*); others -is / -us (*il finit, il prit, il fut, il eut*).`,
},
{
  id: "fr-passe-compose", s: "fr",
  t: { fr: "Le passé composé (avoir ou être)", en: "French passé composé (avoir or être)" },
  kw: "passe compose auxiliaire avoir etre participe passe conjugaison compound past",
  fr: `**Auxiliaire avoir ou être au présent + participe passé.**
- La plupart des verbes : **avoir**. *J'ai mangé. Nous avons fini.*
- **être** : verbes de mouvement/changement d'état (aller, venir, arriver, partir, entrer, sortir, monter, descendre, naître, mourir, rester, tomber, devenir, retourner…) et tous les **verbes pronominaux**. *Elle est partie. Ils se sont levés.*
- Participe passé : -er → **-é** (chanté), -ir → **-i** (fini), 3e groupe variés (pris, fait, vu, eu, été, venu).`,
  en: `**avoir or être in the present + past participle.**
- Most verbs: **avoir**. *J'ai mangé. Nous avons fini.*
- **être**: verbs of movement/change of state (aller, venir, arriver, partir, entrer, sortir, monter, descendre, naître, mourir, rester, tomber, devenir, retourner…) and all **reflexive (pronominal) verbs**. *Elle est partie. Ils se sont levés.*
- Past participle: -er → **-é** (chanté), -ir → **-i** (fini), 3rd group varies (pris, fait, vu, eu, été, venu).`,
},
{
  id: "fr-futur-conditionnel", s: "fr",
  t: { fr: "Futur simple et conditionnel présent", en: "French future and conditional" },
  kw: "futur simple conditionnel present future conditional terminaisons rai rais je serai je serais hypothese politesse",
  fr: `- **Futur simple** : infinitif + -ai, -as, -a, -ons, -ez, -ont. *Je chanterai, tu finiras.* Irréguliers : être → **ser**ai, avoir → **aur**ai, aller → **ir**ai, faire → **fer**ai, venir → **viendr**ai, pouvoir → **pourr**ai, voir → **verr**ai.
- **Conditionnel présent** : même radical + terminaisons de l'imparfait : -ais, -ais, -ait, -ions, -iez, -aient. *Je chanterais, nous serions.*
- Emplois du conditionnel : politesse (*Je voudrais…*), hypothèse : ***Si** j'avais le temps, je **viendrais**.* (si + imparfait → conditionnel)
- ⚠️ *je serai* (futur) ≠ *je serais* (conditionnel).`,
  en: `- **Future** (futur simple): infinitive + -ai, -as, -a, -ons, -ez, -ont. *Je chanterai, tu finiras.* Irregular: être → **ser**ai, avoir → **aur**ai, aller → **ir**ai, faire → **fer**ai, venir → **viendr**ai, pouvoir → **pourr**ai, voir → **verr**ai.
- **Conditional** (conditionnel présent): same stem + imparfait endings: -ais, -ais, -ait, -ions, -iez, -aient. *Je chanterais, nous serions.*
- Uses: politeness (*Je voudrais…*), hypothesis: ***Si** j'avais le temps, je **viendrais**.* (si + imparfait → conditional)
- ⚠️ *je serai* (future) ≠ *je serais* (conditional).`,
},
{
  id: "fr-subjonctif", s: "fr",
  t: { fr: "Le subjonctif présent", en: "French present subjunctive" },
  kw: "subjonctif present subjunctive il faut que bien que pour que vouloir que terminaisons",
  fr: `**Formation** : radical de *ils* au présent + **-e, -es, -e, -ions, -iez, -ent**. *ils finissent* → que je finiss**e**, que nous finiss**ions**.
Irréguliers : être (que je **sois**, que nous soyons), avoir (que j'**aie**), aller (que j'**aille**), faire (que je **fasse**), pouvoir (que je **puisse**), savoir (que je **sache**), vouloir (que je **veuille**).
**Après** : *il faut que, vouloir que, avoir peur que, bien que, pour que, avant que, à condition que*.
- *Il faut que tu **fasses** tes devoirs.* — *Bien qu'il **soit** fatigué, il travaille.*`,
  en: `**Formation**: stem of *ils* in the present + **-e, -es, -e, -ions, -iez, -ent**. *ils finissent* → que je finiss**e**, que nous finiss**ions**.
Irregular: être (que je **sois**, que nous soyons), avoir (que j'**aie**), aller (que j'**aille**), faire (que je **fasse**), pouvoir (que je **puisse**), savoir (que je **sache**), vouloir (que je **veuille**).
**Used after**: *il faut que, vouloir que, avoir peur que, bien que, pour que, avant que, à condition que*.
- *Il faut que tu **fasses** tes devoirs.* — *Bien qu'il **soit** fatigué, il travaille.*`,
},
{
  id: "fr-accord-pp-etre", s: "fr",
  t: { fr: "Accord du participe passé avec être", en: "Past participle agreement with être" },
  kw: "accord participe passe etre agreement past participle sujet feminin pluriel accorder",
  fr: `Avec **être**, le participe passé s'accorde en genre et en nombre avec le **sujet**.
- *Elle est parti**e**.* — *Ils sont arrivé**s**.* — *Les filles sont venu**es**.*
- Au passif aussi : *La maison a été construit**e**.*
- *Nous* / *vous* : accord selon les personnes représentées : *Nous sommes allé**es*** (des filles).`,
  en: `With **être**, the past participle agrees in gender and number with the **subject**.
- *Elle est parti**e**.* — *Ils sont arrivé**s**.* — *Les filles sont venu**es**.*
- In the passive too: *La maison a été construit**e**.*
- *Nous* / *vous*: agree with the people meant: *Nous sommes allé**es*** (girls).`,
},
{
  id: "fr-accord-pp-avoir", s: "fr",
  t: { fr: "Accord du participe passé avec avoir", en: "Past participle agreement with avoir" },
  kw: "accord participe passe avoir cod place avant agreement past participle direct object before que les",
  fr: `Avec **avoir**, le participe passé **ne s'accorde jamais avec le sujet**.
Il s'accorde avec le **COD seulement s'il est placé avant** le verbe.
- *Elle a mangé **une pomme**.* → COD après : pas d'accord.
- *La pomme **qu'**elle a mangé**e**…* → COD *qu'* (= la pomme) avant : accord.
- *Ces photos, je **les** ai pris**es**.* → *les* avant : accord.
- Pas de COD ou COD après → participe invariable : *Ils ont couru.*`,
  en: `With **avoir**, the past participle **never agrees with the subject**.
It agrees with the **direct object (COD) only if the COD comes before** the verb.
- *Elle a mangé **une pomme**.* → COD after: no agreement.
- *La pomme **qu'**elle a mangé**e**…* → COD *qu'* (= la pomme) before: agreement.
- *Ces photos, je **les** ai pris**es**.* → *les* before: agreement.
- No COD, or COD after → no agreement: *Ils ont couru.*`,
  deny: ["avec (l.auxiliaire )?avoir[^.]*accord[^.]*(avec )?(le )?sujet"],
},
{
  id: "fr-accord-pp-pronominaux", s: "fr",
  t: { fr: "Accord du participe passé des verbes pronominaux", en: "Past participle agreement of reflexive verbs" },
  kw: "accord participe passe verbes pronominaux se sont reflexive pronominal agreement se laver",
  fr: `Règle simple pour le niveau 11e : on accorde en général avec le **sujet** : *Elle s'est levé**e**. Ils se sont amusé**s**.*
Exception : s'il y a un **COD après** le verbe, pas d'accord : *Elle s'est lavé **les mains**.* (le COD est « les mains »)
Et si le pronom *se* est COI (se parler, se téléphoner, se dire…), pas d'accord : *Elles se sont **parlé**.* (parler **à** quelqu'un)`,
  en: `Simple rule at this level: usually agree with the **subject**: *Elle s'est levé**e**. Ils se sont amusé**s**.*
Exception: if there is a **direct object after** the verb, no agreement: *Elle s'est lavé **les mains**.*
And if *se* is an indirect object (se parler, se téléphoner, se dire…), no agreement: *Elles se sont **parlé**.* (parler **à** quelqu'un)`,
},
{
  id: "fr-e-er", s: "fr",
  t: { fr: "Terminaison -é, -er ou -ez ?", en: "Ending -é, -er or -ez?" },
  kw: "terminaison e er ez participe passe infinitif homophone orthographe vendre vendu mordre mordu astuce",
  fr: `Astuce : remplace par un verbe du 3e groupe comme **vendre / vendu** (ou *mordre / mordu*).
- On peut dire *vendre* → **infinitif -er** : *Je vais **manger**.* (je vais vendre)
- On peut dire *vendu* → **participe passé -é** : *J'ai **mangé**.* (j'ai vendu)
- Avec *vous* → **-ez** : *Vous **mangez**.*
Après une préposition (à, de, pour, sans) → infinitif : *Il est parti sans **parler**.*`,
  en: `Trick: replace with a 3rd-group verb like **vendre / vendu** (or *mordre / mordu*).
- If *vendre* fits → **infinitive -er**: *Je vais **manger**.* (je vais vendre)
- If *vendu* fits → **past participle -é**: *J'ai **mangé**.* (j'ai vendu)
- With *vous* → **-ez**: *Vous **mangez**.*
After a preposition (à, de, pour, sans) → infinitive: *Il est parti sans **parler**.*`,
},
{
  id: "fr-homophones", s: "fr",
  t: { fr: "Homophones grammaticaux (a/à, et/est, son/sont…)", en: "French homophones (a/à, et/est, son/sont…)" },
  kw: "homophones a et est son sont ou ce se ces ses on ont c'est s'est orthographe astuce",
  fr: `- **a** (verbe avoir → *avait*) / **à** (préposition) : *Il **a** un vélo **à** Genève.*
- **et** (→ *et puis*) / **est** (être → *était*) : *Il **est** grand **et** fort.*
- **son** (→ *mon*) / **sont** (→ *étaient*) : *Ses amis **sont** là avec **son** frère.*
- **ou** (→ *ou bien*) / **où** (lieu, temps) : *Tu vas **où**, à Genève **ou** à Lausanne ?*
- **ce** (→ *cette*, devant un nom) / **se** (pronom devant un verbe) : *Ce garçon **se** lève.*
- **ces** (→ *ceux-là*) / **ses** (→ *les siens*) : *Il range **ses** livres ; **ces** livres-là.*
- **on** (→ *il*) / **ont** (→ *avaient*) : ***On** dit qu'ils **ont** gagné.*`,
  en: `Swap test for each pair:
- **a** (verb avoir → *avait*) / **à** (preposition): *Il **a** un vélo **à** Genève.*
- **et** (→ *et puis*) / **est** (être → *était*): *Il **est** grand **et** fort.*
- **son** (→ *mon*) / **sont** (→ *étaient*): *Ses amis **sont** là avec **son** frère.*
- **ou** (→ *ou bien*) / **où** (place, time): *Tu vas **où**, à Genève **ou** à Lausanne ?*
- **ce** (→ *cette*, before a noun) / **se** (pronoun before a verb): *Ce garçon **se** lève.*
- **ces** (→ *ceux-là*) / **ses** (→ *les siens*): *Il range **ses** livres ; **ces** livres-là.*
- **on** (→ *il*) / **ont** (→ *avaient*): ***On** dit qu'ils **ont** gagné.*`,
},
{
  id: "fr-accord-adjectif", s: "fr",
  t: { fr: "L'accord de l'adjectif", en: "French adjective agreement" },
  kw: "accord adjectif agreement adjective feminin pluriel couleur genre nombre epithete attribut",
  fr: `L'adjectif (épithète ou attribut) s'accorde en **genre et en nombre** avec le nom.
- *un garçon content* → *une fille content**e*** → *des filles content**es***
- Féminins particuliers : -eux → **-euse** (heureuse), -if → **-ive** (sportive), -er → **-ère** (première), -el → **-elle** (naturelle).
- Plusieurs noms dont un masculin → masculin pluriel : *Un garçon et une fille **gentils**.*
- Couleurs : un nom employé comme couleur reste invariable (*des pulls **orange**, **marron***) ; couleur composée invariable (*des yeux **bleu clair***).`,
  en: `The adjective agrees in **gender and number** with the noun.
- *un garçon content* → *une fille content**e*** → *des filles content**es***
- Special feminines: -eux → **-euse** (heureuse), -if → **-ive** (sportive), -er → **-ère** (première), -el → **-elle** (naturelle).
- Several nouns including a masculine → masculine plural: *Un garçon et une fille **gentils**.*
- Colours: a noun used as a colour stays invariable (*des pulls **orange**, **marron***); compound colours too (*des yeux **bleu clair***).`,
},
{
  id: "fr-figures-analogie", s: "fr",
  t: { fr: "Figures de style : comparaison, métaphore, personnification", en: "Figures of speech: simile, metaphor, personification" },
  kw: "figures de style figure of speech comparaison metaphore personnification allegorie simile metaphor personification analogie image",
  fr: `- **Comparaison** : rapproche deux éléments **avec un outil** (comme, tel, pareil à, ressembler…) : *Il est rusé **comme** un renard.*
- **Métaphore** : rapprochement **sans outil** : *Cet homme est un renard.* — *Un océan de larmes.*
- **Personnification** : donner des traits humains à une chose ou un animal : *Le vent **hurle**.*
- **Allégorie** : représenter une idée abstraite par une image concrète : *La Mort avec sa faux.*`,
  en: `- **Comparaison** (simile): links two things **with a comparison word** (comme, tel, pareil à…): *Il est rusé **comme** un renard.*
- **Métaphore** (metaphor): same link **without** a comparison word: *Cet homme est un renard.* — *Un océan de larmes.*
- **Personnification**: giving human traits to a thing or animal: *Le vent **hurle**.*
- **Allégorie** (allegory): an abstract idea shown as a concrete figure: *La Mort avec sa faux.*`,
},
{
  id: "fr-figures-intensite", s: "fr",
  t: { fr: "Figures de style : hyperbole, litote, euphémisme, antithèse, oxymore", en: "Figures of speech: hyperbole, litotes, euphemism, antithesis, oxymoron" },
  kw: "figures de style hyperbole litote euphemisme antithese oxymore exageration attenuation opposition figure of speech",
  fr: `- **Hyperbole** : exagération : *Je meurs de faim.* — *Je te l'ai dit mille fois.*
- **Litote** : dire moins pour suggérer plus : *Ce n'est pas mauvais.* (= c'est très bon) — *Va, je ne te hais point.*
- **Euphémisme** : adoucir une réalité dure : *Il nous a quittés.* (= il est mort)
- **Antithèse** : opposer deux idées dans une phrase : *Il est petit par la taille mais grand par le cœur.*
- **Oxymore** : deux mots contraires collés : *une obscure clarté*, *un silence assourdissant*.`,
  en: `- **Hyperbole**: exaggeration: *Je meurs de faim.* — *Je te l'ai dit mille fois.*
- **Litote** (litotes): saying less to mean more: *Ce n'est pas mauvais.* (= it's very good) — *Va, je ne te hais point.*
- **Euphémisme** (euphemism): softening a harsh fact: *Il nous a quittés.* (= he died)
- **Antithèse** (antithesis): two opposed ideas in one sentence: *Il est petit par la taille mais grand par le cœur.*
- **Oxymore** (oxymoron): two opposite words side by side: *une obscure clarté*, *un silence assourdissant*.`,
},
{
  id: "fr-figures-construction", s: "fr",
  t: { fr: "Figures de style : anaphore, énumération, gradation, chiasme, périphrase", en: "Figures of speech: anaphora, enumeration, climax, chiasmus, periphrasis" },
  kw: "figures de style anaphore enumeration accumulation gradation chiasme periphrase repetition figure of speech",
  fr: `- **Anaphore** : répéter un mot en début de phrases ou de vers : ***Rome**, l'unique objet de mon ressentiment ! **Rome**…*
- **Énumération / accumulation** : liste de termes : *Des pommes, des poires, des prunes…*
- **Gradation** : termes de plus en plus forts : *Va, cours, vole, et nous venge.*
- **Chiasme** : structure croisée A-B-B-A : *Il faut manger pour vivre et non vivre pour manger.*
- **Périphrase** : remplacer un mot par une expression : *la Ville Lumière* (= Paris), *le roi des animaux* (= le lion).`,
  en: `- **Anaphore** (anaphora): repeating a word at the start of sentences or lines: ***Rome**, l'unique objet de mon ressentiment ! **Rome**…*
- **Énumération / accumulation**: a list: *Des pommes, des poires, des prunes…*
- **Gradation** (climax): stronger and stronger words: *Va, cours, vole, et nous venge.*
- **Chiasme** (chiasmus): crossed A-B-B-A pattern: *Il faut manger pour vivre et non vivre pour manger.*
- **Périphrase** (periphrasis): an expression instead of a word: *la Ville Lumière* (= Paris), *le roi des animaux* (= the lion).`,
},
{
  id: "fr-types-texte", s: "fr",
  t: { fr: "Les types de textes", en: "Text types" },
  kw: "types de textes type de texte narratif descriptif explicatif argumentatif injonctif dialogal text types narrative descriptive",
  fr: `- **Narratif** : raconte une histoire (événements, personnages, temps du passé). *Un conte, un roman.*
- **Descriptif** : décrit un lieu, une personne, un objet (adjectifs, imparfait, organisation dans l'espace).
- **Explicatif** : fait comprendre un phénomène (*pourquoi ? comment ?*), présent, vocabulaire précis. *Un manuel.*
- **Argumentatif** : défend une opinion (thèse, arguments, exemples, connecteurs logiques).
- **Injonctif** : dit quoi faire (impératif, infinitif). *Une recette, un mode d'emploi.*
- **Dialogal** (conversationnel) : échanges entre personnages (tirets, guillemets).`,
  en: `- **Narratif** (narrative): tells a story (events, characters, past tenses). *A tale, a novel.*
- **Descriptif** (descriptive): describes a place, a person, an object (adjectives, imparfait, spatial order).
- **Explicatif** (explanatory): explains a phenomenon (*why? how?*), present tense, precise words. *A textbook.*
- **Argumentatif** (argumentative): defends an opinion (thesis, arguments, examples, linking words).
- **Injonctif** (instructional): tells you what to do (imperative, infinitive). *A recipe, a manual.*
- **Dialogal**: exchanges between characters (dashes, quotation marks).`,
},
{
  id: "fr-argumentation", s: "fr",
  t: { fr: "Le texte argumentatif", en: "The argumentative text" },
  kw: "argumentation argumentatif these argument exemple connecteurs logiques dissertation introduction conclusion redaction essay",
  fr: `- **Thèse** : l'opinion défendue. **Antithèse** : l'opinion opposée.
- **Argument** : la raison qui soutient la thèse. **Exemple** : un fait concret qui illustre l'argument.
- **Plan** : introduction (sujet + question + annonce du plan) → paragraphes (un argument + un exemple chacun) → conclusion (bilan + ouverture).
- **Connecteurs** : *d'abord, ensuite, enfin* ; *de plus, en outre* ; *cependant, pourtant, néanmoins* ; *car, en effet* ; *donc, ainsi, c'est pourquoi* ; *par exemple*.`,
  en: `- **Thèse** (thesis): the opinion defended. **Antithèse**: the opposite opinion.
- **Argument**: the reason supporting the thesis. **Exemple**: a concrete fact that illustrates it.
- **Structure**: introduction (topic + question + plan) → paragraphs (one argument + one example each) → conclusion (summary + opening).
- **Linking words**: *d'abord, ensuite, enfin*; *de plus, en outre*; *cependant, pourtant, néanmoins*; *car, en effet*; *donc, ainsi, c'est pourquoi*; *par exemple*.`,
},
{
  id: "fr-narrateur", s: "fr",
  t: { fr: "Narrateur et point de vue (focalisation)", en: "Narrator and point of view (focalisation)" },
  kw: "narrateur point de vue focalisation interne externe omnisciente narrator point of view auteur personnage",
  fr: `- L'**auteur** écrit le livre ; le **narrateur** raconte l'histoire (il peut être un personnage, *je*, ou extérieur, *il*).
- **Focalisation interne** : on voit par les yeux d'un personnage (ses pensées seulement).
- **Focalisation externe** : comme une caméra, on ne connaît pas les pensées.
- **Focalisation zéro (omnisciente)** : le narrateur sait tout (pensées de tous, passé, futur).`,
  en: `- The **author** writes the book; the **narrator** tells the story (a character, *je*, or outside, *il*).
- **Internal focalisation**: we see through one character's eyes (only their thoughts).
- **External focalisation**: like a camera, no thoughts are known.
- **Zero (omniscient) focalisation**: the narrator knows everything (everyone's thoughts, past, future).`,
},
{
  id: "fr-discours-rapporte", s: "fr",
  t: { fr: "Discours direct et indirect", en: "Direct and indirect (reported) speech in French" },
  kw: "discours direct indirect indirect libre paroles rapportees reported speech guillemets concordance des temps",
  fr: `- **Direct** : paroles exactes, guillemets / tirets : *Il dit : « Je suis fatigué. »*
- **Indirect** : subordonnée après un verbe de parole, pas de guillemets, changements de pronoms et de temps : *Il dit **qu'il est** fatigué.*
- Au passé (concordance) : présent → imparfait, passé composé → plus-que-parfait, futur → conditionnel : *Il a dit qu'il **était** fatigué et qu'il **viendrait** demain → le lendemain.*
- Question : *« Tu viens ? »* → *Il demande **si** je viens.*`,
  en: `- **Direct**: exact words, quotation marks / dashes: *Il dit : « Je suis fatigué. »*
- **Indirect**: a subordinate clause after a speech verb, no quotation marks, pronouns and tenses change: *Il dit **qu'il est** fatigué.*
- In the past (sequence of tenses): present → imparfait, passé composé → plus-que-parfait, future → conditional: *Il a dit qu'il **était** fatigué et qu'il **viendrait** le lendemain.*
- Question: *« Tu viens ? »* → *Il demande **si** je viens.*`,
},
{
  id: "fr-versification", s: "fr",
  t: { fr: "La poésie : vers, rimes, strophes", en: "Poetry: lines, rhymes, stanzas" },
  kw: "poesie versification vers rime strophe alexandrin octosyllabe syllabes rimes plates croisees embrassees sonnet poetry rhyme",
  fr: `- **Vers** : une ligne du poème. On compte les **syllabes** : alexandrin = 12, décasyllabe = 10, octosyllabe = 8. Le *e* muet se prononce devant une consonne, pas devant une voyelle ni en fin de vers.
- **Strophes** : quatrain (4 vers), tercet (3), distique (2). **Sonnet** = 2 quatrains + 2 tercets.
- **Rimes** : plates (AABB), croisées (ABAB), embrassées (ABBA).
- **Enjambement** : la phrase continue sur le vers suivant.`,
  en: `- **Vers** (line): count the **syllables**: alexandrin = 12, décasyllabe = 10, octosyllabe = 8. A silent *e* is pronounced before a consonant, not before a vowel or at the end of the line.
- **Stanzas**: quatrain (4 lines), tercet (3), distique (2). **Sonnet** = 2 quatrains + 2 tercets.
- **Rhymes**: plates (AABB), croisées (ABAB), embrassées (ABBA).
- **Enjambement**: the sentence runs on into the next line.`,
},
{
  id: "fr-registres", s: "fr",
  t: { fr: "Les niveaux de langue", en: "Language registers in French" },
  kw: "niveaux de langue registre familier courant soutenu register formal informal",
  fr: `- **Familier** (à l'oral, entre amis) : *J'ai pas capté, c'est trop cool, une bagnole.*
- **Courant** (normal) : *Je n'ai pas compris, c'est très bien, une voiture.*
- **Soutenu** (écrit, littéraire) : *Je n'ai point saisi, c'est remarquable, une automobile.*
À l'écrit scolaire : courant ou soutenu, avec la négation complète (*ne … pas*).`,
  en: `- **Familier** (informal, spoken with friends): *J'ai pas capté, c'est trop cool, une bagnole.*
- **Courant** (standard): *Je n'ai pas compris, c'est très bien, une voiture.*
- **Soutenu** (formal, literary): *Je n'ai point saisi, c'est remarquable, une automobile.*
In school writing: standard or formal, with the full negation (*ne … pas*).`,
},
{
  id: "fr-ponctuation", s: "fr",
  t: { fr: "La ponctuation et la virgule en français", en: "Punctuation and the comma in French" },
  kw: "ponctuation virgule point point-virgule deux-points guillemets punctuation comma french espace",
  fr: `- **Virgule** : sépare les éléments d'une énumération, isole un complément déplacé (*Le matin, je cours.*), une apposition, et se met avant *mais, car, donc* reliant deux propositions. Jamais entre le sujet et son verbe.
- **Point-virgule** : sépare deux propositions liées par le sens.
- **Deux-points** : annonce une explication, une liste ou des paroles.
- En français, espace avant **; : ! ?** et guillemets « … ».
- Devant une relative : virgule seulement si elle est explicative (*Mon frère, qui habite à Zurich, vient demain.*).`,
  en: `- **Comma**: separates items in a list, sets off a moved adverbial (*Le matin, je cours.*), an apposition, and goes before *mais, car, donc* joining two clauses. Never between the subject and its verb.
- **Semicolon**: separates two related clauses.
- **Colon**: announces an explanation, a list or speech.
- In French, a space before **; : ! ?** and quotation marks « … ».
- Before a French relative clause: a comma only if it's non-defining (*Mon frère, qui habite à Zurich, vient demain.*) — unlike German, where it is always needed.`,
},
];
