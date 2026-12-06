// Anglais (English) M1, niveau B1-B2: tenses, conditionals, passive, reported speech, modals, essay writing. Source: programme d'anglais École Moser (M1 DF).
import { mk } from "./k.js";
const c = mk("an");
export const AN = [
c("an-present-simple-continuous", "Present simple vs present continuous", "Present simple vs present continuous",
"present simple present continuous progressive habit now always usually stative verbs anglais english tense present",
`**Present simple** : habitudes, vérités générales, horaires. *She **plays** tennis every Sunday.* *Water **boils** at 100 °C.* 3e personne : **-s** (*he works, she goes, it watches*). Négation/question : *do/does* : *He **doesn't** like coffee. **Does** he work here?*
Mots : *always, usually, often, sometimes, never, every day*.
**Present continuous** (*be* + **-ing**) : action **en cours** maintenant, situation temporaire, projet fixé. *I'**m studying** right now.* *We'**re meeting** Tom tomorrow.*
Mots : *now, at the moment, today, this week*.
**Verbes d'état** (pas de forme en -ing) : *know, like, love, want, need, believe, understand, belong, seem*. *I **know** the answer* (pas *I'm knowing*).`,
`**Present simple**: habits, general truths, timetables. *She **plays** tennis every Sunday.* *Water **boils** at 100 °C.* 3rd person: **-s** (*he works, she goes, it watches*). Negative/question with *do/does*: *He **doesn't** like coffee. **Does** he work here?*
Signal words: *always, usually, often, sometimes, never, every day*.
**Present continuous** (*be* + **-ing**): action **happening now**, temporary situation, fixed future plan. *I'**m studying** right now.* *We'**re meeting** Tom tomorrow.*
Signal words: *now, at the moment, today, this week*.
**Stative verbs** (no -ing form): *know, like, love, want, need, believe, understand, belong, seem*. *I **know** the answer* (not *I'm knowing*).`),

c("an-past-simple-continuous", "Past simple vs past continuous", "Past simple vs past continuous",
"past simple past continuous preterit preterite ed irregular when while was were ing anglais english tense past",
`**Past simple** : action **terminée** à un moment précis du passé. Réguliers en **-ed** (*worked, stopped, studied*) ; irréguliers à apprendre (*went, saw, took*). Négation/question avec *did* + base verbale : *I **didn't go**. **Did** you **see** it?*
Mots : *yesterday, last week, in 2020, ago*.
**Past continuous** (*was/were* + **-ing**) : action **en cours** à un moment du passé, souvent interrompue.
*I **was reading** when the phone **rang**.* (action longue + action courte)
*While* + past continuous : *While she **was cooking**, he **was watching** TV.* (deux actions simultanées)`,
`**Past simple**: a **finished** action at a definite time in the past. Regular verbs in **-ed** (*worked, stopped, studied*); irregular ones to learn (*went, saw, took*). Negative/question with *did* + base form: *I **didn't go**. **Did** you **see** it?*
Signal words: *yesterday, last week, in 2020, ago*.
**Past continuous** (*was/were* + **-ing**): an action **in progress** at a moment in the past, often interrupted.
*I **was reading** when the phone **rang**.* (long action + short action)
*While* + past continuous: *While she **was cooking**, he **was watching** TV.* (two actions at the same time)`),

c("an-present-perfect", "Present perfect vs past simple (for / since)", "Present perfect vs past simple (for / since)",
"present perfect have has past participle been gone for since already yet ever never just past simple anglais english tense",
`**Forme** : *have/has* + **participe passé** (*I have finished, she has gone*).
**Emplois** (lien avec le **présent**) :
- expérience sans date : *Have you **ever been** to London?* — *I've **never seen** it.*
- résultat présent : *I've **lost** my keys.* (je ne les ai pas)
- action qui dure jusqu'à maintenant : *I've **lived** in Geneva **for** five years / **since** 2021.*
- avec *just, already, yet* : *She's **just** left. Have you finished **yet**?*
**for** + durée (*for two hours*) ; **since** + point de départ (*since Monday*).
**Past simple** si le moment est **fini / daté** : *I **saw** him **yesterday**.* (jamais *I have seen him yesterday*).
⚠️ Français « J'habite ici depuis 5 ans » = *I **have lived** here for 5 years* (pas *I live*).`,
`**Form**: *have/has* + **past participle** (*I have finished, she has gone*).
**Uses** (link to the **present**):
- experience without a date: *Have you **ever been** to London?* — *I've **never seen** it.*
- present result: *I've **lost** my keys.* (I don't have them now)
- action continuing up to now: *I've **lived** in Geneva **for** five years / **since** 2021.*
- with *just, already, yet*: *She's **just** left. Have you finished **yet**?*
**for** + length of time (*for two hours*); **since** + starting point (*since Monday*).
**Past simple** when the time is **finished / stated**: *I **saw** him **yesterday**.* (never *I have seen him yesterday*).
⚠️ French « J'habite ici depuis 5 ans » = *I **have lived** here for 5 years* (not *I live*).`),

c("an-present-perfect-continuous", "Present perfect continuous", "Present perfect continuous",
"present perfect continuous progressive have been ing how long for since duration anglais english tense",
`**Forme** : *have/has been* + **-ing**.
**Emplois** :
- insister sur la **durée** d'une action qui continue : *I've **been waiting** for an hour!* — *How long have you **been learning** English?*
- action récente dont on voit le résultat : *You're out of breath — have you **been running**?*
**Simple ou continu ?**
- résultat / quantité → simple : *I've **written** three emails.*
- durée / activité → continu : *I've **been writing** emails all morning.*
Pas avec les verbes d'état : *I've **known** her for years* (pas *been knowing*).`,
`**Form**: *have/has been* + **-ing**.
**Uses**:
- stressing the **duration** of an action that is still going on: *I've **been waiting** for an hour!* — *How long have you **been learning** English?*
- recent activity with a visible result: *You're out of breath — have you **been running**?*
**Simple or continuous?**
- result / how many → simple: *I've **written** three emails.*
- duration / activity → continuous: *I've **been writing** emails all morning.*
Not with stative verbs: *I've **known** her for years* (not *been knowing*).`),

c("an-past-perfect", "Past perfect", "Past perfect",
"past perfect had past participle before by the time after pluperfect anglais english tense",
`**Forme** : *had* + **participe passé** (toutes personnes).
**Emploi** : une action **antérieure** à une autre action passée (« plus-que-parfait »).
*When I arrived, the film **had** already **started**.* (le film a commencé avant mon arrivée)
*She was tired because she **hadn't slept** well.*
Mots : *before, after, by the time, already, when*.
Comparer : *When I arrived, the film **started**.* (il a commencé au moment où je suis arrivé).
**Past perfect continuous** (*had been* + -ing) : durée avant un moment passé : *He **had been working** for hours when I called.*`,
`**Form**: *had* + **past participle** (all persons).
**Use**: an action **earlier** than another past action.
*When I arrived, the film **had** already **started**.* (the film started before I arrived)
*She was tired because she **hadn't slept** well.*
Signal words: *before, after, by the time, already, when*.
Compare: *When I arrived, the film **started**.* (it started at the moment I arrived).
**Past perfect continuous** (*had been* + -ing): duration up to a past moment: *He **had been working** for hours when I called.*`),

c("an-future", "Le futur en anglais : will, going to, present continuous", "Talking about the future: will, going to, present continuous",
"future will going to present continuous shall future continuous future perfect prediction plan intention anglais english tense",
`- ***will*** + base : décision **sur le moment**, promesse, prédiction (opinion) : *I'**ll** help you!* — *I think it **will** rain.*
- ***be going to*** : **intention** déjà décidée ; prédiction avec une **preuve** : *I'**m going to** study medicine.* — *Look at those clouds, it'**s going to** rain.*
- **Present continuous** : rendez-vous, projet **organisé** : *I'**m meeting** Sara at six.*
- **Present simple** : horaires : *The train **leaves** at 8:15.*
- **Future continuous** (*will be* + -ing) : *This time tomorrow I'**ll be flying** to Rome.*
- **Future perfect** (*will have* + p.p.) : *By June I'**ll have finished** the course.*
⚠️ Après *when, if, as soon as, before* (sens futur) → **présent** : *I'll call you **when** I **arrive**.*`,
`- ***will*** + base: decision **made now**, promise, prediction (opinion): *I'**ll** help you!* — *I think it **will** rain.*
- ***be going to***: **intention** already decided; prediction with **evidence**: *I'**m going to** study medicine.* — *Look at those clouds, it'**s going to** rain.*
- **Present continuous**: **arranged** plans: *I'**m meeting** Sara at six.*
- **Present simple**: timetables: *The train **leaves** at 8:15.*
- **Future continuous** (*will be* + -ing): *This time tomorrow I'**ll be flying** to Rome.*
- **Future perfect** (*will have* + p.p.): *By June I'**ll have finished** the course.*
⚠️ After *when, if, as soon as, before* (future meaning) → **present**: *I'll call you **when** I **arrive**.*`),

c("an-irregular-verbs", "Verbes irréguliers les plus courants", "Most common irregular verbs",
"irregular verbs verbes irreguliers liste be was were been go went gone see saw seen take took taken past participle list anglais english",
`| base | past | participle | sens |
|---|---|---|---|
| be | was/were | been | être |
| begin | began | begun | commencer |
| bring | brought | brought | apporter |
| buy | bought | bought | acheter |
| choose | chose | chosen | choisir |
| do | did | done | faire |
| eat | ate | eaten | manger |
| find | found | found | trouver |
| get | got | got (US gotten) | obtenir |
| give | gave | given | donner |
| go | went | gone | aller |
| know | knew | known | savoir |
| leave | left | left | partir |
| make | made | made | fabriquer |
| see | saw | seen | voir |
| speak | spoke | spoken | parler |
| take | took | taken | prendre |
| think | thought | thought | penser |
| write | wrote | written | écrire |`,
`| base | past | participle | meaning |
|---|---|---|---|
| be | was/were | been | être |
| begin | began | begun | commencer |
| bring | brought | brought | apporter |
| buy | bought | bought | acheter |
| choose | chose | chosen | choisir |
| do | did | done | faire |
| eat | ate | eaten | manger |
| find | found | found | trouver |
| get | got | got (US gotten) | obtenir |
| give | gave | given | donner |
| go | went | gone | aller |
| know | knew | known | savoir |
| leave | left | left | partir |
| make | made | made | fabriquer |
| see | saw | seen | voir |
| speak | spoke | spoken | parler |
| take | took | taken | prendre |
| think | thought | thought | penser |
| write | wrote | written | écrire |`),

c("an-conditionals", "Conditionals : zero, first, second, third (if)", "Conditionals: zero, first, second, third (if-clauses)",
"conditionals conditional if clause zero first second third mixed would would have if i were unless conditionnel anglais english",
`| Type | *if* … | principale | Sens |
|---|---|---|---|
| **0** | présent | présent | toujours vrai : *If you heat ice, it **melts**.* |
| **1** | présent | *will* + base | réel, possible : *If it **rains**, I'**ll stay** home.* |
| **2** | prétérit | *would* + base | imaginaire / peu probable (présent) : *If I **had** money, I **would buy** a car.* |
| **3** | past perfect | *would have* + p.p. | irréel du passé : *If I **had studied**, I **would have passed**.* |
- Type 2 : ***If I were you**, I would…* (conseil ; *were* à toutes les personnes).
- **Mixte** : *If I **had taken** the job (passé), I **would be** rich now (présent).*
- ***unless*** = *if … not* : *I won't go **unless** you come.*
⚠️ Jamais *will/would* dans la partie *if* : *If I **will** …* ✗.`,
`| Type | *if* … | main clause | Meaning |
|---|---|---|---|
| **0** | present | present | always true: *If you heat ice, it **melts**.* |
| **1** | present | *will* + base | real, possible: *If it **rains**, I'**ll stay** home.* |
| **2** | past simple | *would* + base | imaginary / unlikely (present): *If I **had** money, I **would buy** a car.* |
| **3** | past perfect | *would have* + p.p. | unreal past: *If I **had studied**, I **would have passed**.* |
- Type 2: ***If I were you**, I would…* (advice; *were* for every person).
- **Mixed**: *If I **had taken** the job (past), I **would be** rich now (present).*
- ***unless*** = *if … not*: *I won't go **unless** you come.*
⚠️ Never *will/would* in the *if*-clause: *If I **will** …* ✗.`),

c("an-wish", "I wish / If only (regrets et souhaits)", "I wish / If only (regrets and wishes)",
"wish if only regret i wish i had i wish i were would rather it s time souhait regret anglais english",
`- Regret sur le **présent** → **prétérit** : *I wish I **had** more time.* (je n'en ai pas) ; *I wish I **were** taller.*
- Regret sur le **passé** → **past perfect** : *I wish I **hadn't said** that.* ; *If only I **had listened**!*
- Agacement / souhait de changement → ***would*** : *I wish you **would stop** talking.*
- *I'd rather you **came** tomorrow.* (préférence, prétérit) ; *It's time we **went** home.*`,
`- Regret about the **present** → **past simple**: *I wish I **had** more time.* (I don't); *I wish I **were** taller.*
- Regret about the **past** → **past perfect**: *I wish I **hadn't said** that.*; *If only I **had listened**!*
- Annoyance / wanting someone to change → ***would***: *I wish you **would stop** talking.*
- *I'd rather you **came** tomorrow.* (preference, past simple); *It's time we **went** home.*`),

c("an-passive", "La voix passive en anglais", "The passive voice",
"passive voice passif be past participle by agent is made was built has been done will be modal passive anglais english",
`**Forme** : ***be*** (au temps voulu) + **participe passé**. L'agent avec ***by***.
| Temps | Exemple |
|---|---|
| present simple | English **is spoken** here. |
| present continuous | The road **is being repaired**. |
| past simple | The bridge **was built** in 1900. |
| present perfect | My bike **has been stolen**. |
| future | The results **will be published** tomorrow. |
| modal | This **must be done** today. |
On utilise le passif quand l'action compte plus que l'auteur (ou qu'on ne le connaît pas). *Hamlet **was written by** Shakespeare.*
Passif « personnel » : *He **is said to be** rich.* (on dit qu'il est riche) ; *It **is believed that** …*
Causatif : *I **had** my hair **cut**.* (je me suis fait couper les cheveux).`,
`**Form**: ***be*** (in the right tense) + **past participle**. The agent with ***by***.
| Tense | Example |
|---|---|
| present simple | English **is spoken** here. |
| present continuous | The road **is being repaired**. |
| past simple | The bridge **was built** in 1900. |
| present perfect | My bike **has been stolen**. |
| future | The results **will be published** tomorrow. |
| modal | This **must be done** today. |
Use the passive when the action matters more than who did it (or you don't know). *Hamlet **was written by** Shakespeare.*
Personal passive: *He **is said to be** rich.*; *It **is believed that** …*
Causative: *I **had** my hair **cut**.* (someone cut it for me).`),

c("an-reported-speech", "Reported speech (discours indirect)", "Reported speech",
"reported speech indirect speech discours indirect backshift said told that tense change say tell anglais english",
`Après un verbe au passé (*said, told*), on **recule** les temps (*backshift*) :
| Direct | Indirect |
|---|---|
| present simple *"I **am** tired."* | past simple: *She said (that) she **was** tired.* |
| present continuous | past continuous |
| past simple / present perfect | past perfect: *He said he **had seen** it.* |
| *will* | *would* |
| *can / may / must* | *could / might / had to* |
Autres changements : *now → then*, *today → that day*, *tomorrow → the next day*, *yesterday → the day before*, *here → there*, *this → that*, pronoms (*I → she*).
***say*** (sans complément de personne) / ***tell* + personne** : *He **told me** that…* (pas *said me*).
Pas de recul si c'est toujours vrai : *She said the Earth **is** round.*`,
`After a reporting verb in the past (*said, told*), **shift** the tenses back:
| Direct | Reported |
|---|---|
| present simple *"I **am** tired."* | past simple: *She said (that) she **was** tired.* |
| present continuous | past continuous |
| past simple / present perfect | past perfect: *He said he **had seen** it.* |
| *will* | *would* |
| *can / may / must* | *could / might / had to* |
Other changes: *now → then*, *today → that day*, *tomorrow → the next day*, *yesterday → the day before*, *here → there*, *this → that*, pronouns (*I → she*).
***say*** (no person object) / ***tell* + person**: *He **told me** that…* (not *said me*).
No backshift if it is still true: *She said the Earth **is** round.*`),

c("an-reported-questions", "Questions et ordres au discours indirect", "Reported questions and commands",
"reported questions reported commands asked if whether told to asked not to indirect question word order anglais english",
`**Questions** : ordre **sujet + verbe** (plus d'inversion, plus de *do/did*, pas de « ? ») :
- question ouverte : *"Where **do you live**?"* → *He asked me where **I lived**.*
- oui/non → ***if / whether*** : *"**Are** you ready?"* → *She asked **if** I **was** ready.*
**Ordres / demandes** → *tell / ask* + personne + ***(not) to*** + base :
- *"Sit down!"* → *The teacher **told us to sit** down.*
- *"Don't be late."* → *She **asked me not to be** late.*
**Autres verbes** : *suggest (that we go / going)*, *advise sb to*, *warn sb not to*, *promise to*, *refuse to*, *apologise for -ing*.`,
`**Questions**: **subject + verb** order (no inversion, no *do/did*, no "?"):
- wh-question: *"Where **do you live**?"* → *He asked me where **I lived**.*
- yes/no → ***if / whether***: *"**Are** you ready?"* → *She asked **if** I **was** ready.*
**Commands / requests** → *tell / ask* + person + ***(not) to*** + base:
- *"Sit down!"* → *The teacher **told us to sit** down.*
- *"Don't be late."* → *She **asked me not to be** late.*
**Other verbs**: *suggest (that we go / going)*, *advise sb to*, *warn sb not to*, *promise to*, *refuse to*, *apologise for -ing*.`),

c("an-modals-obligation", "Modaux : obligation, interdiction, conseil (must, have to, should)", "Modals: obligation, prohibition, advice (must, have to, should)",
"modal verbs must have to mustn t don t have to should ought to need to obligation prohibition advice modaux anglais english",
`- ***must*** : obligation venant de celui qui parle, règle forte : *I **must** finish this tonight.*
- ***have to*** : obligation extérieure (règlement, situation) : *We **have to** wear a uniform.* Passé : ***had to***.
- ***mustn't*** = **interdiction** : *You **mustn't** smoke here.*
- ***don't have to*** = **pas obligé** (absence d'obligation) : *You **don't have to** come.* ⚠️ ≠ *mustn't* !
- ***should / ought to*** = conseil : *You **should** see a doctor.* Regret passé : *You **should have** told me.*
- ***need to / needn't*** : *You **needn't** worry.*
Les modaux (*must, should, can, may, might, could, will, would*) : pas de -s, pas de *to*, pas de *do* : *She **can** swim. **Can** she swim?*`,
`- ***must***: obligation from the speaker, strong rule: *I **must** finish this tonight.*
- ***have to***: outside obligation (rules, situation): *We **have to** wear a uniform.* Past: ***had to***.
- ***mustn't*** = **prohibition**: *You **mustn't** smoke here.*
- ***don't have to*** = **no obligation**: *You **don't have to** come.* ⚠️ ≠ *mustn't*!
- ***should / ought to*** = advice: *You **should** see a doctor.* Past regret: *You **should have** told me.*
- ***need to / needn't***: *You **needn't** worry.*
Modals (*must, should, can, may, might, could, will, would*): no -s, no *to*, no *do*: *She **can** swim. **Can** she swim?*`),

c("an-modals-ability-deduction", "Modaux : capacité, permission, probabilité (can, could, may, might, must have)", "Modals: ability, permission, probability (can, could, may, might, must have)",
"modal verbs can could be able to may might permission ability possibility deduction must have can t have might have modaux anglais english",
`**Capacité** : *can* (présent), *could* (passé général), ***be able to*** (autres temps, ou réussite ponctuelle) : *I'**ll be able to** drive next year.* ; *He **was able to** escape.*
**Permission** : *Can I…? / Could I…?* (plus poli) / *May I…?* (formel).
**Probabilité (présent)** : *must* (sûr à 90 %) / *may, might, could* (peut-être) / *can't* (impossible) :
*She **must** be at home — the lights are on.* ; *He **can't** be hungry, he just ate.*
**Déduction sur le passé** : modal + ***have*** + participe passé :
*You **must have been** tired.* ; *She **might have missed** the bus.* ; *He **can't have seen** us.*`,
`**Ability**: *can* (present), *could* (general past), ***be able to*** (other tenses, or one specific success): *I'**ll be able to** drive next year.*; *He **was able to** escape.*
**Permission**: *Can I…? / Could I…?* (more polite) / *May I…?* (formal).
**Probability (present)**: *must* (about 90% sure) / *may, might, could* (maybe) / *can't* (impossible):
*She **must** be at home — the lights are on.*; *He **can't** be hungry, he just ate.*
**Deduction about the past**: modal + ***have*** + past participle:
*You **must have been** tired.*; *She **might have missed** the bus.*; *He **can't have seen** us.*`),

c("an-relative-clauses", "Relative clauses (who, which, that, whose)", "Relative clauses (who, which, that, whose)",
"relative clauses relative pronoun who which that whose where whom defining non-defining commas propositions relatives anglais english",
`- ***who*** : personnes ; ***which*** : choses ; ***that*** : personnes ou choses (relatives **déterminatives** seulement) ; ***whose*** : possession ; ***where*** : lieu ; ***when*** : temps.
**Déterminative** (*defining*, indispensable, **sans virgules**) : *The girl **who/that** lives next door is French.*
**Explicative** (*non-defining*, information en plus, **avec virgules**, jamais *that*) : *My brother, **who** lives in Miami, is 35.*
On peut **omettre** le pronom s'il est **complément** (déterminative) : *The book (**that**) I read was great.*
*whose* : *The man **whose** car was stolen called the police.*
Préposition : *the house **in which** I grew up* (formel) = *the house (that) I grew up **in***.`,
`- ***who***: people; ***which***: things; ***that***: people or things (**defining** clauses only); ***whose***: possession; ***where***: place; ***when***: time.
**Defining** (essential, **no commas**): *The girl **who/that** lives next door is French.*
**Non-defining** (extra information, **with commas**, never *that*): *My brother, **who** lives in Miami, is 35.*
You can **leave out** the pronoun when it is the **object** (defining clauses): *The book (**that**) I read was great.*
*whose*: *The man **whose** car was stolen called the police.*
Preposition: *the house **in which** I grew up* (formal) = *the house (that) I grew up **in***.`),

c("an-gerund-infinitive", "Gérondif (-ing) ou infinitif (to) ?", "Gerund (-ing) or infinitive (to)?",
"gerund infinitive ing or to enjoy want stop remember try avoid decide verb patterns gerondif infinitif anglais english",
`**+ -ing** : *enjoy, avoid, finish, mind, suggest, keep, can't stand, look forward to, be used to*, après une **préposition** (*good **at** swimm**ing***, *interested **in** learn**ing***), et comme sujet (*Swimming is fun*).
**+ to** : *want, decide, hope, plan, agree, refuse, promise, learn, would like, need*, après un adjectif (*easy **to** understand*), pour le but (*I came **to** help*).
**Changement de sens** :
- *stop **smoking*** (arrêter de fumer) / *stop **to smoke*** (s'arrêter pour fumer)
- *remember **locking** the door* (se souvenir de l'avoir fait) / *remember **to lock*** (ne pas oublier de le faire)
- *try **opening** the window* (essayer comme solution) / *try **to open*** (faire un effort)
*make / let* + base sans *to* : *She **made** me **laugh**.*`,
`**+ -ing**: *enjoy, avoid, finish, mind, suggest, keep, can't stand, look forward to, be used to*, after a **preposition** (*good **at** swimm**ing***, *interested **in** learn**ing***), and as a subject (*Swimming is fun*).
**+ to**: *want, decide, hope, plan, agree, refuse, promise, learn, would like, need*, after an adjective (*easy **to** understand*), for purpose (*I came **to** help*).
**Change of meaning**:
- *stop **smoking*** (give up) / *stop **to smoke*** (stop in order to smoke)
- *remember **locking** the door* (remember having done it) / *remember **to lock*** (don't forget to do it)
- *try **opening** the window* (try as an experiment) / *try **to open*** (make an effort)
*make / let* + base form without *to*: *She **made** me **laugh**.*`),

c("an-articles-quantifiers", "Articles et quantifieurs (a/an/the, much/many, few/little)", "Articles and quantifiers (a/an/the, much/many, few/little)",
"articles a an the zero article quantifiers much many few little a lot of some any countable uncountable anglais english",
`**Articles** :
- ***a/an*** (singulier, première mention) : *a car, **an** hour* (son voyelle), *a university* (son « you »).
- ***the*** : chose précise ou déjà connue, unique : *the sun, the car I bought*.
- **Pas d'article** pour les généralités au pluriel / indénombrables : *I love **music**. **Dogs** are loyal.* (≠ français « J'aime **la** musique ») ; ni devant *school, work, home* (sens général), les repas, les langues.
**Quantifieurs** :
- dénombrables : ***many*** (beaucoup), ***few*** (peu), ***a few*** (quelques)
- indénombrables (*water, money, information, advice, news*) : ***much***, ***little***, ***a little***
- les deux : ***a lot of***, ***some*** (affirmatif), ***any*** (négatif, question)
⚠️ *an information* ✗ → *a piece of information*.`,
`**Articles**:
- ***a/an*** (singular, first mention): *a car, **an** hour* (vowel sound), *a university* ("you" sound).
- ***the***: specific or already known, unique: *the sun, the car I bought*.
- **No article** for general plurals / uncountables: *I love **music**. **Dogs** are loyal.* (≠ French « J'aime **la** musique »); nor before *school, work, home* (general sense), meals, languages.
**Quantifiers**:
- countable: ***many***, ***few*** (not many), ***a few*** (some)
- uncountable (*water, money, information, advice, news*): ***much***, ***little***, ***a little***
- both: ***a lot of***, ***some*** (positive), ***any*** (negative, questions)
⚠️ *an information* ✗ → *a piece of information*.`),

c("an-comparatives", "Comparatifs et superlatifs en anglais", "Comparatives and superlatives",
"comparative superlative er est more most than as as better best worse worst comparatif superlatif anglais english",
`- Adjectif **court** (1 syllabe, ou 2 en -y) : ***-er than*** / ***the -est*** : *tall → tall**er** → the tall**est*** ; *big → bi**gg**er* ; *happy → happ**ier** → the happ**iest***.
- Adjectif **long** : ***more … than*** / ***the most …*** : *more interesting, the most expensive*.
- Irréguliers : *good → better → the best* ; *bad → worse → the worst* ; *far → further → the furthest*.
- Égalité : ***as … as*** : *She's **as tall as** me.* ; *not as/so … as*.
- *less … than* (moins … que).
- Plus … plus : ***The** more you read, **the** better you write.*
- De plus en plus : *bigger **and** bigger*, ***more and more** difficult*.`,
`- **Short** adjectives (1 syllable, or 2 ending in -y): ***-er than*** / ***the -est***: *tall → tall**er** → the tall**est***; *big → bi**gg**er*; *happy → happ**ier** → the happ**iest***.
- **Long** adjectives: ***more … than*** / ***the most …***: *more interesting, the most expensive*.
- Irregular: *good → better → the best*; *bad → worse → the worst*; *far → further → the furthest*.
- Equality: ***as … as***: *She's **as tall as** me.*; *not as/so … as*.
- *less … than*.
- The more … the more: ***The** more you read, **the** better you write.*
- Increasingly: *bigger **and** bigger*, ***more and more** difficult*.`),

c("an-question-tags", "Question tags et réponses courtes", "Question tags and short answers",
"question tags isn t it don t you aren t i short answers yes i do no i don t anglais english",
`Une petite question à la fin de la phrase (« n'est-ce pas ? ») : **auxiliaire** + **pronom**, **forme inverse** :
- affirmatif → tag négatif : *You're French, **aren't you**?* ; *She plays tennis, **doesn't she**?* ; *They went home, **didn't they**?*
- négatif → tag affirmatif : *He can't swim, **can he**?* ; *You haven't finished, **have you**?*
Cas spéciaux : *I'm right, **aren't I**?* ; *Let's go, **shall we**?* ; impératif : *Close the door, **will you**?*
**Réponses courtes** : *Do you like it? — Yes, I **do**. / No, I **don't**.* ; *Can she drive? — Yes, she **can**.*`,
`A short question at the end of a sentence: **auxiliary** + **pronoun**, **opposite polarity**:
- positive → negative tag: *You're French, **aren't you**?*; *She plays tennis, **doesn't she**?*; *They went home, **didn't they**?*
- negative → positive tag: *He can't swim, **can he**?*; *You haven't finished, **have you**?*
Special cases: *I'm right, **aren't I**?*; *Let's go, **shall we**?*; imperative: *Close the door, **will you**?*
**Short answers**: *Do you like it? — Yes, I **do**. / No, I **don't**.*; *Can she drive? — Yes, she **can**.*`),

c("an-used-to", "Used to, be used to, get used to, would", "Used to, be used to, get used to, would",
"used to be used to get used to would past habit habitude passee anglais english",
`- ***used to* + base** : habitude ou état **passé** qui n'existe plus : *I **used to** play the piano.* (je jouais, je ne joue plus) ; question : *Did you **use to** …?*
- ***would* + base** : actions répétées dans le passé (pas les états) : *Every summer we **would** go to the sea.*
- ***be used to* + -ing / nom** : être **habitué** à : *I'**m used to getting** up early.*
- ***get used to* + -ing / nom** : **s'habituer** à : *You'll soon **get used to** the cold.*
⚠️ *I'm used to **get** up* ✗ → *I'm used to **getting** up*.`,
`- ***used to* + base form**: a **past** habit or state that is no longer true: *I **used to** play the piano.* (I don't now); question: *Did you **use to** …?*
- ***would* + base form**: repeated past actions (not states): *Every summer we **would** go to the sea.*
- ***be used to* + -ing / noun**: be **accustomed** to: *I'**m used to getting** up early.*
- ***get used to* + -ing / noun**: **become** accustomed to: *You'll soon **get used to** the cold.*
⚠️ *I'm used to **get** up* ✗ → *I'm used to **getting** up*.`),

c("an-prepositions", "Prépositions de temps et de lieu (in, on, at)", "Prepositions of time and place (in, on, at)",
"prepositions in on at time place for during since by until prepositions de temps de lieu anglais english",
`**Temps** :
- ***at*** + heure, moment précis : *at 7 o'clock, at night, at the weekend (UK), at Christmas*
- ***on*** + jour, date : *on Monday, on 2 December, on my birthday*
- ***in*** + mois, saison, année, partie de la journée : *in June, in summer, in 2026, in the morning*
- *for* (durée), *during* (pendant + nom), *since* (depuis un moment), *by* (au plus tard), *until* (jusqu'à).
**Lieu** :
- ***at*** : point précis : *at school, at home, at the bus stop*
- ***in*** : à l'intérieur, ville, pays : *in the room, in Geneva, in Switzerland*
- ***on*** : sur une surface, ligne : *on the table, on the wall, on the bus, on the second floor*`,
`**Time**:
- ***at*** + clock time, exact moment: *at 7 o'clock, at night, at the weekend (UK), at Christmas*
- ***on*** + day, date: *on Monday, on 2 December, on my birthday*
- ***in*** + month, season, year, part of the day: *in June, in summer, in 2026, in the morning*
- *for* (length), *during* (+ noun), *since* (from a point), *by* (at the latest), *until* (up to).
**Place**:
- ***at***: a point: *at school, at home, at the bus stop*
- ***in***: inside, city, country: *in the room, in Geneva, in Switzerland*
- ***on***: a surface, a line: *on the table, on the wall, on the bus, on the second floor*`),

c("an-essay", "Writing an essay (opinion / for and against)", "Writing an essay (opinion / for and against)",
"essay writing opinion essay for and against essay argumentative introduction body paragraph conclusion topic sentence redaction anglais english",
`**Structure** (≈ 4-5 paragraphes) :
1. **Introduction** : présenter le sujet (reformuler la question), donner ta position (*opinion essay*) ou annoncer les deux côtés (*for and against*).
2. **Body paragraphs** : une idée par paragraphe : **topic sentence** → explication → exemple → lien.
   - *for and against* : un paragraphe pour, un contre.
3. **Conclusion** : résumer, donner (ou redonner) ton avis.
**Style** : formel, pas de contractions (*do not*, pas *don't*), phrases variées, vocabulaire précis.
**Expressions** : *In my opinion / I firmly believe that… / On the one hand… On the other hand… / Furthermore, Moreover / However, Nevertheless / For instance / As a result / To sum up, In conclusion*.`,
`**Structure** (about 4-5 paragraphs):
1. **Introduction**: present the topic (rephrase the question), give your view (*opinion essay*) or say you will look at both sides (*for and against*).
2. **Body paragraphs**: one idea per paragraph: **topic sentence** → explanation → example → link.
   - *for and against*: one paragraph for, one against.
3. **Conclusion**: sum up, give (or restate) your opinion.
**Style**: formal, no contractions (*do not*, not *don't*), varied sentences, precise vocabulary.
**Phrases**: *In my opinion / I firmly believe that… / On the one hand… On the other hand… / Furthermore, Moreover / However, Nevertheless / For instance / As a result / To sum up, In conclusion*.`),

c("an-linking-words", "Linking words en anglais", "Linking words",
"linking words connectors however although despite in spite of whereas therefore moreover because so mots de liaison anglais english",
`| Sens | Mots |
|---|---|
| Ajout | *and, also, moreover, furthermore, in addition, besides* |
| Opposition | *but, however, nevertheless, whereas, while, on the other hand* |
| Concession | ***although / even though*** + phrase ; ***despite / in spite of*** + nom ou -ing |
| Cause | *because* + phrase ; *because of / due to* + nom ; *since, as* |
| Conséquence | *so, therefore, as a result, consequently* |
| But | *to, in order to, so that* |
| Exemple | *for example, for instance, such as* |
| Conclusion | *to sum up, in conclusion, all in all* |
⚠️ *Despite **the rain**, we went out.* / ***Although** it was raining, we went out.* (jamais *despite it was raining*).
*However* en début de phrase est suivi d'une **virgule** : *However, it is expensive.*`,
`| Meaning | Words |
|---|---|
| Adding | *and, also, moreover, furthermore, in addition, besides* |
| Contrast | *but, however, nevertheless, whereas, while, on the other hand* |
| Concession | ***although / even though*** + clause; ***despite / in spite of*** + noun or -ing |
| Cause | *because* + clause; *because of / due to* + noun; *since, as* |
| Result | *so, therefore, as a result, consequently* |
| Purpose | *to, in order to, so that* |
| Example | *for example, for instance, such as* |
| Conclusion | *to sum up, in conclusion, all in all* |
⚠️ *Despite **the rain**, we went out.* / ***Although** it was raining, we went out.* (never *despite it was raining*).
Sentence-initial *However* takes a **comma**: *However, it is expensive.*`),

c("an-false-friends", "Faux amis français-anglais", "French-English false friends",
"false friends faux amis actually eventually library sensible attend actual control lecture assist anglais english vocabulary",
`| Anglais | veut dire | ≠ français | se dit |
|---|---|---|---|
| *actually* | en fait | actuellement | *currently* |
| *eventually* | finalement | éventuellement | *possibly* |
| *library* | bibliothèque | librairie | *bookshop* |
| *sensible* | raisonnable | sensible | *sensitive* |
| *attend* | assister à | attendre | *wait* |
| *assist* | aider | assister à | *attend* |
| *lecture* | cours magistral | lecture | *reading* |
| *control* | maîtriser, diriger | contrôler (vérifier) | *check* |
| *chance* | possibilité | chance | *luck* |
| *deception* | tromperie | déception | *disappointment* |
| *demand* | exiger | demander | *ask* |
| *journey* | voyage, trajet | journée | *day* |`,
`| English | means | ≠ French | French for it |
|---|---|---|---|
| *actually* | en fait | actuellement | *currently* = actuellement |
| *eventually* | finalement | éventuellement | *possibly* = éventuellement |
| *library* | bibliothèque | librairie | *bookshop* = librairie |
| *sensible* | raisonnable | sensible | *sensitive* = sensible |
| *attend* | assister à | attendre | *wait* = attendre |
| *assist* | aider | assister à | *attend* = assister à |
| *lecture* | cours magistral | lecture | *reading* = lecture |
| *control* | maîtriser | contrôler | *check* = contrôler |
| *chance* | possibilité | chance | *luck* = chance |
| *deception* | tromperie | déception | *disappointment* = déception |
| *demand* | exiger | demander | *ask* = demander |
| *journey* | voyage, trajet | journée | *day* = journée |`),

c("an-phrasal-verbs", "Phrasal verbs courants", "Common phrasal verbs",
"phrasal verbs give up look for look after turn on find out get up put off carry on run out of take off verbes a particule anglais english",
`Verbe + particule, souvent avec un sens nouveau :
- *give up* — abandonner, arrêter ; *carry on* — continuer
- *look for* — chercher ; *look after* — s'occuper de ; *look forward to* (+ -ing) — avoir hâte de
- *find out* — découvrir, apprendre ; *figure out* — comprendre
- *get up* — se lever ; *get on (with)* — bien s'entendre ; *get over* — se remettre de
- *put off* — repousser ; *put on* — mettre (vêtement) ; *take off* — enlever / décoller
- *turn on / off* — allumer / éteindre ; *turn down* — refuser, baisser
- *run out of* — ne plus avoir de ; *break down* — tomber en panne
- *set up* — créer, installer ; *bring up* — élever (un enfant), aborder un sujet
Séparables avec un pronom : *Turn **it** off.* (pas *turn off it*).`,
`Verb + particle, often with a new meaning:
- *give up* — stop trying / quit; *carry on* — continue
- *look for* — search; *look after* — take care of; *look forward to* (+ -ing) — be excited about
- *find out* — discover; *figure out* — understand
- *get up* — leave bed; *get on (with)* — have a good relationship; *get over* — recover from
- *put off* — postpone; *put on* — wear; *take off* — remove / leave the ground
- *turn on / off* — switch on / off; *turn down* — refuse, lower
- *run out of* — have none left; *break down* — stop working
- *set up* — start, install; *bring up* — raise (a child), mention a topic
Separable with a pronoun: *Turn **it** off.* (not *turn off it*).`),
];
