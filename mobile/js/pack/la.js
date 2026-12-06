// Latin (option), bases 11e-M1. Source: programme de latin École Moser / Collège de Genève.
import { mk } from "./k.js";
const c = mk("la");
export const LA = [
c("la-cas", "Latin : les 6 cas et leurs fonctions", "Latin: the 6 cases and their functions",
"latin cas declinaison nominatif vocatif accusatif genitif datif ablatif fonctions cases case functions",
`Le latin indique la **fonction** d'un mot par sa **terminaison** (cas), pas par l'ordre des mots.
| cas | fonction principale | exemple |
|---|---|---|
| **nominatif** | sujet, attribut du sujet | ***Puella** cantat.* |
| **vocatif** | apostrophe (on interpelle) | *Veni, **Marce**!* |
| **accusatif** | COD, direction (+ *in, ad*) | *Video **puellam**.* |
| **génitif** | complément du nom (« de ») | *liber **puellae*** |
| **datif** | COI (« à, pour ») | *Do librum **puellae**.* |
| **ablatif** | compléments circonstanciels (moyen, lieu, temps, manière) | ***gladio** pugnare* (avec l'épée) |
Méthode : repérer d'abord le **verbe**, puis le **sujet au nominatif** qui s'accorde avec lui.`,
`Latin shows a word's **function** through its **ending** (case), not word order.
| case | main function | example |
|---|---|---|
| **nominative** | subject, subject complement | ***Puella** cantat.* |
| **vocative** | addressing someone | *Veni, **Marce**!* |
| **accusative** | direct object, direction (+ *in, ad*) | *Video **puellam**.* |
| **genitive** | possession ("of") | *liber **puellae*** |
| **dative** | indirect object ("to, for") | *Do librum **puellae**.* |
| **ablative** | adverbials (means, place, time, manner) | ***gladio** pugnare* (to fight with a sword) |
Method: find the **verb** first, then the **nominative subject** that agrees with it.`),

c("la-declinaisons-1-2", "1re et 2e déclinaisons (rosa, dominus, templum)", "1st and 2nd declensions (rosa, dominus, templum)",
"premiere deuxieme declinaison rosa rosae dominus domini templum puer ager latin first second declension",
`| cas | 1re : rosa, ae (f.) | 2e : dominus, i (m.) | 2e : templum, i (n.) |
|---|---|---|---|
| N. | ros**a** | domin**us** | templ**um** |
| V. | ros**a** | domin**e** | templ**um** |
| Acc. | ros**am** | domin**um** | templ**um** |
| G. | ros**ae** | domin**i** | templ**i** |
| D. | ros**ae** | domin**o** | templ**o** |
| Abl. | ros**a** | domin**o** | templ**o** |
| N./V. pl. | ros**ae** | domin**i** | templ**a** |
| Acc. pl. | ros**as** | domin**os** | templ**a** |
| G. pl. | ros**arum** | domin**orum** | templ**orum** |
| D./Abl. pl. | ros**is** | domin**is** | templ**is** |
Le dictionnaire donne **nominatif + génitif** (*rosa, ae*) : le génitif indique la déclinaison. Variantes 2e : *puer, pueri* ; *ager, agri*. Règle du **neutre** : N = V = Acc., et pluriel en **-a**.`,
`| case | 1st: rosa, ae (f.) | 2nd: dominus, i (m.) | 2nd: templum, i (n.) |
|---|---|---|---|
| N. | ros**a** | domin**us** | templ**um** |
| V. | ros**a** | domin**e** | templ**um** |
| Acc. | ros**am** | domin**um** | templ**um** |
| G. | ros**ae** | domin**i** | templ**i** |
| D. | ros**ae** | domin**o** | templ**o** |
| Abl. | ros**a** | domin**o** | templ**o** |
| N./V. pl. | ros**ae** | domin**i** | templ**a** |
| Acc. pl. | ros**as** | domin**os** | templ**a** |
| G. pl. | ros**arum** | domin**orum** | templ**orum** |
| D./Abl. pl. | ros**is** | domin**is** | templ**is** |
The dictionary gives **nominative + genitive** (*rosa, ae*): the genitive tells you the declension. 2nd-declension variants: *puer, pueri*; *ager, agri*. **Neuter** rule: N = V = Acc., plural in **-a**.`),

c("la-declinaisons-3-4-5", "3e, 4e et 5e déclinaisons (consul, corpus, manus, res)", "3rd, 4th and 5th declensions (consul, corpus, manus, res)",
"troisieme quatrieme cinquieme declinaison consul consulis corpus corporis manus res rei dies latin third fourth fifth declension",
`| cas | 3e : consul, is (m.) | 3e : corpus, oris (n.) | 4e : manus, us (f.) | 5e : res, rei (f.) |
|---|---|---|---|---|
| N./V. | consul | corpus | man**us** | r**es** |
| Acc. | consul**em** | corpus | man**um** | r**em** |
| G. | consul**is** | corpor**is** | man**us** | r**ei** |
| D. | consul**i** | corpor**i** | man**ui** | r**ei** |
| Abl. | consul**e** | corpor**e** | man**u** | r**e** |
| N./V. pl. | consul**es** | corpor**a** | man**us** | r**es** |
| Acc. pl. | consul**es** | corpor**a** | man**us** | r**es** |
| G. pl. | consul**um** | corpor**um** | man**uum** | r**erum** |
| D./Abl. pl. | consul**ibus** | corpor**ibus** | man**ibus** | r**ebus** |
3e déclinaison : le **radical** se voit au génitif (*rex, reg-is* ; *corpus, corpor-is*). Thèmes en -i : génitif pluriel **-ium** (*civis → civium*). 5e : *dies, diei* (jour).`,
`| case | 3rd: consul, is (m.) | 3rd: corpus, oris (n.) | 4th: manus, us (f.) | 5th: res, rei (f.) |
|---|---|---|---|---|
| N./V. | consul | corpus | man**us** | r**es** |
| Acc. | consul**em** | corpus | man**um** | r**em** |
| G. | consul**is** | corpor**is** | man**us** | r**ei** |
| D. | consul**i** | corpor**i** | man**ui** | r**ei** |
| Abl. | consul**e** | corpor**e** | man**u** | r**e** |
| N./V. pl. | consul**es** | corpor**a** | man**us** | r**es** |
| Acc. pl. | consul**es** | corpor**a** | man**us** | r**es** |
| G. pl. | consul**um** | corpor**um** | man**uum** | r**erum** |
| D./Abl. pl. | consul**ibus** | corpor**ibus** | man**ibus** | r**ebus** |
3rd declension: the **stem** shows in the genitive (*rex, reg-is*; *corpus, corpor-is*). i-stems: genitive plural **-ium** (*civis → civium*). 5th: *dies, diei* (day).`),

c("la-adjectifs", "Les adjectifs latins (bonus, a, um ; fortis, e)", "Latin adjectives (bonus, a, um; fortis, e)",
"adjectifs latins bonus bona bonum fortis forte accord premiere classe deuxieme classe comparatif superlatif latin adjectives",
`L'adjectif s'accorde avec le nom en **genre, nombre et cas** (pas forcément même terminaison !).
- **1re classe** (*bonus, a, um*) : se décline sur *dominus / rosa / templum* : *vir bon**us**, femina bon**a**, templum bon**um***. Aussi *pulcher, pulchra, pulchrum*.
- **2e classe** (3e décl.) : *fortis, forte* (m./f. *fortis*, n. *forte*) ; *ingens, ingentis* ; *acer, acris, acre*. Abl. sg. en **-i**, gén. pl. **-ium**.
- ⚠️ *agricola bon**us*** : *agricola* est 1re décl. mais masculin → adjectif masculin.
- Comparatif *-ior, -ius* (*fortior*), superlatif *-issimus* (*fortissimus*). Irréguliers : *bonus → melior → optimus ; malus → peior → pessimus ; magnus → maior → maximus ; parvus → minor → minimus*.`,
`An adjective agrees with its noun in **gender, number and case** (not necessarily the same ending!).
- **1st class** (*bonus, a, um*): declines like *dominus / rosa / templum*: *vir bon**us**, femina bon**a**, templum bon**um***. Also *pulcher, pulchra, pulchrum*.
- **2nd class** (3rd decl.): *fortis, forte* (m./f. *fortis*, n. *forte*); *ingens, ingentis*; *acer, acris, acre*. Abl. sg. in **-i**, gen. pl. **-ium**.
- ⚠️ *agricola bon**us***: *agricola* is 1st declension but masculine → masculine adjective.
- Comparative *-ior, -ius* (*fortior*), superlative *-issimus* (*fortissimus*). Irregular: *bonus → melior → optimus; malus → peior → pessimus; magnus → maior → maximus; parvus → minor → minimus*.`),

c("la-conjugaisons-present", "Les 4 conjugaisons latines au présent", "The 4 Latin conjugations in the present",
"conjugaison latine present indicatif amo moneo lego capio audio amare monere legere audire o s t mus tis nt latin conjugation present tense",
`Désinences personnelles actives : **-o/-m, -s, -t, -mus, -tis, -nt**.
| | 1re amare | 2e monere | 3e legere | 3e mixte capere | 4e audire |
|---|---|---|---|---|---|
| 1 sg | am**o** | mone**o** | leg**o** | capi**o** | audi**o** |
| 2 sg | ama**s** | mone**s** | leg**is** | cap**is** | audi**s** |
| 3 sg | ama**t** | mone**t** | leg**it** | cap**it** | audi**t** |
| 1 pl | ama**mus** | mone**mus** | leg**imus** | cap**imus** | audi**mus** |
| 2 pl | ama**tis** | mone**tis** | leg**itis** | cap**itis** | audi**tis** |
| 3 pl | ama**nt** | mone**nt** | leg**unt** | capi**unt** | audi**unt** |
Les **temps primitifs** du dictionnaire : *amo, as, are, avi, atum* → présent, infinitif, parfait, supin. L'infinitif (*-are, -ēre, -ĕre, -ire*) donne la conjugaison. Impératif : *ama! amate!* ; *lege! legite!*`,
`Active personal endings: **-o/-m, -s, -t, -mus, -tis, -nt**.
| | 1st amare | 2nd monere | 3rd legere | 3rd mixed capere | 4th audire |
|---|---|---|---|---|---|
| 1 sg | am**o** | mone**o** | leg**o** | capi**o** | audi**o** |
| 2 sg | ama**s** | mone**s** | leg**is** | cap**is** | audi**s** |
| 3 sg | ama**t** | mone**t** | leg**it** | cap**it** | audi**t** |
| 1 pl | ama**mus** | mone**mus** | leg**imus** | cap**imus** | audi**mus** |
| 2 pl | ama**tis** | mone**tis** | leg**itis** | cap**itis** | audi**tis** |
| 3 pl | ama**nt** | mone**nt** | leg**unt** | capi**unt** | audi**unt** |
Dictionary **principal parts**: *amo, as, are, avi, atum* → present, infinitive, perfect, supine. The infinitive (*-are, -ēre, -ĕre, -ire*) shows the conjugation. Imperative: *ama! amate!*; *lege! legite!*`),

c("la-sum-possum", "Le verbe esse (sum) et possum", "The verb esse (sum) and possum",
"sum es est sumus estis sunt esse eram ero fui possum potes potest posse latin to be verb etre",
`| | présent | imparfait | futur | parfait |
|---|---|---|---|---|
| 1 sg | **sum** | eram | ero | fui |
| 2 sg | **es** | eras | eris | fuisti |
| 3 sg | **est** | erat | erit | fuit |
| 1 pl | **sumus** | eramus | erimus | fuimus |
| 2 pl | **estis** | eratis | eritis | fuistis |
| 3 pl | **sunt** | erant | erunt | fuerunt |
**possum** (pouvoir) = *pot-* + *sum* : *possum, potes, potest, possumus, potestis, possunt* ; infinitif **posse** ; parfait *potui*.
*esse* + datif = « avoir » : ***Mihi est** liber.* = J'ai un livre.
Composés : *abesse* (être absent), *adesse* (être présent), *prodesse* (être utile).`,
`| | present | imperfect | future | perfect |
|---|---|---|---|---|
| 1 sg | **sum** | eram | ero | fui |
| 2 sg | **es** | eras | eris | fuisti |
| 3 sg | **est** | erat | erit | fuit |
| 1 pl | **sumus** | eramus | erimus | fuimus |
| 2 pl | **estis** | eratis | eritis | fuistis |
| 3 pl | **sunt** | erant | erunt | fuerunt |
**possum** (to be able) = *pot-* + *sum*: *possum, potes, potest, possumus, potestis, possunt*; infinitive **posse**; perfect *potui*.
*esse* + dative = "to have": ***Mihi est** liber.* = I have a book.
Compounds: *abesse* (be absent), *adesse* (be present), *prodesse* (be useful).`),

c("la-imparfait-futur", "Latin : imparfait et futur", "Latin: imperfect and future",
"imparfait futur latin bam bas bat bo bis bit am es et amabam amabo legam leges audiam latin imperfect future tense",
`**Imparfait** : radical du présent + **-ba-** + désinences (*-m, -s, -t, -mus, -tis, -nt*) :
*ama**bam**, ama**bas**, ama**bat**…* ; *mone**bam*** ; *leg**ebam*** ; *audi**ebam***.
**Futur** — deux types :
- 1re et 2e conj. : **-bo, -bis, -bit, -bimus, -bitis, -bunt** : *ama**bo**, mone**bis***.
- 3e et 4e conj. : **-am, -es, -et, -emus, -etis, -ent** : *leg**am**, leg**es**, leg**et*** ; *audi**am**, audi**es***.
⚠️ *leget* (il lira, futur) ≠ *legit* (il lit, présent) ; *monet* (il avertit, présent, 2e conj.) ≠ futur *monebit*.`,
`**Imperfect**: present stem + **-ba-** + endings (*-m, -s, -t, -mus, -tis, -nt*):
*ama**bam**, ama**bas**, ama**bat**…*; *mone**bam***; *leg**ebam***; *audi**ebam***.
**Future** — two types:
- 1st and 2nd conj.: **-bo, -bis, -bit, -bimus, -bitis, -bunt**: *ama**bo**, mone**bis***.
- 3rd and 4th conj.: **-am, -es, -et, -emus, -etis, -ent**: *leg**am**, leg**es**, leg**et***; *audi**am**, audi**es***.
⚠️ *leget* (he will read, future) ≠ *legit* (he reads, present); *monet* (he warns, present, 2nd conj.) ≠ future *monebit*.`),

c("la-parfait", "Le parfait latin (perfectum) et le plus-que-parfait", "The Latin perfect (perfectum) and pluperfect",
"parfait perfectum latin avi isti it imus istis erunt amavi plus que parfait eram futur anterieur latin perfect tense pluperfect",
`Le **parfait** (= passé composé / passé simple) se forme sur le **radical du parfait** (3e temps primitif : *amo, are, **amavi***) :
**-i, -isti, -it, -imus, -istis, -erunt** : *amav**i**, amav**isti**, amav**it**, amav**imus**, amav**istis**, amav**erunt***.
Types de radicaux : *-v-* (*amavi*), *-u-* (*monui*), *-s-* (*scripsi*), redoublement (*dedi, cucurri*), allongement (*legi, veni*).
**Plus-que-parfait** : radical du parfait + *eram, eras…* : *amaveram* (j'avais aimé).
**Futur antérieur** : radical du parfait + *ero, eris… erint* : *amavero* (j'aurai aimé).
Ex. *Caesar Galliam **vicit**.* = César **vainquit** / a vaincu la Gaule. *Veni, vidi, vici.*`,
`The **perfect** (= English simple past / present perfect) uses the **perfect stem** (3rd principal part: *amo, are, **amavi***):
**-i, -isti, -it, -imus, -istis, -erunt**: *amav**i**, amav**isti**, amav**it**, amav**imus**, amav**istis**, amav**erunt***.
Stem types: *-v-* (*amavi*), *-u-* (*monui*), *-s-* (*scripsi*), reduplication (*dedi, cucurri*), lengthening (*legi, veni*).
**Pluperfect**: perfect stem + *eram, eras…*: *amaveram* (I had loved).
**Future perfect**: perfect stem + *ero, eris… erint*: *amavero* (I will have loved).
E.g. *Caesar Galliam **vicit**.* = Caesar conquered Gaul. *Veni, vidi, vici.*`),

c("la-passif", "Le passif latin", "The Latin passive",
"passif latin passive amor amaris amatur amamur amamini amantur amatus est complement agent ab ablatif latin passive voice",
`**Infectum passif** (présent, imparfait, futur) : désinences **-r, -ris, -tur, -mur, -mini, -ntur** :
*amo**r**, ama**ris**, ama**tur**, ama**mur**, ama**mini**, ama**ntur*** (je suis aimé…) ; imparfait *amaba**r*** ; futur *amabo**r*** ; infinitif *amari*, *legi* (3e).
**Perfectum passif** : **participe parfait passif + sum** : *amatus, a, um **est*** (il a été aimé), *amati sunt* ; plus-que-parfait *amatus erat*.
**Complément d'agent** : personne → ***a/ab* + ablatif** ; chose → **ablatif seul** :
*Puer **a matre** amatur.* (L'enfant est aimé par sa mère.) — *Urbs **igni** deleta est.* (La ville a été détruite par le feu.)
Verbes **déponents** : forme passive, sens actif : *hortor* (j'exhorte), *sequor* (je suis), *loquor* (je parle).`,
`**Present-system passive** (present, imperfect, future): endings **-r, -ris, -tur, -mur, -mini, -ntur**:
*amo**r**, ama**ris**, ama**tur**, ama**mur**, ama**mini**, ama**ntur*** (I am loved…); imperfect *amaba**r***; future *amabo**r***; infinitive *amari*, *legi* (3rd).
**Perfect passive**: **perfect passive participle + sum**: *amatus, a, um **est*** (he was loved), *amati sunt*; pluperfect *amatus erat*.
**Agent**: a person → ***a/ab* + ablative**; a thing → **plain ablative**:
*Puer **a matre** amatur.* (The child is loved by his mother.) — *Urbs **igni** deleta est.* (The city was destroyed by fire.)
**Deponent** verbs: passive form, active meaning: *hortor* (I urge), *sequor* (I follow), *loquor* (I speak).`),

c("la-pronoms", "Pronoms latins (ego, is, hic, ille, qui)", "Latin pronouns (ego, is, hic, ille, qui)",
"pronoms latins ego tu nos vos se is ea id hic haec hoc ille illa illud qui quae quod relatif demonstratif latin pronouns",
`- **Personnels** : *ego, mei, mihi, me, me* ; *tu, tui, tibi, te, te* ; *nos* ; *vos*. Réfléchi : *sui, sibi, se* (renvoie au sujet). Le sujet est en général **omis** (*amo* = j'aime).
- ***is, ea, id*** (il, elle ; ce) : *is, eius, ei, eum, eo* / *ea, eius, ei, eam, ea* / *id, eius, ei, id, eo* ; pl. *ei/ii, eorum, eis, eos, eis*. ***eius*** = son, sa (de lui/d'elle, non réfléchi) ≠ *suus* (son propre).
- ***hic, haec, hoc*** = celui-ci (proche) ; ***ille, illa, illud*** = celui-là (éloigné, célèbre).
- **Relatif** ***qui, quae, quod*** : genre et nombre de l'**antécédent**, cas selon sa **fonction dans la relative** : *Puella **quam** video…* (que je vois : acc.).
- **Interrogatif** : *quis? quid?* (qui ? quoi ?).`,
`- **Personal**: *ego, mei, mihi, me, me*; *tu, tui, tibi, te, te*; *nos*; *vos*. Reflexive: *sui, sibi, se* (refers to the subject). The subject pronoun is usually **left out** (*amo* = I love).
- ***is, ea, id*** (he, she, it; this/that): *is, eius, ei, eum, eo* / *ea, eius, ei, eam, ea* / *id, eius, ei, id, eo*; pl. *ei/ii, eorum, eis, eos, eis*. ***eius*** = his/her (someone else's) ≠ *suus* (his own).
- ***hic, haec, hoc*** = this (near); ***ille, illa, illud*** = that (far, famous).
- **Relative** ***qui, quae, quod***: gender and number from the **antecedent**, case from its **job inside the relative clause**: *Puella **quam** video…* (the girl whom I see: acc.).
- **Interrogative**: *quis? quid?* (who? what?).`),

c("la-prepositions", "Prépositions latines (+ accusatif, + ablatif)", "Latin prepositions (+ accusative, + ablative)",
"prepositions latines accusatif ablatif ad in cum ex ab de sine per post ante propter sub latin prepositions",
`- **+ accusatif** : *ad* (vers), *ante* (devant, avant), *post* (derrière, après), *per* (à travers), *propter* (à cause de), *trans* (au-delà de), *inter* (entre), *apud* (chez), *contra* (contre), *circum* (autour de).
- **+ ablatif** : *a/ab* (de, par [agent]), *e/ex* (hors de), *de* (du haut de ; au sujet de), *cum* (avec), *sine* (sans), *pro* (devant, pour), *prae* (devant).
- **+ acc. ou abl.** : *in* et *sub* : **accusatif = mouvement** (*in urbem* = vers/dans la ville), **ablatif = position** (*in urbe* = dans la ville).
Lieu : *Romam* (vers Rome, acc. sans préposition pour les villes), *Romae* (à Rome, locatif), *Roma* (de Rome).
Moyen-mnémo : **abl.** = « *A, AB, CUM, DE, E, EX, PRO, PRAE, SINE* ».`,
`- **+ accusative**: *ad* (to), *ante* (before), *post* (behind, after), *per* (through), *propter* (because of), *trans* (across), *inter* (between), *apud* (at someone's place), *contra* (against), *circum* (around).
- **+ ablative**: *a/ab* (from, by [agent]), *e/ex* (out of), *de* (down from; about), *cum* (with), *sine* (without), *pro* (in front of, for), *prae* (before).
- **+ acc. or abl.**: *in* and *sub*: **accusative = motion** (*in urbem* = into the city), **ablative = position** (*in urbe* = in the city).
Places: *Romam* (to Rome, accusative without preposition for towns), *Romae* (in Rome, locative), *Roma* (from Rome).
Memory aid: **abl.** = "*A, AB, CUM, DE, E, EX, PRO, PRAE, SINE*".`),

c("la-participes-ablatif-absolu", "Participes latins et ablatif absolu", "Latin participles and the ablative absolute",
"participe present parfait passif futur latin ablatif absolu amans amatus amaturus urbe capta caesare duce latin participles ablative absolute",
`**Participes** (adjectifs verbaux) :
- présent actif *amans, amantis* (aimant) — simultané ;
- parfait passif *amatus, a, um* (ayant été aimé) — antérieur ;
- futur actif *amaturus, a, um* (devant aimer) — postérieur.
**Ablatif absolu** : nom + participe **à l'ablatif**, détaché de la phrase (son sujet n'est ni sujet ni complément du verbe principal). Traduire par une subordonnée (quand, après que, parce que, bien que) :
***Urbe capta**, Romani discesserunt.* = **La ville ayant été prise** / Après la prise de la ville, les Romains partirent.
***Caesare duce*** (sans participe, *esse* n'en a pas) = sous le commandement de César.`,
`**Participles** (verbal adjectives):
- present active *amans, amantis* (loving) — same time;
- perfect passive *amatus, a, um* (having been loved) — earlier;
- future active *amaturus, a, um* (about to love) — later.
**Ablative absolute**: noun + participle **in the ablative**, standing apart from the sentence (its noun is neither subject nor object of the main verb). Translate with a clause (when, after, because, although):
***Urbe capta**, Romani discesserunt.* = **The city having been taken** / After the city was taken, the Romans left.
***Caesare duce*** (no participle: *esse* has none) = under Caesar's command.`),

c("la-proposition-infinitive", "La proposition infinitive (AcI)", "The infinitive clause (accusative + infinitive)",
"proposition infinitive latin accusatif infinitif aci dico te venire scio verbes declaratifs sentiment latin accusative infinitive indirect statement",
`Après les verbes **déclaratifs, d'opinion, de perception** (*dico, puto, scio, video, audio, credo, nuntio*) le latin utilise : **sujet à l'accusatif + verbe à l'infinitif** (pas de « que »).
*Dico **te venire**.* = Je dis **que tu viens**.
*Scio **Caesarem Galliam vicisse**.* = Je sais que César a vaincu la Gaule.
**Temps de l'infinitif** = rapport au verbe principal :
- présent (*amare*) → simultanéité ;
- parfait (*amavisse*, passif *amatum esse*) → antériorité ;
- futur (*amaturum esse*) → postériorité.
Pronom **se** = renvoie au sujet du verbe principal : *Dicit **se** venire.* = Il dit qu'il (lui-même) vient.`,
`After verbs of **saying, thinking, perceiving** (*dico, puto, scio, video, audio, credo, nuntio*) Latin uses: **subject in the accusative + infinitive verb** (no "that").
*Dico **te venire**.* = I say **that you are coming**.
*Scio **Caesarem Galliam vicisse**.* = I know that Caesar conquered Gaul.
**Infinitive tense** = time relative to the main verb:
- present (*amare*) → same time;
- perfect (*amavisse*, passive *amatum esse*) → earlier;
- future (*amaturum esse*) → later.
Pronoun **se** refers back to the main subject: *Dicit **se** venire.* = He says that he (himself) is coming.`),

c("la-methode-traduction", "Méthode pour traduire une phrase latine", "Method for translating a Latin sentence",
"methode traduction version latine traduire phrase latin verbe sujet analyse dictionnaire how to translate latin",
`1. **Lire** toute la phrase, repérer la ponctuation et les **mots-outils** (*et, sed, cum, ut, quod, qui, si*) → délimiter propositions principale et subordonnées.
2. Trouver le(s) **verbe(s) conjugué(s)** (personne, temps, voix).
3. Chercher le **sujet au nominatif** qui s'accorde (sinon il est dans la désinence : *-mus* = nous).
4. Identifier les **compléments** par leur cas : accusatif (COD), datif (COI), génitif (compl. du nom), ablatif (circonstances). Regrouper adjectifs + noms accordés.
5. Dictionnaire : chercher la **forme de base** (nominatif / 1re pers. présent), vérifier le sens selon le contexte.
6. Traduire **littéralement**, puis reformuler en **bon français**.
Ex. *Magistri discipulis libros dant.* → verbe *dant* (ils donnent) ; sujet *magistri* ; COD *libros* ; COI *discipulis* → « Les maîtres donnent des livres aux élèves. »`,
`1. **Read** the whole sentence, note punctuation and **connectors** (*et, sed, cum, ut, quod, qui, si*) → mark main and subordinate clauses.
2. Find the **finite verb(s)** (person, tense, voice).
3. Find the **nominative subject** that agrees (otherwise it's in the ending: *-mus* = we).
4. Identify **complements** by case: accusative (object), dative (indirect object), genitive ("of"), ablative (circumstances). Group agreeing adjectives + nouns.
5. Dictionary: look up the **base form** (nominative / 1st person present), choose the meaning that fits.
6. Translate **literally**, then rewrite in **good English/French**.
E.g. *Magistri discipulis libros dant.* → verb *dant* (they give); subject *magistri*; object *libros*; indirect object *discipulis* → "The teachers give books to the pupils."`),
];
