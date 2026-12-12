// Économie et droit (introduction, 11e-M1). Source: programme Économie et droit École Moser / Collège de Genève.
import { mk } from "./k.js";
const c = mk("ec");
export const EC = [
c("ec-besoins-biens", "Besoins, biens et rareté", "Needs, goods and scarcity",
"besoins biens services rarete pyramide de maslow cout d opportunite choix economique ressources limitees needs goods scarcity opportunity cost",
`L'**économie** étudie comment on utilise des **ressources rares** pour satisfaire des **besoins illimités** → il faut faire des **choix**.
- **Besoins** : primaires/vitaux (manger, se loger) et secondaires ; **pyramide de Maslow** : physiologiques → sécurité → appartenance → estime → accomplissement.
- **Biens** : **libres** (air, gratuits, abondants) vs **économiques** (rares, ont un prix) ; matériels (biens) vs immatériels (**services**) ; de consommation vs d'investissement (machines).
- **Coût d'opportunité** : ce à quoi on renonce en faisant un choix. Ex. passer le samedi à travailler pour 100 CHF au lieu de jouer un match : le coût du match = 100 CHF + ce qu'on aurait pu faire.
- **Facteurs de production** : **travail**, **capital**, **ressources naturelles** (+ savoir, entrepreneuriat).`,
`**Economics** studies how **scarce resources** are used to meet **unlimited wants** → **choices** must be made.
- **Needs**: basic (food, shelter) and secondary; **Maslow's pyramid**: physiological → safety → belonging → esteem → self-actualisation.
- **Goods**: **free** (air, plentiful) vs **economic** (scarce, priced); tangible goods vs intangible **services**; consumer vs capital goods (machines).
- **Opportunity cost**: what you give up when you choose. E.g. working Saturday for CHF 100 instead of playing a match: the match "costs" CHF 100 + whatever else you could have done.
- **Factors of production**: **labour**, **capital**, **natural resources** (+ knowledge, entrepreneurship).`),

c("ec-circuit-economique", "Le circuit économique (acteurs et flux)", "The circular flow of the economy (actors and flows)",
"circuit economique agents economiques menages entreprises etat banques etranger flux reels flux monetaires salaires consommation impots circular flow economic agents",
`**Agents économiques** :
- **Ménages** : fournissent le travail, reçoivent des **salaires**, consomment et épargnent.
- **Entreprises** : produisent des biens et services, versent des salaires, investissent.
- **État** : prélève des **impôts**, fournit des services publics (écoles, routes), redistribue (AVS, aides).
- **Banques** : collectent l'épargne, accordent des **crédits**.
- **Étranger** : exportations / importations.
**Flux réels** (travail, biens) dans un sens, **flux monétaires** (salaires, dépenses) dans l'autre.
Ex. simple : les ménages travaillent pour les entreprises (salaires) et achètent leurs produits (dépenses de consommation).
Revenu = consommation + épargne.`,
`**Economic agents**:
- **Households**: supply labour, receive **wages**, consume and save.
- **Firms**: produce goods and services, pay wages, invest.
- **State**: collects **taxes**, provides public services (schools, roads), redistributes (pensions, benefits).
- **Banks**: collect savings, grant **loans**.
- **Rest of the world**: exports / imports.
**Real flows** (labour, goods) go one way, **money flows** (wages, spending) the other.
Simple example: households work for firms (wages) and buy their products (consumer spending).
Income = consumption + saving.`),

c("ec-offre-demande", "Le marché : offre, demande et prix d'équilibre", "The market: supply, demand and equilibrium price",
"marche offre demande prix d equilibre courbe d offre courbe de demande penurie surplus elasticite concurrence supply demand equilibrium price market",
`- **Demande** : quantité que les acheteurs veulent acheter ; elle **baisse quand le prix monte** (courbe décroissante).
- **Offre** : quantité que les vendeurs veulent vendre ; elle **monte avec le prix** (courbe croissante).
- **Prix d'équilibre** : intersection des courbes, quantité offerte = quantité demandée.
  - Prix trop haut → **excédent** (invendus) → le prix baisse ; trop bas → **pénurie** → le prix monte.
- **Déplacements** : la demande augmente (mode, revenu, prix d'un substitut ↑) → courbe vers la droite → prix et quantité ↑. L'offre augmente (nouvelle technologie, coûts ↓) → prix ↓, quantité ↑.
Ex. Billets d'un concert très demandé en nombre fixe → prix élevés, revente.
**Élasticité** : sensibilité de la demande au prix (pain : peu élastique ; voyages : élastique).
Formes de marché : concurrence parfaite, oligopole, **monopole** (COMCO surveille en Suisse).`,
`- **Demand**: quantity buyers want; it **falls as price rises** (downward curve).
- **Supply**: quantity sellers offer; it **rises with price** (upward curve).
- **Equilibrium price**: where the curves cross, quantity supplied = quantity demanded.
  - Price too high → **surplus** (unsold goods) → price falls; too low → **shortage** → price rises.
- **Shifts**: demand rises (fashion, income, price of a substitute ↑) → curve moves right → price and quantity ↑. Supply rises (new technology, costs ↓) → price ↓, quantity ↑.
E.g. A fixed number of tickets for a very popular concert → high prices, resale.
**Elasticity**: how sensitive demand is to price (bread: inelastic; holidays: elastic).
Market types: perfect competition, oligopoly, **monopoly** (watched in Switzerland by COMCO).`),

c("ec-entreprise", "L'entreprise : formes juridiques, bilan, compte de résultat", "The firm: legal forms, balance sheet, income statement",
"entreprise formes juridiques raison individuelle sarl sa societe anonyme bilan actif passif compte de resultat benefice chiffre d affaires charges produits business firm balance sheet profit",
`**Formes juridiques** suisses :
- **raison individuelle** : 1 propriétaire, responsabilité **illimitée** sur ses biens privés ;
- **Sàrl** (capital min. 20 000 CHF) et **SA** société anonyme (capital min. 100 000 CHF, actions) : **responsabilité limitée** au capital de la société.
**Compte de résultat** (sur une année) : **produits** (ventes = chiffre d'affaires) − **charges** (salaires, achats, loyers) = **bénéfice** (ou perte).
Ex. ventes 500 000, charges 440 000 → bénéfice **60 000 CHF**.
**Bilan** (photo à une date) : **actif** (ce que l'entreprise possède : liquidités, stocks, machines, immeubles) = **passif** (comment c'est financé : **capitaux propres** + **dettes**). Toujours équilibré.
Secteurs : **primaire** (agriculture), **secondaire** (industrie), **tertiaire** (services, ≈ 75 % des emplois en Suisse).`,
`**Swiss legal forms**:
- **sole proprietorship**: 1 owner, **unlimited** liability with private assets;
- **GmbH/Sàrl** (min. capital CHF 20,000) and **AG/SA** public limited company (min. CHF 100,000, shares): liability **limited** to the company's capital.
**Income statement** (over a year): **revenue** (sales = turnover) − **expenses** (wages, purchases, rent) = **profit** (or loss).
E.g. sales 500,000, expenses 440,000 → profit **CHF 60,000**.
**Balance sheet** (snapshot on a date): **assets** (what the firm owns: cash, stock, machines, buildings) = **liabilities + equity** (how it is financed: **own capital** + **debts**). Always balances.
Sectors: **primary** (farming), **secondary** (industry), **tertiary** (services, ≈ 75 % of Swiss jobs).`),

c("ec-macroeconomie", "PIB, croissance, inflation et chômage", "GDP, growth, inflation and unemployment",
"macroeconomie pib produit interieur brut croissance economique inflation deflation indice des prix ipc chomage conjoncture recession taux macroeconomics gdp inflation unemployment",
`- **PIB** (produit intérieur brut) : valeur de tous les biens et services finaux produits dans un pays en un an. Suisse ≈ 800 milliards CHF ; par habitant parmi les plus élevés du monde.
- **Croissance** = variation du PIB **réel** (corrigé de l'inflation) en %. **Récession** : PIB en baisse deux trimestres de suite.
- **Conjoncture** : cycle expansion → surchauffe → récession → reprise.
- **Inflation** : hausse générale des prix, mesurée par l'**IPC** (indice des prix à la consommation, panier-type) ; elle **réduit le pouvoir d'achat**. Ex. inflation 2 % : ce qui coûtait 100 CHF coûte 102 CHF. **Déflation** : baisse générale (dangereuse aussi : on reporte les achats). La BNS vise 0–2 %.
- **Chômage** : personnes sans emploi qui en cherchent (Suisse ≈ 2–3 % selon le SECO, plus bas que la moyenne européenne). Causes : conjoncturel, structurel, frictionnel.`,
`- **GDP** (gross domestic product): value of all final goods and services produced in a country in a year. Switzerland ≈ CHF 800 billion; per head among the highest in the world.
- **Growth** = change in **real** GDP (adjusted for inflation) in %. **Recession**: GDP falls two quarters in a row.
- **Business cycle**: boom → overheating → recession → recovery.
- **Inflation**: a general rise in prices, measured by the **CPI** (consumer price index, a typical basket); it **cuts purchasing power**. E.g. 2 % inflation: what cost CHF 100 now costs CHF 102. **Deflation**: general fall (also harmful: people delay purchases). The SNB targets 0–2 %.
- **Unemployment**: people without a job who are looking (Switzerland ≈ 2–3 % per SECO, below the European average). Causes: cyclical, structural, frictional.`),

c("ec-monnaie-banques", "Monnaie, banques et BNS", "Money, banks and the Swiss National Bank",
"monnaie banque banque nationale suisse bns politique monetaire taux d interet franc suisse credit epargne interets compose taux de change money banks central bank interest rates",
`- **Monnaie** : intermédiaire des échanges, unité de compte, réserve de valeur. Billets, pièces et surtout **monnaie scripturale** (comptes bancaires).
- **Banques commerciales** : reçoivent l'épargne (paient des **intérêts**), accordent des **crédits** (font payer des intérêts plus élevés) → marge.
- **Intérêt simple** : I = C · t · n ; **composé** : Cₙ = C₀ · (1 + t)ⁿ. Ex. 1000 CHF à 2 % pendant 10 ans → ≈ **1219 CHF**.
- **Banque nationale suisse (BNS)**, indépendante : émet les francs, mène la **politique monétaire** pour la **stabilité des prix** : baisser son **taux directeur** stimule l'économie ; le monter freine l'inflation. Elle intervient aussi sur le **taux de change** (franc fort → exportations plus chères).
- **Taux de change** : prix d'une monnaie en une autre (ex. 1 EUR ≈ 0,94 CHF).`,
`- **Money**: medium of exchange, unit of account, store of value. Notes, coins and mostly **bank money** (accounts).
- **Commercial banks**: take deposits (pay **interest**), make **loans** (charge higher interest) → margin.
- **Simple interest**: I = C · r · n; **compound**: Cₙ = C₀ · (1 + r)ⁿ. E.g. CHF 1000 at 2 % for 10 years → ≈ **CHF 1219**.
- **Swiss National Bank (SNB)**, independent: issues francs, runs **monetary policy** for **price stability**: cutting its **policy rate** boosts the economy; raising it fights inflation. It also acts on the **exchange rate** (strong franc → pricier exports).
- **Exchange rate**: the price of one currency in another (e.g. 1 EUR ≈ CHF 0.94).`),

c("ec-etat-impots", "Le rôle de l'État : impôts, budget, sécurité sociale", "The role of the State: taxes, budget, social security",
"role de l etat impots directs indirects tva impot sur le revenu progressif budget dette publique frein a l endettement assurances sociales avs trois piliers state taxes vat social security pensions",
`**Fonctions de l'État** : fournir des biens publics (justice, sécurité, routes, écoles), **redistribuer** les revenus, **réguler** l'économie.
**Impôts** :
- **directs** : sur le revenu et la fortune (personnes), sur le bénéfice (entreprises) ; perçus par Confédération, **cantons** et **communes** ; **progressifs** (le taux augmente avec le revenu) ;
- **indirects** : **TVA** (taux normal **8,1 %** en Suisse depuis 2024), droits de douane, taxes sur le tabac, l'essence.
**Budget** : recettes − dépenses = excédent ou **déficit** → dette publique. Suisse : **frein à l'endettement** (2003).
**Sécurité sociale** — **3 piliers** de la prévoyance vieillesse :
1. **AVS/AI** (État, obligatoire, répartition : les actifs paient les rentes actuelles) ;
2. **LPP** (caisse de pension de l'employeur, capitalisation) ;
3. épargne individuelle (3e pilier, avantages fiscaux).
Aussi : assurance chômage, assurance maladie obligatoire (LAMal), accidents.`,
`**Functions of the State**: provide public goods (justice, security, roads, schools), **redistribute** income, **regulate** the economy.
**Taxes**:
- **direct**: on income and wealth (people), on profit (companies); levied by the Confederation, **cantons** and **communes**; **progressive** (the rate rises with income);
- **indirect**: **VAT** (standard rate **8.1 %** in Switzerland since 2024), customs duties, taxes on tobacco, fuel.
**Budget**: revenue − spending = surplus or **deficit** → public debt. Switzerland: **debt brake** (2003).
**Social security** — the **3 pillars** of old-age provision:
1. **AHV/AVS** (state, compulsory, pay-as-you-go: today's workers fund today's pensions);
2. **BVG/LPP** (employer pension fund, funded);
3. private savings (3rd pillar, tax advantages).
Also: unemployment insurance, compulsory health insurance (LAMal), accident insurance.`),

c("ec-droit-bases", "Introduction au droit : sources, hiérarchie, branches", "Introduction to law: sources, hierarchy, branches",
"droit introduction sources du droit hierarchie des normes constitution loi ordonnance droit public droit prive code civil code des obligations code penal tribunaux law sources hierarchy civil code",
`**Droit** : ensemble des **règles obligatoires** d'une société, dont le respect est garanti par l'État (sanctions) — à la différence de la morale ou des usages.
**Hiérarchie des normes** (Suisse) : **Constitution fédérale** (1999) > **lois** fédérales > **ordonnances** > droit cantonal (constitution, lois) > communal. Le droit fédéral prime le droit cantonal.
**Sources** : lois écrites (principale), coutume, **jurisprudence** (décisions des tribunaux, Tribunal fédéral à Lausanne), doctrine.
**Branches** :
- **droit public** (relations avec l'État) : constitutionnel, administratif, **pénal** (Code pénal, CP), fiscal ;
- **droit privé** (entre particuliers) : **Code civil** (CC, 1907/1912 : personnes, famille, successions, biens) et **Code des obligations** (CO : contrats, sociétés).
**Séparation des pouvoirs** : législatif (Assemblée fédérale), exécutif (Conseil fédéral), judiciaire (tribunaux).`,
`**Law**: the **binding rules** of a society, enforced by the State (sanctions) — unlike morals or customs.
**Hierarchy of norms** (Switzerland): **Federal Constitution** (1999) > federal **acts** > **ordinances** > cantonal law (constitution, acts) > communal. Federal law overrides cantonal law.
**Sources**: written law (main), custom, **case law** (court decisions, Federal Supreme Court in Lausanne), legal writing.
**Branches**:
- **public law** (relations with the State): constitutional, administrative, **criminal** (Criminal Code), tax;
- **private law** (between individuals): **Civil Code** (CC, 1907/1912: persons, family, inheritance, property) and **Code of Obligations** (CO: contracts, companies).
**Separation of powers**: legislative (Federal Assembly), executive (Federal Council), judicial (courts).`),

c("ec-personnes-capacite", "Personnes, majorité et capacité civile", "Persons, majority and legal capacity",
"capacite civile majorite 18 ans mineur capacite de discernement personne physique personne morale jouissance des droits exercice des droits representant legal mineur contrat legal capacity minors age of majority",
`- **Personne physique** (être humain) et **personne morale** (association, société anonyme, fondation).
- **Jouissance des droits civils** : tout être humain, dès la naissance (avoir des droits).
- **Exercice des droits civils** (capacité d'agir seul) : être **majeur (18 ans)** et **capable de discernement** (art. 13 CC).
- **Mineurs capables de discernement** : peuvent s'engager avec le **consentement du représentant légal** (parents) ; ils peuvent seuls accepter des avantages gratuits, exercer des **droits strictement personnels** et disposer de leur **salaire / argent de poche** (« biens libres »).
- Un contrat important conclu par un mineur **sans accord des parents** n'est pas valable (les parents peuvent refuser de le ratifier).
- **Majorité religieuse** : 16 ans ; **responsabilité pénale** des mineurs dès 10 ans (droit pénal des mineurs, mesures éducatives).`,
`- **Natural person** (human being) and **legal person** (association, company, foundation).
- **Enjoyment of civil rights**: every human being, from birth (having rights).
- **Exercise of civil rights** (capacity to act alone): being **of age (18)** and **capable of judgement** (art. 13 Swiss Civil Code).
- **Minors capable of judgement** may commit with their **legal representative's consent** (parents); alone they may accept free benefits, exercise **strictly personal rights**, and use their **wages / pocket money**.
- An important contract signed by a minor **without the parents' consent** is not valid (the parents can refuse to ratify it).
- Religious majority: 16; **criminal responsibility** of minors from age 10 (juvenile criminal law, educational measures).`),

c("ec-contrats", "Les contrats (Code des obligations)", "Contracts (Code of Obligations)",
"contrat code des obligations conclusion du contrat offre acceptation forme vice du consentement erreur dol crainte contrat de vente contrat de bail contrat de travail obligations contract law offer acceptance",
`**Contrat** : accord de volontés entre deux parties (ou plus) qui crée des **obligations** (art. 1 CO).
**Conclusion** : une **offre** + une **acceptation** concordantes. Une vitrine avec prix est en principe une offre (art. 7 CO), un catalogue non.
**Forme** : en général **libre** (oral valable) ; parfois **écrite** (cautionnement, apprentissage) ou **authentique** chez le notaire (vente immobilière).
**Conditions de validité** : parties capables, contenu **licite** et non contraire aux mœurs, pas impossible ; consentement sans **vice** : **erreur** essentielle, **dol** (tromperie), **crainte fondée** (menace) → contrat annulable (délai 1 an).
**Contrats courants** : **vente** (chose contre prix), **bail** (location), **contrat de travail** (salaire contre travail, temps d'essai, résiliation), prêt, mandat.
**Inexécution** : le créancier peut exiger l'exécution, des dommages-intérêts, ou se départir du contrat.`,
`**Contract**: an agreement between two (or more) parties creating **obligations** (art. 1 CO).
**Formation**: matching **offer** + **acceptance**. A shop-window display with a price is in principle an offer (art. 7 CO), a catalogue is not.
**Form**: usually **free** (oral is valid); sometimes **written** (guarantee, apprenticeship) or **notarised** (real-estate sale).
**Validity**: capable parties, **lawful** content not against morals, not impossible; consent free of **defects**: fundamental **error**, **fraud** (deceit), **duress** (threat) → contract voidable (within 1 year).
**Common contracts**: **sale** (item for price), **lease** (rental), **employment** (wage for work, probation, termination), loan, mandate.
**Non-performance**: the creditor may demand performance, damages, or withdraw from the contract.`),

c("ec-institutions-suisses", "Institutions politiques suisses et droits populaires", "Swiss political institutions and popular rights",
"institutions politiques suisses conseil federal assemblee federale conseil national conseil des etats tribunal federal initiative populaire referendum 100000 50000 signatures double majorite peuple cantons swiss institutions direct democracy referendum initiative",
`**Pouvoirs fédéraux** :
- **Législatif** : **Assemblée fédérale** = **Conseil national** (200 membres, répartis selon la population) + **Conseil des États** (46 : 2 par canton, 1 par demi-canton). Les deux chambres ont les mêmes pouvoirs.
- **Exécutif** : **Conseil fédéral**, **7 membres** élus par l'Assemblée fédérale pour 4 ans, collégialité, président·e de la Confédération en tournus d'un an ; « formule magique ».
- **Judiciaire** : **Tribunal fédéral** (Lausanne).
**Droits populaires** :
- **Initiative populaire** : **100 000 signatures** en 18 mois pour proposer une **modification de la Constitution** → votation, il faut la **double majorité** (peuple **et** cantons).
- **Référendum facultatif** : **50 000 signatures** en 100 jours contre une **loi** → majorité du peuple.
- **Référendum obligatoire** : toute modification constitutionnelle → double majorité.
Droit de vote fédéral dès **18 ans** (Glaris : 16 ans au niveau cantonal).`,
`**Federal powers**:
- **Legislative**: **Federal Assembly** = **National Council** (200 members, by population) + **Council of States** (46: 2 per canton, 1 per half-canton). Both chambers have equal powers.
- **Executive**: **Federal Council**, **7 members** elected by the Federal Assembly for 4 years, collegial, a President of the Confederation rotating yearly; the "magic formula".
- **Judicial**: **Federal Supreme Court** (Lausanne).
**Popular rights**:
- **Popular initiative**: **100,000 signatures** in 18 months to propose a **constitutional amendment** → vote, needs a **double majority** (people **and** cantons).
- **Optional referendum**: **50,000 signatures** in 100 days against an **act** → majority of the people.
- **Mandatory referendum**: every constitutional change → double majority.
Federal voting age **18** (Glarus: 16 at cantonal level).`),

c("ec-budget-personnel", "Budget personnel, épargne et endettement", "Personal budget, saving and debt",
"budget personnel argent de poche epargne depenses fixes variables endettement credit a la consommation leasing dettes jeunes taux d interet personal budget saving debt",
`**Budget** : lister les **revenus** (argent de poche, petit job, salaire d'apprenti) et les **dépenses** : **fixes** (abonnement de téléphone, transports, assurances) et **variables** (sorties, vêtements, loisirs). Revenus − dépenses = épargne (ou déficit).
**Règle simple** (ex. 50/30/20) : 50 % besoins, 30 % envies, 20 % épargne.
**Épargne** : fonds d'urgence, projets ; intérêts composés → commencer tôt.
**Pièges de l'endettement** : achats à crédit, **leasing**, paiement fractionné (« achète maintenant, paie plus tard »), cartes de crédit : intérêts élevés (crédit à la consommation jusqu'à ≈ 10–12 %/an). Poursuites → inscription au registre, difficile de louer un appartement.
Conseils : payer comptant, comparer les prix, éviter les abonnements oubliés. Aide gratuite : Caritas, Dettes Conseils Suisse.`,
`**Budget**: list **income** (pocket money, a small job, apprentice wage) and **spending**: **fixed** (phone plan, transport, insurance) and **variable** (going out, clothes, hobbies). Income − spending = savings (or deficit).
**Simple rule** (e.g. 50/30/20): 50 % needs, 30 % wants, 20 % savings.
**Saving**: emergency fund, projects; compound interest → start early.
**Debt traps**: buying on credit, **leasing**, "buy now, pay later", credit cards: high interest (consumer credit up to ≈ 10–12 %/year). Debt collection → registry entry, hard to rent a flat.
Tips: pay cash, compare prices, avoid forgotten subscriptions. Free help in Switzerland: Caritas, Dettes Conseils Suisse.`),
];
