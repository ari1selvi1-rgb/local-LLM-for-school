// Built-in lesson cards: German (Allemand) for GE 11, École Moser. Checked by hand; examples are standard German.
// Fields: id, s (subject), t (title fr/en), kw (search words, fr/en/de), fr / en (card text, Markdown),
// more (extra sections shown for follow-up questions), deny (regexes: an AI text matching one contradicts the card).
export const DE = [
{
  id: "de-relativsatz", s: "de",
  t: { fr: "Les propositions relatives (Relativsätze)", en: "Relative clauses (Relativsätze)" },
  kw: "relativsatz relativsätze relative clause relative sentence relative pronoun relativpronomen proposition relative phrase relative pronom relatif komma comma virgule verb end verbe fin hauptsatz nebensatz der die das dem den denen dessen deren who which that",
  en: `A **relative clause** (Relativsatz) gives more information about a noun.

1. Main clause (Hauptsatz) first, then a **comma** — always.
2. Then a **relative pronoun** (der, die, das, …). Its **gender and number** come from the noun it refers to; its **case** comes from its job inside the relative clause.
3. The **conjugated verb goes to the end** of the relative clause.

- Das ist der Mann, **der** in Genf **wohnt**. — That is the man who lives in Geneva. (*der*: masculine, subject → Nominativ)
- Das ist die Frau, **die** ich gestern **gesehen habe**. — That is the woman (whom) I saw yesterday. (*die*: feminine, Akkusativ)
- Das Kind, **dem** ich **helfe**, ist nett. — The child (whom) I help is nice. (*helfen* + Dativ)`,
  fr: `Une **proposition relative** (Relativsatz) donne une information sur un nom.

1. D'abord la principale (Hauptsatz), puis une **virgule** — toujours.
2. Ensuite un **pronom relatif** (der, die, das, …). Son **genre et son nombre** viennent du nom qu'il remplace ; son **cas** vient de sa fonction dans la relative.
3. Le **verbe conjugué va à la fin** de la relative.

- Das ist der Mann, **der** in Genf **wohnt**. — C'est l'homme qui habite à Genève. (*der* : masculin, sujet → nominatif)
- Das ist die Frau, **die** ich gestern **gesehen habe**. — C'est la femme que j'ai vue hier. (*die* : féminin, accusatif)
- Das Kind, **dem** ich **helfe**, ist nett. — L'enfant que j'aide est gentil. (*helfen* + datif)`,
  more: [
    {
      en: `**Yes, you need a comma.** In German a relative clause is *always* separated by commas (unlike English "the man who…"). If it sits in the middle of the sentence, there is a comma before **and** after it:
- Der Film, **den** wir gestern **gesehen haben**, war super. — The film (that) we saw yesterday was great.

**Step by step:**
1. Find the noun you want to describe (*der Film*).
2. Its gender/number gives the pronoun family: masculine *der*, feminine *die*, neuter *das*, plural *die*.
3. Its job in the relative clause gives the case: subject → Nominativ (*der*), direct object → Akkusativ (*den*), after *helfen*, *mit*… → Dativ (*dem*, plural *denen*), "whose" → Genitiv (*dessen*/*deren*).
4. Put the conjugated verb at the end, then close with a comma if the sentence goes on.`,
      fr: `**Oui, il faut une virgule.** En allemand, la relative est *toujours* séparée par des virgules. Si elle est au milieu de la phrase, il y a une virgule avant **et** après :
- Der Film, **den** wir gestern **gesehen haben**, war super. — Le film que nous avons vu hier était super.

**Étape par étape :**
1. Trouve le nom que tu veux décrire (*der Film*).
2. Son genre/nombre donne la famille du pronom : masculin *der*, féminin *die*, neutre *das*, pluriel *die*.
3. Sa fonction dans la relative donne le cas : sujet → nominatif (*der*), COD → accusatif (*den*), après *helfen*, *mit*… → datif (*dem*, pluriel *denen*), « dont » → génitif (*dessen*/*deren*).
4. Mets le verbe conjugué à la fin, puis ferme avec une virgule si la phrase continue.`,
    },
    {
      en: `**Yes: Hauptsatz + Relativsatz.** A relative clause is a kind of subordinate clause (Nebensatz): it cannot stand alone.
- **Hauptsatz**: conjugated verb in 2nd position. *Ich habe einen Freund.*
- **Relativsatz**: right after the noun, comma, pronoun … verb at the end. *…, der in Genf wohnt.*

Joining two sentences: *Ich habe einen Freund. Der Freund wohnt in Genf.* → Ich habe einen Freund, **der** in Genf **wohnt**. — I have a friend who lives in Geneva.

With a preposition, the preposition comes first: Das ist die Stadt, **in der** ich **wohne**. — That is the city I live in.`,
      fr: `**Oui : Hauptsatz + Relativsatz.** La relative est une subordonnée (Nebensatz) : elle ne peut pas être seule.
- **Hauptsatz** : verbe conjugué en 2e position. *Ich habe einen Freund.*
- **Relativsatz** : juste après le nom, virgule, pronom … verbe à la fin. *…, der in Genf wohnt.*

Relier deux phrases : *Ich habe einen Freund. Der Freund wohnt in Genf.* → Ich habe einen Freund, **der** in Genf **wohnt**. — J'ai un ami qui habite à Genève.

Avec une préposition, elle vient en premier : Das ist die Stadt, **in der** ich **wohne**. — C'est la ville où j'habite.`,
    },
  ],
  deny: ["verb\\w* (is |comes |goes )?(placed |put )?after (its |the )?(direct )?object", "(no|without a|don.t need a|not need a) comma", "kein(e)? komma", "pas (de|besoin d.une) virgule", "verbe (vient |se place )?apr[eè]s (le|son) (cod|compl[eé]ment)"],
},
{
  id: "de-relativpronomen", s: "de",
  t: { fr: "Tableau des pronoms relatifs", en: "Relative pronoun table" },
  kw: "relativpronomen relative pronoun pronom relatif tableau table der die das den dem denen dessen deren whose dont cas case relativsatz",
  en: `| | masc. | fem. | neuter | plural |
|---|---|---|---|---|
| Nominativ | der | die | das | die |
| Akkusativ | den | die | das | die |
| Dativ | dem | der | dem | **denen** |
| Genitiv | **dessen** | **deren** | **dessen** | **deren** |

Gender/number = the noun before; case = the job in the relative clause.
- Der Lehrer, **den** ich mag, … (mögen + Akk.) — The teacher (whom) I like…
- Die Freunde, mit **denen** ich spiele, … — The friends I play with…
- Der Junge, **dessen** Vater Arzt ist, … — The boy whose father is a doctor…`,
  fr: `| | masc. | fém. | neutre | pluriel |
|---|---|---|---|---|
| Nominatif | der | die | das | die |
| Accusatif | den | die | das | die |
| Datif | dem | der | dem | **denen** |
| Génitif | **dessen** | **deren** | **dessen** | **deren** |

Genre/nombre = le nom avant ; cas = la fonction dans la relative.
- Der Lehrer, **den** ich mag, … (mögen + acc.) — Le prof que j'aime bien…
- Die Freunde, mit **denen** ich spiele, … — Les amis avec qui je joue…
- Der Junge, **dessen** Vater Arzt ist, … — Le garçon dont le père est médecin…`,
},
{
  id: "de-hauptsatz-nebensatz", s: "de",
  t: { fr: "Principale et subordonnée (Hauptsatz / Nebensatz)", en: "Main clause and subordinate clause (Hauptsatz / Nebensatz)" },
  kw: "hauptsatz nebensatz main clause subordinate clause proposition principale subordonnee verb end verbe fin komma comma virgule weil dass wenn ob word order ordre des mots",
  en: `- **Hauptsatz** (main clause): conjugated verb in **2nd position**. *Ich bleibe heute zu Hause.*
- **Nebensatz** (subordinate clause, after *weil, dass, wenn, obwohl, ob, als*… or a relative pronoun): conjugated verb at the **end**; always separated by a **comma**.

- Ich bleibe zu Hause, **weil** ich krank **bin**. — I stay at home because I am ill.
- Ich glaube, **dass** er recht **hat**. — I think (that) he is right.

If the Nebensatz comes **first**, the main clause starts with its verb (verb, comma, verb):
- **Weil** ich krank **bin**, **bleibe** ich zu Hause.`,
  fr: `- **Hauptsatz** (principale) : verbe conjugué en **2e position**. *Ich bleibe heute zu Hause.*
- **Nebensatz** (subordonnée, après *weil, dass, wenn, obwohl, ob, als*… ou un pronom relatif) : verbe conjugué à la **fin** ; toujours séparée par une **virgule**.

- Ich bleibe zu Hause, **weil** ich krank **bin**. — Je reste à la maison parce que je suis malade.
- Ich glaube, **dass** er recht **hat**. — Je crois qu'il a raison.

Si la subordonnée vient **en premier**, la principale commence par son verbe (verbe, virgule, verbe) :
- **Weil** ich krank **bin**, **bleibe** ich zu Hause.`,
  more: [{
    en: `With two verbs in the Nebensatz, the **conjugated** one is the very last:
- …, weil ich heute lernen **muss**. (modal verb)
- …, weil ich gestern krank gewesen **bin**. (Perfekt)
- …, dass ich um 7 Uhr **aufstehe**. (separable verb stays together)`,
    fr: `Avec deux verbes dans la subordonnée, le verbe **conjugué** est tout à la fin :
- …, weil ich heute lernen **muss**. (verbe de modalité)
- …, weil ich gestern krank gewesen **bin**. (Perfekt)
- …, dass ich um 7 Uhr **aufstehe**. (verbe séparable : il reste collé)`,
  }],
  deny: ["nebensatz[^.]*verb[^.]*(second|2nd|zweite)"],
},
{
  id: "de-v2", s: "de",
  t: { fr: "L'ordre des mots : verbe en 2e position (V2)", en: "Word order: verb in second position (V2)" },
  kw: "wortstellung word order ordre des mots verb second position v2 inversion verbe deuxieme place satzklammer verb bracket subject sujet",
  en: `In a German main clause the **conjugated verb is always the 2nd element**.
- **Ich** spiele heute Fußball.
- **Heute** spiele ich Fußball. (something else first → the subject moves after the verb: *inversion*)
- **Am Wochenende** spiele ich Fußball.

**Verb bracket (Satzklammer):** the second verb part goes to the end.
- Ich **habe** heute Fußball **gespielt**. (Perfekt)
- Ich **will** heute Fußball **spielen**. (modal verb)
- Ich **rufe** dich morgen **an**. (separable verb)`,
  fr: `Dans une principale allemande, le **verbe conjugué est toujours le 2e élément**.
- **Ich** spiele heute Fußball.
- **Heute** spiele ich Fußball. (autre chose en 1er → le sujet passe après le verbe : *inversion*)
- **Am Wochenende** spiele ich Fußball.

**La « parenthèse » (Satzklammer) :** la 2e partie du verbe va à la fin.
- Ich **habe** heute Fußball **gespielt**. (Perfekt)
- Ich **will** heute Fußball **spielen**. (verbe de modalité)
- Ich **rufe** dich morgen **an**. (verbe séparable)`,
},
{
  id: "de-tekamolo", s: "de",
  t: { fr: "L'ordre des compléments : TeKaMoLo", en: "Order of adverbials: TeKaMoLo" },
  kw: "tekamolo temporal kausal modal lokal order adverbs ordre complements circonstanciels wann warum wie wo",
  en: `In the middle of the sentence, adverbials usually come in this order: **Te**mporal (when?) – **Ka**usal (why?) – **Mo**dal (how?) – **Lo**kal (where?).
- Ich fahre **morgen** **wegen der Prüfung** **mit dem Zug** **nach Bern**. — Tomorrow I'm going to Bern by train because of the exam.
- Wir essen **heute** **zusammen** **im Restaurant**.`,
  fr: `Au milieu de la phrase, les compléments suivent en général l'ordre : **Te**mps (quand ?) – **Ka**use (pourquoi ?) – **Mo**dalité (comment ?) – **Lo**cal (où ?).
- Ich fahre **morgen** **wegen der Prüfung** **mit dem Zug** **nach Bern**. — Demain je vais à Berne en train à cause de l'examen.
- Wir essen **heute** **zusammen** **im Restaurant**.`,
},
{
  id: "de-konj-unterordnend", s: "de",
  t: { fr: "Conjonctions de subordination : weil, dass, obwohl…", en: "Subordinating conjunctions: weil, dass, obwohl…" },
  kw: "konjunktion conjunction conjonction weil dass obwohl wenn als ob damit wahrend nachdem bevor because that although parce que bien que verb end nebensatz komma",
  en: `These start a **Nebensatz** → comma + conjugated verb at the **end**:
| word | meaning |
|---|---|
| weil | because |
| dass | that |
| obwohl | although |
| wenn | if / when (repeated, present, future) |
| als | when (one event in the past) |
| ob | whether / if (yes-no question) |
| damit | so that |
| während / nachdem / bevor | while / after / before |

- Ich lerne, **weil** ich morgen eine Prüfung **habe**.
- Er weiß, **dass** ich müde **bin**.
- Wir gehen raus, **obwohl** es **regnet**. — We go out although it is raining.

⚠️ *dass* (conjunction, "that") ≠ *das* (article / relative pronoun): Ich weiß, **dass** das Buch gut ist.`,
  fr: `Ces mots ouvrent une **subordonnée** → virgule + verbe conjugué à la **fin** :
| mot | sens |
|---|---|
| weil | parce que |
| dass | que |
| obwohl | bien que |
| wenn | si / quand (répété, présent, futur) |
| als | quand (un seul fait passé) |
| ob | si (question oui/non) |
| damit | pour que |
| während / nachdem / bevor | pendant que / après que / avant que |

- Ich lerne, **weil** ich morgen eine Prüfung **habe**.
- Er weiß, **dass** ich müde **bin**.
- Wir gehen raus, **obwohl** es **regnet**. — On sort bien qu'il pleuve.

⚠️ *dass* (conjonction « que ») ≠ *das* (article / pronom relatif) : Ich weiß, **dass** das Buch gut ist.`,
  deny: ["(weil|dass|obwohl)[^.]*verb[^.]*(second|2nd)"],
},
{
  id: "de-konj-aduso", s: "de",
  t: { fr: "Conjonctions de coordination : und, aber, oder, denn, sondern", en: "Coordinating conjunctions: und, aber, oder, denn, sondern" },
  kw: "aduso und aber oder denn sondern and but or because coordination conjonction conjunction position null word order",
  en: `**ADUSO**: *aber, denn, und, sondern, oder* stand at "position 0": the word order does **not** change (verb still 2nd).
- Ich bleibe zu Hause, **denn** ich **bin** krank. — …because I am ill. (compare: weil ich krank bin)
- Ich mag Tee, **aber** ich trinke lieber Kaffee.
- Das ist nicht rot, **sondern** blau. (*sondern* = but rather, after a negation)

Comma before *aber, denn, sondern*.`,
  fr: `**ADUSO** : *aber, denn, und, sondern, oder* sont en « position 0 » : l'ordre des mots **ne change pas** (verbe toujours en 2e).
- Ich bleibe zu Hause, **denn** ich **bin** krank. — …car je suis malade. (comparer : weil ich krank bin)
- Ich mag Tee, **aber** ich trinke lieber Kaffee.
- Das ist nicht rot, **sondern** blau. (*sondern* = mais (au contraire), après une négation)

Virgule avant *aber, denn, sondern*.`,
},
{
  id: "de-deshalb-trotzdem", s: "de",
  t: { fr: "Adverbes de liaison : deshalb, trotzdem, dann…", en: "Linking adverbs: deshalb, trotzdem, dann…" },
  kw: "deshalb deswegen trotzdem dann danach ausserdem therefore nevertheless anyway inversion connecteur adverb linking",
  en: `*deshalb / deswegen* (that's why), *trotzdem* (anyway), *dann / danach* (then / afterwards), *außerdem* (moreover) take **position 1** → the verb comes right after them (inversion).
- Ich bin krank, **deshalb bleibe** ich zu Hause.
- Es regnet, **trotzdem gehe** ich spazieren. — It's raining, but I go for a walk anyway.
- Zuerst esse ich, **dann mache** ich meine Hausaufgaben.`,
  fr: `*deshalb / deswegen* (c'est pourquoi), *trotzdem* (quand même), *dann / danach* (ensuite / après), *außerdem* (en plus) occupent la **position 1** → le verbe vient juste après (inversion).
- Ich bin krank, **deshalb bleibe** ich zu Hause.
- Es regnet, **trotzdem gehe** ich spazieren. — Il pleut, mais je vais quand même me promener.
- Zuerst esse ich, **dann mache** ich meine Hausaufgaben.`,
},
{
  id: "de-akkusativ", s: "de",
  t: { fr: "Nominatif et accusatif", en: "Nominative and accusative (Nominativ / Akkusativ)" },
  kw: "nominativ akkusativ nominative accusative nominatif accusatif cas case direct object cod sujet subject den einen wen article",
  en: `- **Nominativ** = the subject (who does it?). *Der Hund bellt.*
- **Akkusativ** = the direct object (whom/what?). *Ich sehe den Hund.*

Only the **masculine** changes: der → **den**, ein → **einen**, kein → **keinen**.
| | m | f | n | pl |
|---|---|---|---|---|
| Nom. | der / ein | die / eine | das / ein | die / – |
| Akk. | **den / einen** | die / eine | das / ein | die / – |

- Ich habe **einen** Bruder und **eine** Schwester.
- Kennst du **den** Lehrer?`,
  fr: `- **Nominatif** = le sujet (qui fait l'action ?). *Der Hund bellt.*
- **Accusatif** = le COD (qui ? quoi ?). *Ich sehe den Hund.*

Seul le **masculin** change : der → **den**, ein → **einen**, kein → **keinen**.
| | m | f | n | pl |
|---|---|---|---|---|
| Nom. | der / ein | die / eine | das / ein | die / – |
| Acc. | **den / einen** | die / eine | das / ein | die / – |

- Ich habe **einen** Bruder und **eine** Schwester.
- Kennst du **den** Lehrer?`,
},
{
  id: "de-dativ", s: "de",
  t: { fr: "Le datif", en: "The dative (Dativ)" },
  kw: "dativ dative datif indirect object coi complement objet indirect wem dem der den einem einer helfen danken gefallen gehoren antworten case cas",
  en: `**Dativ** = indirect object (to whom? *wem?*), after Dativ prepositions and some verbs.
| | m | f | n | pl |
|---|---|---|---|---|
| Dat. | **dem / einem** | **der / einer** | **dem / einem** | **den** (+ -n) |

- Ich gebe **dem** Kind (Dat.) **einen** Apfel (Akk.). — I give the child an apple.
- Ich schenke **meiner** Mutter Blumen.
- Plural noun takes -n: mit den Kinder**n**.

Verbs with Dativ: *helfen, danken, gefallen, gehören, antworten, gratulieren, schmecken*.
- Ich helfe **dir**. — Das Buch gehört **mir**. — Gefällt **dir** der Film?`,
  fr: `**Datif** = complément d'objet indirect (à qui ? *wem?*), après les prépositions du datif et certains verbes.
| | m | f | n | pl |
|---|---|---|---|---|
| Dat. | **dem / einem** | **der / einer** | **dem / einem** | **den** (+ -n) |

- Ich gebe **dem** Kind (dat.) **einen** Apfel (acc.). — Je donne une pomme à l'enfant.
- Ich schenke **meiner** Mutter Blumen.
- Le nom au pluriel prend -n : mit den Kinder**n**.

Verbes + datif : *helfen, danken, gefallen, gehören, antworten, gratulieren, schmecken*.
- Ich helfe **dir**. — Das Buch gehört **mir**. — Gefällt **dir** der Film?`,
},
{
  id: "de-genitiv", s: "de",
  t: { fr: "Le génitif", en: "The genitive (Genitiv)" },
  kw: "genitiv genitive genitif possession des eines wessen whose wegen trotz wahrend statt",
  en: `**Genitiv** = possession (whose? *wessen?*).
| | m | f | n | pl |
|---|---|---|---|---|
| Gen. | **des** …(e)s | **der** | **des** …(e)s | **der** |

- das Auto **des** Vater**s** / meines Vater**s** — the (my) father's car
- die Tasche **der** Lehrerin — the teacher's bag
- Names: **Annas** Buch (no apostrophe).

Prepositions + Genitiv: *wegen, trotz, während, statt*: **wegen des** Wetters (spoken often *wegen dem Wetter*).`,
  fr: `**Génitif** = la possession (de qui ? *wessen?*).
| | m | f | n | pl |
|---|---|---|---|---|
| Gén. | **des** …(e)s | **der** | **des** …(e)s | **der** |

- das Auto **des** Vater**s** / meines Vater**s** — la voiture du (de mon) père
- die Tasche **der** Lehrerin — le sac de la prof
- Prénoms : **Annas** Buch (sans apostrophe).

Prépositions + génitif : *wegen, trotz, während, statt* : **wegen des** Wetters (à l'oral souvent *wegen dem Wetter*).`,
},
{
  id: "de-praep-akk-dat", s: "de",
  t: { fr: "Prépositions + accusatif / + datif", en: "Prepositions with accusative / with dative" },
  kw: "praposition preposition prepositions akkusativ dativ durch fur gegen ohne um aus bei mit nach seit von zu gegenuber zum zur vom beim",
  en: `**Always Akkusativ:** *durch, für, gegen, ohne, um, bis, entlang*
- Das Geschenk ist **für dich**. — Wir gehen **durch den** Park.

**Always Dativ:** *aus, außer, bei, mit, nach, seit, von, zu, gegenüber*
- Ich fahre **mit dem** Bus. — Ich wohne **seit zwei Jahren** in Genf. — Ich gehe **zum** Arzt.

Short forms: zu dem = **zum**, zu der = **zur**, von dem = **vom**, bei dem = **beim**.`,
  fr: `**Toujours + accusatif :** *durch, für, gegen, ohne, um, bis, entlang*
- Das Geschenk ist **für dich**. — Wir gehen **durch den** Park.

**Toujours + datif :** *aus, außer, bei, mit, nach, seit, von, zu, gegenüber*
- Ich fahre **mit dem** Bus. — Ich wohne **seit zwei Jahren** in Genf. — Ich gehe **zum** Arzt.

Contractions : zu dem = **zum**, zu der = **zur**, von dem = **vom**, bei dem = **beim**.`,
},
{
  id: "de-wechselpraep", s: "de",
  t: { fr: "Prépositions mixtes : wo ? (datif) / wohin ? (accusatif)", en: "Two-way prepositions: wo? (dative) / wohin? (accusative)" },
  kw: "wechselprapositionen two-way prepositions prepositions mixtes wo wohin an auf hinter in neben uber unter vor zwischen im ins am ans legen liegen stellen stehen",
  en: `*an, auf, hinter, in, neben, über, unter, vor, zwischen* take:
- **Dativ** for a place, no movement (**Wo?**): Das Buch **liegt auf dem** Tisch.
- **Akkusativ** for a direction, movement towards (**Wohin?**): Ich **lege** das Buch **auf den** Tisch.

- Ich bin **im** Kino (in dem). — Ich gehe **ins** Kino (in das).
- Pairs: *liegen/legen, stehen/stellen, sitzen/setzen, hängen*.`,
  fr: `*an, auf, hinter, in, neben, über, unter, vor, zwischen* prennent :
- le **datif** pour un lieu sans déplacement (**Wo?**) : Das Buch **liegt auf dem** Tisch.
- l'**accusatif** pour une direction, un déplacement (**Wohin?**) : Ich **lege** das Buch **auf den** Tisch.

- Ich bin **im** Kino (in dem). — Ich gehe **ins** Kino (in das).
- Paires : *liegen/legen, stehen/stellen, sitzen/setzen, hängen*.`,
},
{
  id: "de-personalpronomen", s: "de",
  t: { fr: "Pronoms personnels (nom., acc., dat.)", en: "Personal pronouns (nom., acc., dat.)" },
  kw: "personalpronomen personal pronouns pronoms personnels mich mir dich dir ihn ihm uns euch ihnen",
  en: `| Nom. | ich | du | er | sie | es | wir | ihr | sie / Sie |
|---|---|---|---|---|---|---|---|---|
| Akk. | mich | dich | ihn | sie | es | uns | euch | sie / Sie |
| Dat. | mir | dir | ihm | ihr | ihm | uns | euch | ihnen / Ihnen |

- Ich sehe **ihn**. (Akk.) — Ich helfe **ihm**. (Dat.)
- *Sie* with a capital = polite "you": Kann ich **Ihnen** helfen?`,
  fr: `| Nom. | ich | du | er | sie | es | wir | ihr | sie / Sie |
|---|---|---|---|---|---|---|---|---|
| Acc. | mich | dich | ihn | sie | es | uns | euch | sie / Sie |
| Dat. | mir | dir | ihm | ihr | ihm | uns | euch | ihnen / Ihnen |

- Ich sehe **ihn**. (acc.) — Ich helfe **ihm**. (dat.)
- *Sie* avec majuscule = vouvoiement : Kann ich **Ihnen** helfen?`,
},
{
  id: "de-praesens", s: "de",
  t: { fr: "Le présent (Präsens)", en: "The present tense (Präsens)" },
  kw: "prasens present tense present conjugaison conjugation endings terminaisons sein haben spielen fahren sprechen lesen vokalwechsel",
  en: `Endings: ich **-e**, du **-st**, er/sie/es **-t**, wir **-en**, ihr **-t**, sie/Sie **-en**.
- spielen: ich spiele, du spielst, er spielt, wir spielen, ihr spielt, sie spielen.

Vowel change (du, er only): *fahren* → du f**ä**hrst, er f**ä**hrt; *sprechen* → du spr**i**chst, er spr**i**cht; *lesen* → du l**ie**st, er l**ie**st; *sehen* → du s**ie**hst.

- **sein**: bin, bist, ist, sind, seid, sind.
- **haben**: habe, hast, hat, haben, habt, haben.`,
  fr: `Terminaisons : ich **-e**, du **-st**, er/sie/es **-t**, wir **-en**, ihr **-t**, sie/Sie **-en**.
- spielen : ich spiele, du spielst, er spielt, wir spielen, ihr spielt, sie spielen.

Changement de voyelle (du, er seulement) : *fahren* → du f**ä**hrst, er f**ä**hrt ; *sprechen* → du spr**i**chst, er spr**i**cht ; *lesen* → du l**ie**st, er l**ie**st ; *sehen* → du s**ie**hst.

- **sein** : bin, bist, ist, sind, seid, sind.
- **haben** : habe, hast, hat, haben, habt, haben.`,
},
{
  id: "de-perfekt", s: "de",
  t: { fr: "Le Perfekt (passé composé)", en: "The Perfekt (spoken past tense)" },
  kw: "perfekt past tense passe compose parfait haben sein partizip participe passe auxiliaire auxiliary gegangen gemacht",
  en: `**Perfekt = haben or sein (conjugated, 2nd position) + Partizip II (at the end).** It is the normal past tense when speaking.
- Ich **habe** Fußball **gespielt**. — I played football.
- Wir **haben** Pizza **gegessen**.

**sein** for movement from A to B or a change of state, and *sein, bleiben, werden, passieren*:
- Ich **bin** nach Bern **gefahren**. — Er **ist** gestern **gekommen**. — Sie **ist** zu Hause **geblieben**.
Most other verbs: **haben**.`,
  fr: `**Perfekt = haben ou sein (conjugué, 2e position) + participe II (à la fin).** C'est le passé normal à l'oral.
- Ich **habe** Fußball **gespielt**. — J'ai joué au foot.
- Wir **haben** Pizza **gegessen**.

**sein** pour un déplacement d'un point A à B ou un changement d'état, et *sein, bleiben, werden, passieren* :
- Ich **bin** nach Bern **gefahren**. — Er **ist** gestern **gekommen**. — Sie **ist** zu Hause **geblieben**.
La plupart des autres verbes : **haben**.`,
},
{
  id: "de-partizip2", s: "de",
  t: { fr: "Le participe II (formation)", en: "How to form the Partizip II" },
  kw: "partizip ii participle participe passe ge gemacht geschrieben formation regular irregular regulier irregulier ieren trennbar untrennbar",
  en: `- **Regular** (weak): ge- + stem + **-t**: machen → **gemacht**, spielen → gespielt, arbeiten → gearbeitet.
- **Irregular** (strong): ge- + stem (often new vowel) + **-en**: schreiben → **geschrieben**, trinken → getrunken, essen → gegessen, lesen → gelesen, gehen → gegangen.
- **No ge-**: verbs in *-ieren* (studieren → studiert) and inseparable prefixes *be-, emp-, ent-, er-, ge-, miss-, ver-, zer-* (besuchen → besucht, verstehen → verstanden, erzählen → erzählt).
- **Separable** verbs: ge- in the middle: aufmachen → auf**ge**macht, einkaufen → ein**ge**kauft, anrufen → an**ge**rufen.`,
  fr: `- **Réguliers** (faibles) : ge- + radical + **-t** : machen → **gemacht**, spielen → gespielt, arbeiten → gearbeitet.
- **Irréguliers** (forts) : ge- + radical (souvent autre voyelle) + **-en** : schreiben → **geschrieben**, trinken → getrunken, essen → gegessen, lesen → gelesen, gehen → gegangen.
- **Sans ge-** : verbes en *-ieren* (studieren → studiert) et préfixes inséparables *be-, emp-, ent-, er-, ge-, miss-, ver-, zer-* (besuchen → besucht, verstehen → verstanden, erzählen → erzählt).
- Verbes **séparables** : ge- au milieu : aufmachen → auf**ge**macht, einkaufen → ein**ge**kauft, anrufen → an**ge**rufen.`,
},
{
  id: "de-praeteritum", s: "de",
  t: { fr: "Le prétérit (Präteritum)", en: "The simple past (Präteritum)" },
  kw: "prateritum preterit simple past imparfait passe simple war hatte ging kam machte written past ecrit",
  en: `Used mainly in **written** texts and stories; when speaking, mostly for *sein, haben* and modal verbs.
- **Regular**: stem + **-te**: machen → ich mach**te**, du mach**test**, er mach**te**, wir mach**ten**, ihr mach**tet**, sie mach**ten**.
- **Irregular**: new stem, no ending for ich/er: gehen → ich **ging**, kommen → **kam**, sehen → **sah**, fahren → **fuhr**, schreiben → **schrieb**.
- **sein** → war, **haben** → hatte, **werden** → wurde.
- Modals: konnte, musste, durfte, sollte, wollte, mochte.

- Als Kind **war** ich oft in Deutschland. — Gestern **hatte** ich keine Zeit.`,
  fr: `S'emploie surtout à l'**écrit** et dans les récits ; à l'oral surtout pour *sein, haben* et les verbes de modalité.
- **Réguliers** : radical + **-te** : machen → ich mach**te**, du mach**test**, er mach**te**, wir mach**ten**, ihr mach**tet**, sie mach**ten**.
- **Irréguliers** : nouveau radical, sans terminaison pour ich/er : gehen → ich **ging**, kommen → **kam**, sehen → **sah**, fahren → **fuhr**, schreiben → **schrieb**.
- **sein** → war, **haben** → hatte, **werden** → wurde.
- Modaux : konnte, musste, durfte, sollte, wollte, mochte.

- Als Kind **war** ich oft in Deutschland. — Gestern **hatte** ich keine Zeit.`,
},
{
  id: "de-modalverben", s: "de",
  t: { fr: "Les verbes de modalité", en: "Modal verbs (Modalverben)" },
  kw: "modalverben modal verbs verbes de modalite konnen mussen durfen sollen wollen mogen mochte can must may want should pouvoir devoir vouloir infinitive end",
  en: `| | können (can) | müssen (must) | dürfen (may) | wollen (want) | sollen (should) | möchten (would like) |
|---|---|---|---|---|---|---|
| ich | kann | muss | darf | will | soll | möchte |
| du | kannst | musst | darfst | willst | sollst | möchtest |
| er/sie | kann | muss | darf | will | soll | möchte |
| wir/sie | können | müssen | dürfen | wollen | sollen | möchten |
| ihr | könnt | müsst | dürft | wollt | sollt | möchtet |

The modal is conjugated (2nd position), the other verb is an **infinitive at the end** (no *zu*):
- Ich **kann** heute nicht **kommen**. — Du **musst** deine Hausaufgaben **machen**.
- In a Nebensatz the modal goes last: …, weil ich lernen **muss**.
- *nicht müssen* = not have to: Du musst nicht kommen. *nicht dürfen* = must not: Du darfst hier nicht rauchen.`,
  fr: `| | können (pouvoir) | müssen (devoir) | dürfen (avoir le droit) | wollen (vouloir) | sollen (devoir, censé) | möchten (aimerait) |
|---|---|---|---|---|---|---|
| ich | kann | muss | darf | will | soll | möchte |
| du | kannst | musst | darfst | willst | sollst | möchtest |
| er/sie | kann | muss | darf | will | soll | möchte |
| wir/sie | können | müssen | dürfen | wollen | sollen | möchten |
| ihr | könnt | müsst | dürft | wollt | sollt | möchtet |

Le modal est conjugué (2e position), l'autre verbe est un **infinitif à la fin** (sans *zu*) :
- Ich **kann** heute nicht **kommen**. — Du **musst** deine Hausaufgaben **machen**.
- Dans une subordonnée, le modal est tout à la fin : …, weil ich lernen **muss**.
- *nicht müssen* = ne pas être obligé : Du musst nicht kommen. *nicht dürfen* = interdiction : Du darfst hier nicht rauchen.`,
},
{
  id: "de-trennbar", s: "de",
  t: { fr: "Verbes à particule séparable", en: "Separable verbs (trennbare Verben)" },
  kw: "trennbare verben separable verbs verbes separables particule prefix aufstehen anrufen einkaufen fernsehen mitkommen abfahren ankommen",
  en: `Prefixes like *auf-, an-, ab-, aus-, ein-, mit-, zu-, fern-* split off and go to the **end** in a main clause:
- aufstehen: Ich **stehe** um 7 Uhr **auf**. — anrufen: Ich **rufe** dich morgen **an**.
- With a modal: Ich muss früh **aufstehen**. (together)
- In a Nebensatz: …, weil ich früh **aufstehe**. (together, at the end)
- Perfekt: Ich bin früh auf**ge**standen.
Inseparable prefixes never split: *be-, emp-, ent-, er-, ge-, miss-, ver-, zer-* (Ich **verstehe** das).`,
  fr: `Les particules comme *auf-, an-, ab-, aus-, ein-, mit-, zu-, fern-* se détachent et vont à la **fin** dans la principale :
- aufstehen : Ich **stehe** um 7 Uhr **auf**. — anrufen : Ich **rufe** dich morgen **an**.
- Avec un modal : Ich muss früh **aufstehen**. (collé)
- Dans une subordonnée : …, weil ich früh **aufstehe**. (collé, à la fin)
- Perfekt : Ich bin früh auf**ge**standen.
Préfixes inséparables, jamais détachés : *be-, emp-, ent-, er-, ge-, miss-, ver-, zer-* (Ich **verstehe** das).`,
},
{
  id: "de-reflexiv", s: "de",
  t: { fr: "Verbes pronominaux (réfléchis)", en: "Reflexive verbs" },
  kw: "reflexive verben reflexive verbs verbes pronominaux reflechis sich mich dich uns euch waschen freuen interessieren erinnern beeilen",
  en: `sich waschen: ich wasche **mich**, du wäschst **dich**, er wäscht **sich**, wir waschen **uns**, ihr wascht **euch**, sie waschen **sich**.
- With another object, Dativ: Ich wasche **mir** die Hände.
- Common: *sich freuen auf* (look forward to) / *über* (be happy about), *sich interessieren für*, *sich erinnern an*, *sich beeilen*.
- Ich **freue mich auf** die Ferien. — Ich **interessiere mich für** Musik.`,
  fr: `sich waschen : ich wasche **mich**, du wäschst **dich**, er wäscht **sich**, wir waschen **uns**, ihr wascht **euch**, sie waschen **sich**.
- Avec un autre complément, datif : Ich wasche **mir** die Hände.
- Fréquents : *sich freuen auf* (se réjouir de, à venir) / *über* (être content de), *sich interessieren für*, *sich erinnern an*, *sich beeilen*.
- Ich **freue mich auf** die Ferien. — Ich **interessiere mich für** Musik.`,
},
{
  id: "de-futur", s: "de",
  t: { fr: "Le futur (werden + infinitif)", en: "The future (werden + infinitive)" },
  kw: "futur future tense werden infinitiv wird werde will future",
  en: `**werden** (conjugated) + **infinitive at the end**: werde, wirst, wird, werden, werdet, werden.
- Ich **werde** morgen **lernen**. — Es **wird** regnen.
Very often German just uses the **present + a time word**: Morgen **fahre** ich nach Bern.
⚠️ *Ich will* = I want (not "I will").`,
  fr: `**werden** (conjugué) + **infinitif à la fin** : werde, wirst, wird, werden, werdet, werden.
- Ich **werde** morgen **lernen**. — Es **wird** regnen.
Très souvent, l'allemand utilise simplement le **présent + un mot de temps** : Morgen **fahre** ich nach Bern.
⚠️ *Ich will* = je veux (pas « je vais »).`,
},
{
  id: "de-konjunktiv2", s: "de",
  t: { fr: "Le subjonctif II (conditionnel)", en: "Konjunktiv II (would / conditional)" },
  kw: "konjunktiv ii conditional conditionnel subjonctif wurde ware hatte konnte if wenn hypothese wish souhait politesse polite",
  en: `For wishes, polite requests and unreal "if" sentences.
- **würde + infinitive**: Ich **würde** gern ins Kino **gehen**.
- Common own forms: sein → **wäre**, haben → **hätte**, können → **könnte**, müssen → müsste.
- **Wenn** ich reich **wäre**, **würde** ich ein Haus **kaufen**. — If I were rich, I would buy a house.
- Polite: **Könntest** du mir helfen? — Ich **hätte** gern einen Kaffee.`,
  fr: `Pour les souhaits, la politesse et les hypothèses irréelles (« si… »).
- **würde + infinitif** : Ich **würde** gern ins Kino **gehen**.
- Formes propres fréquentes : sein → **wäre**, haben → **hätte**, können → **könnte**, müssen → müsste.
- **Wenn** ich reich **wäre**, **würde** ich ein Haus **kaufen**. — Si j'étais riche, j'achèterais une maison.
- Politesse : **Könntest** du mir helfen? — Ich **hätte** gern einen Kaffee.`,
},
{
  id: "de-passiv", s: "de",
  t: { fr: "Le passif", en: "The passive (Passiv)" },
  kw: "passiv passive passif werden partizip wird gebaut von agent",
  en: `**werden + Partizip II** (the action is what matters, not who does it).
- Präsens: Das Haus **wird** **gebaut**. — The house is being built.
- Präteritum: Das Auto **wurde** gestern **repariert**.
- Perfekt: Das Auto **ist** repariert **worden**.
- Who does it: **von + Dativ**: Der Kuchen wird **von meiner** Oma gebacken.`,
  fr: `**werden + participe II** (l'action compte, pas qui la fait).
- Présent : Das Haus **wird** **gebaut**. — La maison est en construction.
- Prétérit : Das Auto **wurde** gestern **repariert**.
- Perfekt : Das Auto **ist** repariert **worden**.
- Complément d'agent : **von + datif** : Der Kuchen wird **von meiner** Oma gebacken.`,
},
{
  id: "de-adjektiv", s: "de",
  t: { fr: "Les terminaisons des adjectifs", en: "Adjective endings" },
  kw: "adjektivendungen adjective endings terminaisons adjectifs declinaison declension guter gute gutes guten der gute ein guter",
  en: `Only an adjective **before** a noun takes an ending (*Das Auto ist neu* → no ending).

**After der/die/das (der-words):** **-e** in Nominativ singular and Akkusativ fem./neuter, otherwise **-en**.
- der gut**e** Mann, die gut**e** Frau, das gut**e** Kind, die gut**en** Kinder
- Akk.: den gut**en** Mann; Dat.: mit dem gut**en** Mann, mit der gut**en** Frau

**After ein/kein/mein (ein-words):** the adjective shows the gender where *ein* doesn't:
- Nom.: ein gut**er** Mann, eine gut**e** Frau, ein gut**es** Kind
- Akk.: einen gut**en** Mann, eine gut**e** Frau, ein gut**es** Kind
- Dat.: einem gut**en** Mann, einer gut**en** Frau; plural: keine gut**en** Kinder

**No article:** endings like the article: gut**er** Wein, gut**e** Milch, gut**es** Brot, gut**e** Äpfel.`,
  fr: `Seul l'adjectif **devant** un nom prend une terminaison (*Das Auto ist neu* → pas de terminaison).

**Après der/die/das :** **-e** au nominatif singulier et à l'accusatif fém./neutre, sinon **-en**.
- der gut**e** Mann, die gut**e** Frau, das gut**e** Kind, die gut**en** Kinder
- Acc. : den gut**en** Mann ; Dat. : mit dem gut**en** Mann, mit der gut**en** Frau

**Après ein/kein/mein :** l'adjectif montre le genre quand *ein* ne le montre pas :
- Nom. : ein gut**er** Mann, eine gut**e** Frau, ein gut**es** Kind
- Acc. : einen gut**en** Mann, eine gut**e** Frau, ein gut**es** Kind
- Dat. : einem gut**en** Mann, einer gut**en** Frau ; pluriel : keine gut**en** Kinder

**Sans article :** terminaisons comme l'article : gut**er** Wein, gut**e** Milch, gut**es** Brot, gut**e** Äpfel.`,
},
{
  id: "de-komparativ", s: "de",
  t: { fr: "Comparatif et superlatif", en: "Comparative and superlative" },
  kw: "komparativ superlativ comparative superlative comparatif superlatif als wie besser am besten groesser schneller mehr lieber",
  en: `- **Comparative**: + **-er** (+ *als*): Er ist schnell**er als** ich.
- **Superlative**: **am** + **-sten**: Sie läuft **am** schnell**sten**. / der schnell**ste** Läufer
- Short adjectives often get an umlaut: alt → **ä**lter → am **ä**ltesten; groß → gr**ö**ßer → am größten.
- Irregular: gut → **besser** → am **besten**; viel → **mehr** → am **meisten**; gern → **lieber** → am **liebsten**.
- Equality: **so** … **wie**: Sie ist so groß wie ich.`,
  fr: `- **Comparatif** : + **-er** (+ *als*) : Er ist schnell**er als** ich.
- **Superlatif** : **am** + **-sten** : Sie läuft **am** schnell**sten**. / der schnell**ste** Läufer
- Les adjectifs courts prennent souvent un Umlaut : alt → **ä**lter → am **ä**ltesten ; groß → gr**ö**ßer → am größten.
- Irréguliers : gut → **besser** → am **besten** ; viel → **mehr** → am **meisten** ; gern → **lieber** → am **liebsten**.
- Égalité : **so** … **wie** : Sie ist so groß wie ich.`,
},
{
  id: "de-negation", s: "de",
  t: { fr: "La négation : nicht ou kein ?", en: "Negation: nicht or kein?" },
  kw: "negation nicht kein keine not no pas ne negation",
  en: `- **kein** for a noun with *ein* or with no article: Ich habe **kein** Auto. — Ich habe **keine** Zeit. (kein declines like *ein*)
- **nicht** for everything else (verb, adjective, noun with *der/die/das*, names): Ich komme **nicht**. — Das ist **nicht** teuer. — Ich sehe den Film **nicht**.
- *nicht* usually goes before the part it negates or at the end: Ich gehe **nicht** ins Kino.`,
  fr: `- **kein** devant un nom avec *ein* ou sans article : Ich habe **kein** Auto. — Ich habe **keine** Zeit. (kein se décline comme *ein*)
- **nicht** pour tout le reste (verbe, adjectif, nom avec *der/die/das*, prénoms) : Ich komme **nicht**. — Das ist **nicht** teuer. — Ich sehe den Film **nicht**.
- *nicht* se place en général devant ce qu'il nie ou à la fin : Ich gehe **nicht** ins Kino.`,
},
{
  id: "de-fragen", s: "de",
  t: { fr: "Poser une question (directe et indirecte)", en: "Asking questions (direct and indirect)" },
  kw: "fragen ask asking poser interrogative w-frage ja nein indirect indirecte ob wo wann warum wer wie was welche",
  en: `- **W-question**: question word + verb + subject: **Wo wohnst** du? — **Warum lernst** du Deutsch?
- **Yes/no question**: verb first: **Wohnst** du in Genf?
- **Indirect question** = Nebensatz, verb at the end: Ich weiß nicht, **wo** er **wohnt**. — Kannst du mir sagen, **ob** der Zug pünktlich **ist**?
Question words: wer (who), was (what), wo (where), wohin (where to), woher (where from), wann (when), warum (why), wie (how), welche(r) (which).`,
  fr: `- **Question avec mot interrogatif** : mot + verbe + sujet : **Wo wohnst** du? — **Warum lernst** du Deutsch?
- **Question oui/non** : verbe en premier : **Wohnst** du in Genf?
- **Question indirecte** = subordonnée, verbe à la fin : Ich weiß nicht, **wo** er **wohnt**. — Kannst du mir sagen, **ob** der Zug pünktlich **ist**?
Mots interrogatifs : wer (qui), was (quoi), wo (où), wohin (vers où), woher (d'où), wann (quand), warum (pourquoi), wie (comment), welche(r) (quel).`,
},
{
  id: "de-zu-infinitiv", s: "de",
  t: { fr: "L'infinitif avec zu et um … zu", en: "Infinitive with zu, and um … zu" },
  kw: "zu infinitiv infinitive infinitif um zu in order to pour lust vergessen versuchen",
  en: `- After many verbs/expressions: **, … zu + infinitive** at the end: Ich habe keine Lust, Hausaufgaben **zu machen**. — Ich versuche, pünktlich **zu sein**.
- Separable verbs: *zu* in the middle: Ich habe vergessen, die Tür ab**zu**schließen.
- **um … zu** = in order to: Ich lerne viel, **um** die Prüfung **zu bestehen**.
- No *zu* after modal verbs: Ich muss lernen.`,
  fr: `- Après beaucoup de verbes/expressions : **, … zu + infinitif** à la fin : Ich habe keine Lust, Hausaufgaben **zu machen**. — Ich versuche, pünktlich **zu sein**.
- Verbes séparables : *zu* au milieu : Ich habe vergessen, die Tür ab**zu**schließen.
- **um … zu** = pour (but) : Ich lerne viel, **um** die Prüfung **zu bestehen**.
- Pas de *zu* après un verbe de modalité : Ich muss lernen.`,
},
{
  id: "de-genus", s: "de",
  t: { fr: "Le genre des noms (der, die, das)", en: "Noun gender (der, die, das)" },
  kw: "genus gender genre der die das article masculin feminin neutre masculine feminine neuter ung heit keit chen plural pluriel",
  en: `Learn every noun **with its article**. Helpful rules:
- **die**: -ung, -heit, -keit, -schaft, -ion, -tät, -ei (die Zeitung, die Freiheit, die Möglichkeit, die Nation, die Bäckerei)
- **das**: -chen, -lein, -um, -ment (das Mädchen, das Museum, das Instrument)
- **der**: days, months, seasons (der Montag, der Mai, der Winter), -ling, -ismus
- Plural article is always **die**.
- Compound nouns: the **last** word decides: das Haus + die Tür → **die** Haustür.
- All nouns start with a **capital letter**.`,
  fr: `Apprends chaque nom **avec son article**. Règles utiles :
- **die** : -ung, -heit, -keit, -schaft, -ion, -tät, -ei (die Zeitung, die Freiheit, die Möglichkeit, die Nation, die Bäckerei)
- **das** : -chen, -lein, -um, -ment (das Mädchen, das Museum, das Instrument)
- **der** : jours, mois, saisons (der Montag, der Mai, der Winter), -ling, -ismus
- L'article pluriel est toujours **die**.
- Noms composés : le **dernier** mot décide : das Haus + die Tür → **die** Haustür.
- Tous les noms prennent une **majuscule**.`,
},
{
  id: "de-wenn-als", s: "de",
  t: { fr: "Wenn ou als ? (quand)", en: "Wenn or als? (when)" },
  kw: "wenn als when quand lorsque past passe repeated repete once une fois",
  en: `Both start a Nebensatz (verb at the end).
- **als** = one single event or period in the **past**: **Als** ich klein **war**, wohnte ich in Genf.
- **wenn** = present, future, or **repeated** past events (every time): **Wenn** ich Zeit **habe**, spiele ich Fußball. — Immer **wenn** ich in Berlin war, besuchte ich meine Tante.
- *wenn* also means "if": Wenn es regnet, bleiben wir zu Hause.`,
  fr: `Les deux ouvrent une subordonnée (verbe à la fin).
- **als** = un seul fait ou une seule période dans le **passé** : **Als** ich klein **war**, wohnte ich in Genf.
- **wenn** = présent, futur, ou faits passés **répétés** (chaque fois) : **Wenn** ich Zeit **habe**, spiele ich Fußball. — Immer **wenn** ich in Berlin war, besuchte ich meine Tante.
- *wenn* veut aussi dire « si » : Wenn es regnet, bleiben wir zu Hause.`,
},
{
  id: "de-uhrzeit", s: "de",
  t: { fr: "L'heure, les jours et les mois", en: "Telling the time, days and months" },
  kw: "uhrzeit time heure wie spat ist es halb viertel nach vor tage days jours monate months mois montag dienstag januar",
  en: `- Wie spät ist es? / Wie viel Uhr ist es?
- 7:00 Es ist sieben Uhr. — 3:15 Viertel nach drei. — 3:45 Viertel vor vier. — 2:10 zehn nach zwei.
- ⚠️ **halb acht = 7:30** (half *to* eight), not 8:30!
- Days (der): Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag. **am** Montag.
- Months (der): Januar, Februar, März, April, Mai, Juni, Juli, August, September, Oktober, November, Dezember. **im** Mai.
- **um** 8 Uhr (at 8 o'clock).`,
  fr: `- Wie spät ist es? / Wie viel Uhr ist es?
- 7h00 Es ist sieben Uhr. — 3h15 Viertel nach drei. — 3h45 Viertel vor vier. — 2h10 zehn nach zwei.
- ⚠️ **halb acht = 7h30** (une demi-heure *avant* huit), pas 8h30 !
- Jours (der) : Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag. **am** Montag.
- Mois (der) : Januar, Februar, März, April, Mai, Juni, Juli, August, September, Oktober, November, Dezember. **im** Mai.
- **um** 8 Uhr (à 8 heures).`,
},
{
  id: "de-vokabeln-schule", s: "de",
  t: { fr: "Vocabulaire : l'école", en: "Vocabulary: school" },
  kw: "vokabeln vocabulary vocabulaire wortschatz schule school ecole unterricht hausaufgaben prufung note lehrer fach stundenplan pause",
  en: `- die Schule (school), der Unterricht (lessons), die Stunde (lesson, hour), das Fach (subject)
- die Hausaufgaben (pl., homework), die Prüfung (exam), der Test, die Note (mark)
- der Lehrer / die Lehrerin (teacher), der Schüler / die Schülerin (pupil)
- der Stundenplan (timetable), die Pause (break), das Heft (exercise book), das Wörterbuch (dictionary)
- lernen (learn/study), verstehen (understand), erklären (explain), wiederholen (revise/repeat), bestehen (pass an exam)
- Ich habe eine gute Note in Mathe bekommen.`,
  fr: `- die Schule (l'école), der Unterricht (les cours), die Stunde (l'heure de cours), das Fach (la branche)
- die Hausaufgaben (pl., les devoirs), die Prüfung (l'examen), der Test, die Note (la note)
- der Lehrer / die Lehrerin (le/la prof), der Schüler / die Schülerin (l'élève)
- der Stundenplan (l'horaire), die Pause (la récré), das Heft (le cahier), das Wörterbuch (le dictionnaire)
- lernen (apprendre/réviser), verstehen (comprendre), erklären (expliquer), wiederholen (répéter/réviser), bestehen (réussir un examen)
- Ich habe eine gute Note in Mathe bekommen.`,
},
{
  id: "de-vokabeln-meinung", s: "de",
  t: { fr: "Exprimer son opinion (rédaction)", en: "Giving your opinion (essays)" },
  kw: "meinung opinion avis redaction essay aufsatz finde meiner meinung nach dafur dagegen einerseits andererseits argumentieren connecteurs",
  en: `- Ich finde, dass … / Ich glaube, dass … (verb at the end): Ich finde, dass Handys in der Schule nützlich **sind**.
- Meiner Meinung nach **ist** … (verb right after: inversion)
- Ich bin dafür / dagegen. — I'm for / against it.
- Einerseits …, andererseits … — On the one hand…, on the other hand…
- Zum Beispiel … / Außerdem … / Deshalb … / Zum Schluss …`,
  fr: `- Ich finde, dass … / Ich glaube, dass … (verbe à la fin) : Ich finde, dass Handys in der Schule nützlich **sind**.
- Meiner Meinung nach **ist** … (verbe juste après : inversion)
- Ich bin dafür / dagegen. — Je suis pour / contre.
- Einerseits …, andererseits … — D'un côté…, de l'autre…
- Zum Beispiel … / Außerdem … / Deshalb … / Zum Schluss …`,
},
{
  id: "de-vokabeln-alltag", s: "de",
  t: { fr: "Vocabulaire : la vie quotidienne", en: "Vocabulary: everyday life" },
  kw: "vokabeln vocabulary vocabulaire alltag everyday quotidien familie family famille freizeit hobbys essen wohnen",
  en: `- Familie: die Eltern (parents), der Bruder, die Schwester, die Großeltern, der Onkel, die Tante, der Cousin / die Cousine
- Freizeit: Sport treiben, Musik hören, Freunde treffen, ins Kino gehen, Fußball spielen
- Essen: das Frühstück, das Mittagessen, das Abendessen; Ich habe Hunger / Durst.
- Wohnen: die Wohnung (flat), das Haus, das Zimmer, die Küche, das Badezimmer
- Ich wohne in Genf. — Ich bin fünfzehn Jahre alt. — Mein Hobby ist Musik.`,
  fr: `- Familie : die Eltern (les parents), der Bruder, die Schwester, die Großeltern, der Onkel, die Tante, der Cousin / die Cousine
- Freizeit : Sport treiben, Musik hören, Freunde treffen, ins Kino gehen, Fußball spielen
- Essen : das Frühstück, das Mittagessen, das Abendessen ; Ich habe Hunger / Durst.
- Wohnen : die Wohnung (l'appartement), das Haus, das Zimmer, die Küche, das Badezimmer
- Ich wohne in Genf. — Ich bin fünfzehn Jahre alt. — Mein Hobby ist Musik.`,
},
];
