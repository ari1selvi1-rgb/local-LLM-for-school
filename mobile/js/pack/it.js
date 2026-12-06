// Italien (option / 3e langue), bases A2-B1. Source: programme d'italien École Moser (11e-M1) / Collège de Genève.
import { mk } from "./k.js";
const c = mk("it");
export const IT = [
c("it-articoli", "Les articles en italien (il, lo, la, un, uno…)", "Italian articles (il, lo, la, un, uno…)",
"articoli articolo determinativo indeterminativo il lo la l i gli le un uno una italian articles italien article",
`| | défini sing. | défini plur. | indéfini |
|---|---|---|---|
| masc. (cas normal) | **il** libro | **i** libri | **un** libro |
| masc. devant **s + consonne, z, gn, ps, y** | **lo** studente, lo zaino | **gli** studenti | **uno** studente |
| masc. devant **voyelle** | **l'**amico | **gli** amici | **un** amico |
| fém. | **la** casa | **le** case | **una** casa |
| fém. devant voyelle | **l'**amica | **le** amiche | **un'**amica |
⚠️ *un amico* (masc., sans apostrophe) mais *un'amica* (fém., avec apostrophe).`,
`| | definite sing. | definite plur. | indefinite |
|---|---|---|---|
| masc. (normal) | **il** libro | **i** libri | **un** libro |
| masc. before **s + consonant, z, gn, ps, y** | **lo** studente, lo zaino | **gli** studenti | **uno** studente |
| masc. before a **vowel** | **l'**amico | **gli** amici | **un** amico |
| fem. | **la** casa | **le** case | **una** casa |
| fem. before a vowel | **l'**amica | **le** amiche | **un'**amica |
⚠️ *un amico* (masc., no apostrophe) but *un'amica* (fem., with apostrophe).`),

c("it-plurale", "Le pluriel des noms et adjectifs italiens", "Plural of Italian nouns and adjectives",
"plurale plurale dei nomi italiano o i a e e i maschile femminile italian plural nouns italien pluriel",
`- **-o → -i** : *il ragazz**o** → i ragazz**i*** (masc.)
- **-a → -e** : *la ragazz**a** → le ragazz**e*** (fém.)
- **-e → -i** : *il padr**e** → i padr**i*** ; *la chiav**e** → le chiav**i*** (masc. ou fém.)
- Invariables : mots accentués (*la città → le città*), étrangers (*il film → i film*), monosyllabes (*il re → i re*).
- *-co / -go* : souvent *-chi / -ghi* (*il gioco → i giochi*), mais *amico → amici*.
- Irréguliers : *l'uomo → gli uomini*, *la mano → le mani*, *l'uovo → le uova*.
L'**adjectif** s'accorde : *un ragazzo alto → due ragazzi alti* ; *una ragazza alta → due ragazze alte* ; *grande → grandi*.`,
`- **-o → -i**: *il ragazz**o** → i ragazz**i*** (masc.)
- **-a → -e**: *la ragazz**a** → le ragazz**e*** (fem.)
- **-e → -i**: *il padr**e** → i padr**i***; *la chiav**e** → le chiav**i*** (masc. or fem.)
- Invariable: stressed final vowel (*la città → le città*), foreign words (*il film → i film*), one-syllable words (*il re → i re*).
- *-co / -go*: often *-chi / -ghi* (*il gioco → i giochi*), but *amico → amici*.
- Irregular: *l'uomo → gli uomini*, *la mano → le mani*, *l'uovo → le uova*.
**Adjectives** agree: *un ragazzo alto → due ragazzi alti*; *una ragazza alta → due ragazze alte*; *grande → grandi*.`),

c("it-presente", "Le présent des verbes réguliers (-are, -ere, -ire)", "Present tense of regular verbs (-are, -ere, -ire)",
"presente indicativo verbi regolari are ere ire isc parlare prendere dormire finire coniugazione italian present tense italien present",
`| | parl**are** | prend**ere** | dorm**ire** | fin**ire** (-isc-) |
|---|---|---|---|---|
| io | parl**o** | prend**o** | dorm**o** | fin**isco** |
| tu | parl**i** | prend**i** | dorm**i** | fin**isci** |
| lui/lei | parl**a** | prend**e** | dorm**e** | fin**isce** |
| noi | parl**iamo** | prend**iamo** | dorm**iamo** | fin**iamo** |
| voi | parl**ate** | prend**ete** | dorm**ite** | fin**ite** |
| loro | parl**ano** | prend**ono** | dorm**ono** | fin**iscono** |
Le pronom sujet est souvent **omis** : *Parlo italiano.* = Je parle italien.
**Lei** (majuscule) = vouvoiement, avec la 3e personne : *Come sta, signora?*
Comme *finire* : *capire, preferire, pulire, spedire*.`,
`| | parl**are** | prend**ere** | dorm**ire** | fin**ire** (-isc-) |
|---|---|---|---|---|
| io | parl**o** | prend**o** | dorm**o** | fin**isco** |
| tu | parl**i** | prend**i** | dorm**i** | fin**isci** |
| lui/lei | parl**a** | prend**e** | dorm**e** | fin**isce** |
| noi | parl**iamo** | prend**iamo** | dorm**iamo** | fin**iamo** |
| voi | parl**ate** | prend**ete** | dorm**ite** | fin**ite** |
| loro | parl**ano** | prend**ono** | dorm**ono** | fin**iscono** |
The subject pronoun is usually **left out**: *Parlo italiano.* = I speak Italian.
**Lei** (capital L) = polite "you", with the 3rd person: *Come sta, signora?*
Like *finire*: *capire, preferire, pulire, spedire*.`),

c("it-essere-avere-irregolari", "Essere, avere et verbes irréguliers fréquents", "Essere, avere and common irregular verbs",
"essere avere andare fare venire volere potere dovere sapere dire uscire stare verbi irregolari italian irregular verbs italien etre avoir",
`| | essere | avere | andare | fare | venire |
|---|---|---|---|---|---|
| io | sono | ho | vado | faccio | vengo |
| tu | sei | hai | vai | fai | vieni |
| lui/lei | è | ha | va | fa | viene |
| noi | siamo | abbiamo | andiamo | facciamo | veniamo |
| voi | siete | avete | andate | fate | venite |
| loro | sono | hanno | vanno | fanno | vengono |
Modaux : *volere* (voglio, vuoi, vuole, vogliamo, volete, vogliono), *potere* (posso, puoi, può, possiamo, potete, possono), *dovere* (devo, devi, deve, dobbiamo, dovete, devono) + infinitif : *Devo studiare.*
⚠️ *ho* (j'ai) s'écrit avec **h** ; *è* (est) avec accent, *e* (et) sans.
Âge avec *avere* : ***Ho** quindici anni.*`,
`| | essere | avere | andare | fare | venire |
|---|---|---|---|---|---|
| io | sono | ho | vado | faccio | vengo |
| tu | sei | hai | vai | fai | vieni |
| lui/lei | è | ha | va | fa | viene |
| noi | siamo | abbiamo | andiamo | facciamo | veniamo |
| voi | siete | avete | andate | fate | venite |
| loro | sono | hanno | vanno | fanno | vengono |
Modals: *volere* (voglio, vuoi, vuole, vogliamo, volete, vogliono), *potere* (posso, puoi, può, possiamo, potete, possono), *dovere* (devo, devi, deve, dobbiamo, dovete, devono) + infinitive: *Devo studiare.*
⚠️ *ho* (I have) is written with **h**; *è* (is) has an accent, *e* (and) doesn't.
Age uses *avere*: ***Ho** quindici anni.* (I'm fifteen.)`),

c("it-passato-prossimo", "Le passato prossimo (avere / essere + participe)", "The passato prossimo (avere / essere + participle)",
"passato prossimo participio passato avere essere ato uto ito accordo ho mangiato sono andato italian perfect tense italien passe compose",
`**Forme** : *avere* ou *essere* (au présent) + **participe passé** (*-are → -ato*, *-ere → -uto*, *-ire → -ito*).
- avec *avere* (la plupart) : *Ho **mangiato** una pizza.* — *Abbiamo **finito**.*
- avec ***essere*** : verbes de mouvement / changement d'état (*andare, venire, partire, arrivare, uscire, nascere, morire, diventare*), *essere, stare, piacere*, et **tous les réfléchis**. Le participe **s'accorde** avec le sujet : *Maria è **andata** a Roma.* — *Siamo **partiti**.* — *Mi sono **alzata** presto.*
Participes irréguliers : *fare → fatto, dire → detto, vedere → visto, prendere → preso, scrivere → scritto, leggere → letto, aprire → aperto, venire → venuto, essere → stato*.`,
`**Form**: *avere* or *essere* (present) + **past participle** (*-are → -ato*, *-ere → -uto*, *-ire → -ito*).
- with *avere* (most verbs): *Ho **mangiato** una pizza.* — *Abbiamo **finito**.*
- with ***essere***: verbs of movement / change of state (*andare, venire, partire, arrivare, uscire, nascere, morire, diventare*), *essere, stare, piacere*, and **all reflexive verbs**. The participle **agrees** with the subject: *Maria è **andata** a Roma.* — *Siamo **partiti**.* — *Mi sono **alzata** presto.*
Irregular participles: *fare → fatto, dire → detto, vedere → visto, prendere → preso, scrivere → scritto, leggere → letto, aprire → aperto, venire → venuto, essere → stato*.`),

c("it-imperfetto", "L'imperfetto (imparfait italien)", "The imperfetto (Italian imperfect)",
"imperfetto imperfetto indicativo avo evo ivo ero descrizione abitudine passato italian imperfect italien imparfait",
`**Forme** : radical + *-avo, -avi, -ava, -avamo, -avate, -avano* (*parlare*) ; *-evo…* (*prendere*) ; *-ivo…* (*dormire*).
*essere* : **ero, eri, era, eravamo, eravate, erano** ; *fare* : *facevo* ; *dire* : *dicevo* ; *bere* : *bevevo*.
**Emplois** (comme en français) : description, habitude, action en cours dans le passé.
*Da bambino **giocavo** sempre a calcio.* — ***Era** una bella giornata.*
Avec le passato prossimo : *Mentre **leggevo**, **è arrivato** Marco.* (action en cours + action ponctuelle).`,
`**Form**: stem + *-avo, -avi, -ava, -avamo, -avate, -avano* (*parlare*); *-evo…* (*prendere*); *-ivo…* (*dormire*).
*essere*: **ero, eri, era, eravamo, eravate, erano**; *fare*: *facevo*; *dire*: *dicevo*; *bere*: *bevevo*.
**Uses** (like the French imparfait): description, habits, an action in progress in the past.
*Da bambino **giocavo** sempre a calcio.* (As a child I always played football.) — ***Era** una bella giornata.*
With the passato prossimo: *Mentre **leggevo**, **è arrivato** Marco.* (ongoing action + one-off event).`),

c("it-futuro-condizionale", "Futur et conditionnel italiens", "Italian future and conditional",
"futuro semplice condizionale presente ero erai era emo ete anno erei vorrei potrei sarò italian future conditional italien futur conditionnel",
`**Futuro** : infinitif sans le *-e* final (*-are → -er-*) + *-ò, -ai, -à, -emo, -ete, -anno* : *parlerò, prenderai, dormirà*.
**Condizionale** : même radical + *-ei, -esti, -ebbe, -emmo, -este, -ebbero* : *parlerei, prenderesti, dormirebbe*.
Radicaux irréguliers : *essere → sar-* (sarò / sarei), *avere → avr-*, *andare → andr-*, *fare → far-*, *potere → potr-*, *dovere → dovr-*, *volere → vorr-*, *venire → verr-*.
- Futur : *Domani **andrò** al mare.* ; supposition : *Che ore sono? — **Saranno** le tre.*
- Conditionnel : politesse *Vorrei un caffè, per favore.* ; conseil *Dovresti studiare.*`,
`**Future**: infinitive without final *-e* (*-are → -er-*) + *-ò, -ai, -à, -emo, -ete, -anno*: *parlerò, prenderai, dormirà*.
**Conditional**: same stem + *-ei, -esti, -ebbe, -emmo, -este, -ebbero*: *parlerei, prenderesti, dormirebbe*.
Irregular stems: *essere → sar-* (sarò / sarei), *avere → avr-*, *andare → andr-*, *fare → far-*, *potere → potr-*, *dovere → dovr-*, *volere → vorr-*, *venire → verr-*.
- Future: *Domani **andrò** al mare.*; guessing: *Che ore sono? — **Saranno** le tre.* (It's probably three.)
- Conditional: polite *Vorrei un caffè, per favore.*; advice *Dovresti studiare.*`),

c("it-preposizioni", "Prépositions et prépositions articulées (del, nella…)", "Prepositions and articulated prepositions (del, nella…)",
"preposizioni articolate di a da in su con per tra fra del della nel nella al allo sul italian prepositions italien prepositions",
`Prépositions : *di* (de), *a* (à), *da* (de/chez/depuis), *in* (dans/en), *con* (avec), *su* (sur), *per* (pour), *tra/fra* (entre, dans [temps]).
*di, a, da, in, su* **fusionnent** avec l'article :
| | il | lo | l' | la | i | gli | le |
|---|---|---|---|---|---|---|---|
| di | del | dello | dell' | della | dei | degli | delle |
| a | al | allo | all' | alla | ai | agli | alle |
| da | dal | dallo | dall' | dalla | dai | dagli | dalle |
| in | nel | nello | nell' | nella | nei | negli | nelle |
| su | sul | sullo | sull' | sulla | sui | sugli | sulle |
*Vado **a** Roma, **in** Italia, **dal** medico.* — *Il libro è **sul** tavolo.* — *Abito qui **da** due anni* (depuis).`,
`Prepositions: *di* (of), *a* (to/at), *da* (from/at someone's place/since), *in* (in), *con* (with), *su* (on), *per* (for), *tra/fra* (between, in [time]).
*di, a, da, in, su* **merge** with the article:
| | il | lo | l' | la | i | gli | le |
|---|---|---|---|---|---|---|---|
| di | del | dello | dell' | della | dei | degli | delle |
| a | al | allo | all' | alla | ai | agli | alle |
| da | dal | dallo | dall' | dalla | dai | dagli | dalle |
| in | nel | nello | nell' | nella | nei | negli | nelle |
| su | sul | sullo | sull' | sulla | sui | sugli | sulle |
*Vado **a** Roma, **in** Italia, **dal** medico.* — *Il libro è **sul** tavolo.* — *Abito qui **da** due anni* (for two years).`),

c("it-pronomi", "Pronoms compléments (lo, la, gli, le, ne, ci)", "Object pronouns (lo, la, gli, le, ne, ci)",
"pronomi diretti indiretti lo la li le gli ne ci mi ti ci vi object pronouns italian italien pronoms complements",
`| | direct (COD) | indirect (COI) |
|---|---|---|
| me | mi | mi |
| te | ti | ti |
| lui | **lo** | **gli** |
| lei | **la** | **le** |
| nous | ci | ci |
| vous | vi | vi |
| eux/elles | **li / le** | **gli** |
Place : **avant** le verbe conjugué : *Lo conosco.* ; *Gli scrivo una lettera.* ; collés à l'infinitif et à l'impératif : *Voglio vederla.* / *Chiamami!*
- ***ne*** = « en » : *Quanti fratelli hai? — **Ne** ho due.*
- ***ci*** = « y » : *Vai a Roma? — Sì, **ci** vado.*
Au passato prossimo, le participe s'accorde avec *lo/la/li/le* : *La pizza? **L'**ho mangiat**a**.*`,
`| | direct | indirect |
|---|---|---|
| me | mi | mi |
| you | ti | ti |
| him/it | **lo** | **gli** |
| her/it | **la** | **le** |
| us | ci | ci |
| you (pl.) | vi | vi |
| them | **li / le** | **gli** |
Position: **before** the conjugated verb: *Lo conosco.*; *Gli scrivo una lettera.*; attached to infinitives and imperatives: *Voglio vederla.* / *Chiamami!*
- ***ne*** = "of it / of them": *Quanti fratelli hai? — **Ne** ho due.*
- ***ci*** = "there": *Vai a Roma? — Sì, **ci** vado.*
In the passato prossimo the participle agrees with *lo/la/li/le*: *La pizza? **L'**ho mangiat**a**.*`),

c("it-riflessivi-piacere", "Verbes réfléchis et le verbe piacere", "Reflexive verbs and the verb piacere",
"verbi riflessivi chiamarsi alzarsi mi chiamo piacere mi piace mi piacciono reflexive verbs italian italien pronominaux aimer",
`**Réfléchis** : *mi, ti, si, ci, vi, si* + verbe : *chiamar**si*** → ***mi** chiamo, **ti** chiami, **si** chiama, **ci** chiamiamo, **vi** chiamate, **si** chiamano*. Autres : *alzarsi, lavarsi, divertirsi, svegliarsi*. Passé avec *essere* : *Mi sono svegliato alle sette.*
**piacere** (« plaire ») : ce qu'on aime est le **sujet** :
- singulier / infinitif → ***piace*** : *Mi **piace** la musica.* — *Ti **piace** ballare?*
- pluriel → ***piacciono*** : *Mi **piacciono** i gatti.*
- *A Marco piace…* = *Gli piace…* ; *A Sara piace…* = *Le piace…*
- négation : *Non mi piace.* ; passé : *Mi **è piaciuto** il film.* / *Mi **sono piaciute** le canzoni.*`,
`**Reflexive verbs**: *mi, ti, si, ci, vi, si* + verb: *chiamar**si*** → ***mi** chiamo, **ti** chiami, **si** chiama, **ci** chiamiamo, **vi** chiamate, **si** chiamano*. Others: *alzarsi, lavarsi, divertirsi, svegliarsi*. Past with *essere*: *Mi sono svegliato alle sette.*
**piacere** ("to be pleasing"): the thing you like is the **subject**:
- singular / infinitive → ***piace***: *Mi **piace** la musica.* (I like music.) — *Ti **piace** ballare?*
- plural → ***piacciono***: *Mi **piacciono** i gatti.*
- *A Marco piace…* = *Gli piace…*; *A Sara piace…* = *Le piace…*
- negative: *Non mi piace.*; past: *Mi **è piaciuto** il film.* / *Mi **sono piaciute** le canzoni.*`),

c("it-possessivi", "Les possessifs italiens", "Italian possessives",
"possessivi aggettivi possessivi il mio la mia i miei le mie tuo suo nostro vostro loro famiglia possessives italian italien",
`Le possessif est en général **précédé de l'article** : ***il mio** libro, **la mia** casa, **i miei** amici, **le mie** amiche*.
| | m. sg. | f. sg. | m. pl. | f. pl. |
|---|---|---|---|---|
| mon | mio | mia | miei | mie |
| ton | tuo | tua | tuoi | tue |
| son/votre (Lei) | suo | sua | suoi | sue |
| notre | nostro | nostra | nostri | nostre |
| votre | vostro | vostra | vostri | vostre |
| leur | loro | loro | loro | loro |
**Pas d'article** devant un membre de la famille **au singulier** sans adjectif : *mia madre, tuo fratello* — mais *i miei fratelli*, *la mia sorellina*, et toujours ***il loro** padre*.`,
`The possessive usually **takes the article**: ***il mio** libro, **la mia** casa, **i miei** amici, **le mie** amiche*.
| | m. sg. | f. sg. | m. pl. | f. pl. |
|---|---|---|---|---|
| my | mio | mia | miei | mie |
| your | tuo | tua | tuoi | tue |
| his/her/your (Lei) | suo | sua | suoi | sue |
| our | nostro | nostra | nostri | nostre |
| your (pl.) | vostro | vostra | vostri | vostre |
| their | loro | loro | loro | loro |
**No article** before a **singular** family member without an adjective: *mia madre, tuo fratello* — but *i miei fratelli*, *la mia sorellina*, and always ***il loro** padre*.`),

c("it-congiuntivo", "Le congiuntivo presente (subjonctif italien)", "The congiuntivo presente (Italian subjunctive)",
"congiuntivo presente penso che credo che sia abbia vada voglio che benché subjunctive italian italien subjonctif",
`**Emploi** : après les verbes d'**opinion**, de doute, de volonté, de sentiment (*penso che, credo che, spero che, voglio che, è importante che*) et après *benché, sebbene, affinché, prima che*.
⚠️ Différence avec le français : ***Penso che** sia vero* (subjonctif !) = Je pense que c'est vrai.
**Forme** : *-are* → *-i, -i, -i, -iamo, -iate, -ino* (*parli*) ; *-ere/-ire* → *-a, -a, -a, -iamo, -iate, -ano* (*prenda, dorma*).
Irréguliers : *essere* → **sia**, sia, sia, siamo, siate, siano ; *avere* → **abbia** ; *andare* → **vada** ; *fare* → **faccia** ; *venire* → **venga**.
Ex. *Spero che tu **stia** bene.* — *È meglio che voi **partiate** presto.*`,
`**Use**: after verbs of **opinion**, doubt, wanting, feeling (*penso che, credo che, spero che, voglio che, è importante che*) and after *benché, sebbene, affinché, prima che*.
⚠️ Unlike French: ***Penso che** sia vero* (subjunctive!) = I think it's true.
**Form**: *-are* → *-i, -i, -i, -iamo, -iate, -ino* (*parli*); *-ere/-ire* → *-a, -a, -a, -iamo, -iate, -ano* (*prenda, dorma*).
Irregular: *essere* → **sia**, sia, sia, siamo, siate, siano; *avere* → **abbia**; *andare* → **vada**; *fare* → **faccia**; *venire* → **venga**.
E.g. *Spero che tu **stia** bene.* — *È meglio che voi **partiate** presto.*`),

c("it-frasi-utili", "Italien : se présenter, l'heure, phrases utiles", "Italian: introducing yourself, telling the time, useful phrases",
"frasi utili presentarsi mi chiamo ho anni abito che ore sono sono le e mezza numeri saluti italian useful phrases time italien heure presentation",
`**Se présenter** : *Ciao! Mi chiamo Ari. Ho quindici anni. Abito a Ginevra, in Svizzera. Parlo francese, tedesco e un po' d'italiano. Mi piace la musica.*
**Salutations** : *Buongiorno / Buonasera / Ciao / Arrivederci / A presto*. *Come stai? — Bene, grazie, e tu?*
**L'heure** : *Che ore sono?* — ***Sono le** tre* (pluriel) ; *È l'una* ; *È mezzogiorno / mezzanotte* ; *le tre **e** un quarto* (3h15), *le tre **e mezza*** (3h30), *le quattro **meno** un quarto* (3h45).
**Nombres** : uno, due, tre, quattro, cinque, sei, sette, otto, nove, dieci, venti, trenta, cento, mille.
**Utiles** : *Non ho capito. Può ripetere, per favore? Come si dice … in italiano? Scusi! Quanto costa?*`,
`**Introducing yourself**: *Ciao! Mi chiamo Ari. Ho quindici anni. Abito a Ginevra, in Svizzera. Parlo francese, tedesco e un po' d'italiano. Mi piace la musica.*
**Greetings**: *Buongiorno / Buonasera / Ciao / Arrivederci / A presto*. *Come stai? — Bene, grazie, e tu?*
**Time**: *Che ore sono?* — ***Sono le** tre* (plural); *È l'una* (one o'clock); *È mezzogiorno / mezzanotte*; *le tre **e** un quarto* (3:15), *le tre **e mezza*** (3:30), *le quattro **meno** un quarto* (3:45).
**Numbers**: uno, due, tre, quattro, cinque, sei, sette, otto, nove, dieci, venti, trenta, cento, mille.
**Useful**: *Non ho capito. Può ripetere, per favore? Come si dice … in italiano? Scusi! Quanto costa?*`),
];
