// Built-in lesson cards: Chemistry for GE 11.
const r = String.raw;
export const CHEM = [
{
  id: "ch-atome", s: "ch",
  t: { fr: "L'atome : protons, neutrons, électrons", en: "The atom: protons, neutrons, electrons" },
  kw: "atome atom proton neutron electron noyau nucleus numero atomique atomic number nombre de masse mass number z a charge",
  fr: r`- **Noyau** (au centre, presque toute la masse) : **protons** (charge +) et **neutrons** (neutres).
- **Électrons** (charge −) autour du noyau, en couches.
- **Numéro atomique** $Z$ = nombre de protons (définit l'élément). **Nombre de masse** $A$ = protons + neutrons.
- Atome **neutre** : autant d'électrons que de protons.
- Exemple : $^{12}_{6}\text{C}$ : 6 protons, $12 - 6 = 6$ neutrons, 6 électrons.`,
  en: r`- **Nucleus** (centre, almost all the mass): **protons** (+ charge) and **neutrons** (no charge).
- **Electrons** (− charge) around the nucleus, in shells.
- **Atomic number** $Z$ = number of protons (defines the element). **Mass number** $A$ = protons + neutrons.
- A **neutral** atom has as many electrons as protons.
- Example: $^{12}_{6}\text{C}$: 6 protons, $12 - 6 = 6$ neutrons, 6 electrons.`,
},
{
  id: "ch-isotopes", s: "ch",
  t: { fr: "Les isotopes", en: "Isotopes" },
  kw: "isotope isotopes neutrons meme element same element carbone 14 masse atomique moyenne",
  fr: r`Des **isotopes** sont des atomes du même élément (même nombre de **protons**) mais avec un nombre de **neutrons** différent.
- $^{12}\text{C}$ (6 neutrons) et $^{14}\text{C}$ (8 neutrons) : tous deux 6 protons.
- Ils ont les mêmes propriétés chimiques. La masse atomique du tableau est une moyenne des isotopes (C : 12,01).`,
  en: r`**Isotopes** are atoms of the same element (same number of **protons**) with a different number of **neutrons**.
- $^{12}\text{C}$ (6 neutrons) and $^{14}\text{C}$ (8 neutrons): both have 6 protons.
- They have the same chemical properties. The atomic mass in the table is an average of the isotopes (C: 12.01).`,
},
{
  id: "ch-couches", s: "ch",
  t: { fr: "Couches électroniques et électrons de valence", en: "Electron shells and valence electrons" },
  kw: "couches electroniques electron shells configuration valence electrons de valence octet regle de l octet bohr k l m",
  fr: r`Modèle simple (Bohr) : les électrons remplissent les couches dans l'ordre : **2** (K), puis **8** (L), puis **8** (M) pour les 20 premiers éléments.
- Na ($Z = 11$) : 2, 8, 1 → **1 électron de valence**.
- Cl ($Z = 17$) : 2, 8, 7 → 7 électrons de valence.
- Les électrons de **valence** (dernière couche) déterminent les réactions. **Règle de l'octet** : les atomes cherchent 8 électrons sur la dernière couche (2 pour H et He).`,
  en: r`Simple (Bohr) model: electrons fill the shells in order: **2** (K), then **8** (L), then **8** (M) for the first 20 elements.
- Na ($Z = 11$): 2, 8, 1 → **1 valence electron**.
- Cl ($Z = 17$): 2, 8, 7 → 7 valence electrons.
- **Valence** electrons (outer shell) decide how an atom reacts. **Octet rule**: atoms tend to get 8 electrons in their outer shell (2 for H and He).`,
},
{
  id: "ch-tableau", s: "ch",
  t: { fr: "Le tableau périodique", en: "The periodic table" },
  kw: "tableau periodique periodic table mendeleiev groupe periode group period colonne ligne famille element symbole",
  fr: r`- Les éléments sont rangés par **numéro atomique** $Z$ croissant.
- **Période** (ligne) = nombre de couches électroniques. Na est en période 3 → 3 couches.
- **Groupe** (colonne) = même nombre d'électrons de valence → propriétés chimiques semblables. Groupe 1 → 1 électron de valence ; groupe 17 → 7.
- À gauche : **métaux** ; à droite : **non-métaux** ; dernière colonne : **gaz nobles**.`,
  en: r`- Elements are ordered by increasing **atomic number** $Z$.
- **Period** (row) = number of electron shells. Na is in period 3 → 3 shells.
- **Group** (column) = same number of valence electrons → similar chemical properties. Group 1 → 1 valence electron; group 17 → 7.
- Left: **metals**; right: **non-metals**; last column: **noble gases**.`,
},
{
  id: "ch-familles", s: "ch",
  t: { fr: "Familles chimiques : alcalins, halogènes, gaz nobles", en: "Element families: alkali metals, halogens, noble gases" },
  kw: "familles chimiques alcalins alcalino-terreux halogenes gaz nobles gaz rares alkali metals halogens noble gases groupe 1 groupe 17 groupe 18 sodium chlore helium",
  fr: r`- **Métaux alcalins** (groupe 1 : Li, Na, K…) : 1 électron de valence, très réactifs (réagissent violemment avec l'eau), forment des ions $+1$.
- **Alcalino-terreux** (groupe 2 : Mg, Ca…) : 2 électrons de valence, ions $2+$.
- **Halogènes** (groupe 17 : F, Cl, Br, I) : 7 électrons de valence, très réactifs, forment des ions $-1$.
- **Gaz nobles** (groupe 18 : He, Ne, Ar…) : couche externe pleine → presque **inertes**.`,
  en: r`- **Alkali metals** (group 1: Li, Na, K…): 1 valence electron, very reactive (react violently with water), form $+1$ ions.
- **Alkaline earth metals** (group 2: Mg, Ca…): 2 valence electrons, $2+$ ions.
- **Halogens** (group 17: F, Cl, Br, I): 7 valence electrons, very reactive, form $-1$ ions.
- **Noble gases** (group 18: He, Ne, Ar…): full outer shell → almost **unreactive**.`,
},
{
  id: "ch-metaux", s: "ch",
  t: { fr: "Métaux et non-métaux", en: "Metals and non-metals" },
  kw: "metaux non-metaux metals non-metals metalloides conducteur conductor brillant malleable proprietes",
  fr: r`- **Métaux** (à gauche et au centre) : brillants, conducteurs de chaleur et d'électricité, malléables ; ils **perdent** des électrons → cations. Ex. Fe, Cu, Na, Al.
- **Non-métaux** (en haut à droite) : souvent gaz ou solides cassants, mauvais conducteurs ; ils **gagnent** ou partagent des électrons. Ex. O, N, Cl, S, C.
- **Métalloïdes** (sur l'« escalier ») : propriétés intermédiaires. Ex. Si.`,
  en: r`- **Metals** (left and centre): shiny, conduct heat and electricity, malleable; they **lose** electrons → cations. E.g. Fe, Cu, Na, Al.
- **Non-metals** (top right): often gases or brittle solids, poor conductors; they **gain** or share electrons. E.g. O, N, Cl, S, C.
- **Metalloids** (on the "staircase"): in between. E.g. Si.`,
},
{
  id: "ch-ions", s: "ch",
  t: { fr: "Les ions (cations et anions)", en: "Ions (cations and anions)" },
  kw: "ion ions cation anion charge perdre gagner electrons na+ cl- polyatomique sulfate nitrate carbonate hydroxyde",
  fr: r`Un **ion** est un atome (ou groupe d'atomes) qui a **perdu** ou **gagné** des électrons.
- **Cation** (+) : électrons perdus. $\text{Na} \to \text{Na}^+ + e^-$ (métaux).
- **Anion** (−) : électrons gagnés. $\text{Cl} + e^- \to \text{Cl}^-$ (non-métaux).
- Ions polyatomiques courants : hydroxyde $\text{OH}^-$, sulfate $\text{SO}_4^{2-}$, nitrate $\text{NO}_3^-$, carbonate $\text{CO}_3^{2-}$, ammonium $\text{NH}_4^+$.`,
  en: r`An **ion** is an atom (or group of atoms) that has **lost** or **gained** electrons.
- **Cation** (+): lost electrons. $\text{Na} \to \text{Na}^+ + e^-$ (metals).
- **Anion** (−): gained electrons. $\text{Cl} + e^- \to \text{Cl}^-$ (non-metals).
- Common polyatomic ions: hydroxide $\text{OH}^-$, sulfate $\text{SO}_4^{2-}$, nitrate $\text{NO}_3^-$, carbonate $\text{CO}_3^{2-}$, ammonium $\text{NH}_4^+$.`,
},
{
  id: "ch-liaison-ionique", s: "ch",
  t: { fr: "La liaison ionique", en: "Ionic bonding" },
  kw: "liaison ionique ionic bond bonding sel salt nacl metal non-metal transfert d electrons reseau cristallin formule ionique",
  fr: r`Entre un **métal** et un **non-métal** : le métal **donne** ses électrons de valence au non-métal → des ions de charges opposées s'attirent.
- $\text{Na}^+$ et $\text{Cl}^-$ → chlorure de sodium **NaCl** (sel de cuisine).
- Formule : les charges s'annulent : $\text{Mg}^{2+}$ et $\text{Cl}^-$ → $\text{MgCl}_2$ ; $\text{Al}^{3+}$ et $\text{O}^{2-}$ → $\text{Al}_2\text{O}_3$.
- Propriétés : solides cristallins, température de fusion élevée, conduisent le courant dissous ou fondus.`,
  en: r`Between a **metal** and a **non-metal**: the metal **gives** its valence electrons to the non-metal → oppositely charged ions attract.
- $\text{Na}^+$ and $\text{Cl}^-$ → sodium chloride **NaCl** (table salt).
- Formula: charges cancel out: $\text{Mg}^{2+}$ and $\text{Cl}^-$ → $\text{MgCl}_2$; $\text{Al}^{3+}$ and $\text{O}^{2-}$ → $\text{Al}_2\text{O}_3$.
- Properties: crystalline solids, high melting point, conduct electricity when dissolved or molten.`,
},
{
  id: "ch-liaison-covalente", s: "ch",
  t: { fr: "La liaison covalente et les formules de Lewis", en: "Covalent bonding and Lewis structures" },
  kw: "liaison covalente covalent bond molecule lewis doublet partage electrons non-metaux h2o co2 double liaison",
  fr: r`Entre **non-métaux** : les atomes **partagent** des paires d'électrons (doublets) pour compléter leur octet → **molécules**.
- $\text{H}_2$ : H–H ; eau $\text{H}_2\text{O}$ : H–O–H (O a 2 doublets libres).
- Liaison double : $\text{O}=\text{C}=\text{O}$ ($\text{CO}_2$) ; triple : $\text{N}\equiv\text{N}$.
- Nombre de liaisons habituel : H 1, O 2, N 3, C 4.`,
  en: r`Between **non-metals**: atoms **share** pairs of electrons to complete their octet → **molecules**.
- $\text{H}_2$: H–H; water $\text{H}_2\text{O}$: H–O–H (O has 2 lone pairs).
- Double bond: $\text{O}=\text{C}=\text{O}$ ($\text{CO}_2$); triple: $\text{N}\equiv\text{N}$.
- Usual number of bonds: H 1, O 2, N 3, C 4.`,
},
{
  id: "ch-liaison-metallique", s: "ch",
  t: { fr: "La liaison métallique", en: "Metallic bonding" },
  kw: "liaison metallique metallic bond electrons libres mer d electrons conducteur metal",
  fr: r`Dans un **métal**, les atomes perdent leurs électrons de valence, qui forment une « mer d'électrons » **libres** autour des ions positifs.
→ Explique la conduction électrique et thermique, l'éclat et la malléabilité des métaux.`,
  en: r`In a **metal**, atoms release their valence electrons, which form a "sea" of **free** electrons around the positive ions.
→ This explains why metals conduct electricity and heat, shine, and can be shaped.`,
},
{
  id: "ch-electronegativite", s: "ch",
  t: { fr: "Électronégativité et polarité", en: "Electronegativity and polarity" },
  kw: "electronegativite electronegativity polarite polarity polaire apolaire polar dipole liaison polaire eau",
  fr: r`L'**électronégativité** = la force avec laquelle un atome attire les électrons d'une liaison. Elle augmente vers le haut à droite du tableau (F est le plus électronégatif).
- Différence faible (< 0,5 env.) : covalente **apolaire** (H–H, C–H).
- Différence moyenne : covalente **polaire** (O–H dans l'eau : O un peu −, H un peu +).
- Grande différence (> 1,7 env.) : liaison plutôt **ionique** (NaCl).`,
  en: r`**Electronegativity** = how strongly an atom pulls the electrons of a bond. It increases towards the top right of the table (F is the most electronegative).
- Small difference (< ~0.5): **non-polar** covalent (H–H, C–H).
- Medium difference: **polar** covalent (O–H in water: O slightly −, H slightly +).
- Large difference (> ~1.7): mostly **ionic** (NaCl).`,
},
{
  id: "ch-formules", s: "ch",
  t: { fr: "Formules chimiques et indices", en: "Chemical formulas and subscripts" },
  kw: "formule chimique chemical formula indice subscript coefficient h2o co2 o2 molecule nombre d atomes",
  fr: r`- L'**indice** (en bas) = nombre d'atomes dans la molécule : $\text{H}_2\text{O}$ = 2 H + 1 O.
- Le **coefficient** (devant) = nombre de molécules : $3\,\text{H}_2\text{O}$ = 3 molécules = 6 H + 3 O.
- Parenthèses : $\text{Ca(OH)}_2$ = 1 Ca, 2 O, 2 H.
- Molécules diatomiques : $\text{H}_2, \text{O}_2, \text{N}_2, \text{Cl}_2, \text{F}_2, \text{Br}_2, \text{I}_2$.`,
  en: r`- The **subscript** (below) = number of atoms in the molecule: $\text{H}_2\text{O}$ = 2 H + 1 O.
- The **coefficient** (in front) = number of molecules: $3\,\text{H}_2\text{O}$ = 3 molecules = 6 H + 3 O.
- Brackets: $\text{Ca(OH)}_2$ = 1 Ca, 2 O, 2 H.
- Diatomic molecules: $\text{H}_2, \text{O}_2, \text{N}_2, \text{Cl}_2, \text{F}_2, \text{Br}_2, \text{I}_2$.`,
},
{
  id: "ch-equations", s: "ch",
  t: { fr: "Équilibrer une équation chimique", en: "Balancing a chemical equation" },
  kw: "equation chimique equilibrer balancing chemical equation reactifs produits coefficients reaction conservation atomes",
  fr: r`Réactifs → produits. Il doit y avoir **le même nombre d'atomes de chaque élément** des deux côtés. On change seulement les **coefficients**, jamais les indices.
1. $\text{H}_2 + \text{O}_2 \to \text{H}_2\text{O}$ : O pas équilibré (2 à gauche, 1 à droite).
2. $\text{H}_2 + \text{O}_2 \to 2\,\text{H}_2\text{O}$ : maintenant 4 H à droite.
3. $2\,\text{H}_2 + \text{O}_2 \to 2\,\text{H}_2\text{O}$ ✓ (4 H, 2 O de chaque côté)
Autre : $\text{CH}_4 + 2\,\text{O}_2 \to \text{CO}_2 + 2\,\text{H}_2\text{O}$.`,
  en: r`Reactants → products. There must be **the same number of atoms of each element** on both sides. Only change the **coefficients**, never the subscripts.
1. $\text{H}_2 + \text{O}_2 \to \text{H}_2\text{O}$: O is not balanced (2 left, 1 right).
2. $\text{H}_2 + \text{O}_2 \to 2\,\text{H}_2\text{O}$: now 4 H on the right.
3. $2\,\text{H}_2 + \text{O}_2 \to 2\,\text{H}_2\text{O}$ ✓ (4 H, 2 O on each side)
Another: $\text{CH}_4 + 2\,\text{O}_2 \to \text{CO}_2 + 2\,\text{H}_2\text{O}$.`,
},
{
  id: "ch-lavoisier", s: "ch",
  t: { fr: "Conservation de la masse (Lavoisier)", en: "Conservation of mass (Lavoisier)" },
  kw: "conservation de la masse lavoisier rien ne se perd conservation of mass reaction masse reactifs produits",
  fr: r`« Rien ne se perd, rien ne se crée, tout se transforme. » Dans une réaction chimique (en système fermé), la **masse totale des réactifs = masse totale des produits**, car les atomes sont seulement réarrangés.
Ex. 4 g d'hydrogène réagissent avec 32 g d'oxygène → 36 g d'eau.`,
  en: r`"Nothing is lost, nothing is created, everything is transformed." In a chemical reaction (closed system), **total mass of reactants = total mass of products**, because atoms are only rearranged.
E.g. 4 g of hydrogen react with 32 g of oxygen → 36 g of water.`,
},
{
  id: "ch-mole", s: "ch",
  t: { fr: "La mole et le nombre d'Avogadro", en: "The mole and Avogadro's number" },
  kw: "mole moles quantite de matiere amount of substance avogadro na 6.022 10^23 n=m/m particules",
  fr: r`La **mole** est l'unité de quantité de matière (symbole mol). 1 mol = $N_A \approx 6{,}022 \cdot 10^{23}$ particules (nombre d'**Avogadro**).
- $n = \dfrac{m}{M}$ ($n$ en mol, $m$ en g, $M$ masse molaire en g/mol)
- $N = n \cdot N_A$ (nombre de particules)
- Ex. 36 g d'eau ($M = 18$ g/mol) : $n = \dfrac{36}{18} = 2$ mol, soit $2 \cdot 6{,}022 \cdot 10^{23} \approx 1{,}2 \cdot 10^{24}$ molécules.`,
  en: r`The **mole** is the unit of amount of substance (symbol mol). 1 mol = $N_A \approx 6.022 \cdot 10^{23}$ particles (**Avogadro**'s number).
- $n = \dfrac{m}{M}$ ($n$ in mol, $m$ in g, $M$ molar mass in g/mol)
- $N = n \cdot N_A$ (number of particles)
- E.g. 36 g of water ($M = 18$ g/mol): $n = \dfrac{36}{18} = 2$ mol, i.e. $2 \cdot 6.022 \cdot 10^{23} \approx 1.2 \cdot 10^{24}$ molecules.`,
},
{
  id: "ch-masse-molaire", s: "ch",
  t: { fr: "Masse molaire", en: "Molar mass" },
  kw: "masse molaire molar mass g/mol calculer masse atomique h2o co2 nacl",
  fr: r`La **masse molaire** $M$ d'une molécule = somme des masses atomiques (tableau périodique), en g/mol.
- $\text{H}_2\text{O}$ : $2 \cdot 1 + 16 = 18$ g/mol
- $\text{CO}_2$ : $12 + 2 \cdot 16 = 44$ g/mol
- $\text{NaCl}$ : $23 + 35{,}5 = 58{,}5$ g/mol`,
  en: r`The **molar mass** $M$ of a molecule = sum of the atomic masses (periodic table), in g/mol.
- $\text{H}_2\text{O}$: $2 \cdot 1 + 16 = 18$ g/mol
- $\text{CO}_2$: $12 + 2 \cdot 16 = 44$ g/mol
- $\text{NaCl}$: $23 + 35.5 = 58.5$ g/mol`,
},
{
  id: "ch-concentration", s: "ch",
  t: { fr: "Concentration d'une solution", en: "Concentration of a solution" },
  kw: "concentration molaire massique solution solute solvant dilution mol/l c=n/v",
  fr: r`- **Concentration molaire** : $c = \dfrac{n}{V}$ en mol/L. 0,5 mol de sel dans 2 L : $c = 0{,}25$ mol/L.
- **Concentration massique** : $\dfrac{m}{V}$ en g/L.
- **Dilution** : la quantité de soluté ne change pas : $c_1 V_1 = c_2 V_2$.
- Soluté = ce qu'on dissout ; solvant = le liquide (souvent l'eau).`,
  en: r`- **Molar concentration**: $c = \dfrac{n}{V}$ in mol/L. 0.5 mol of salt in 2 L: $c = 0.25$ mol/L.
- **Mass concentration**: $\dfrac{m}{V}$ in g/L.
- **Dilution**: the amount of solute stays the same: $c_1 V_1 = c_2 V_2$.
- Solute = what is dissolved; solvent = the liquid (often water).`,
},
{
  id: "ch-acides-bases", s: "ch",
  t: { fr: "Acides et bases", en: "Acids and bases" },
  kw: "acide acides base bases basique acid alkaline bronsted h+ oh- proton hcl naoh",
  fr: r`- **Acide** (Brønsted) : donne un ion $\text{H}^+$ (proton). Ex. acide chlorhydrique $\text{HCl}$, acide sulfurique $\text{H}_2\text{SO}_4$, vinaigre, citron.
- **Base** : accepte un $\text{H}^+$ ; en solution, elle donne des ions hydroxyde $\text{OH}^-$. Ex. soude $\text{NaOH}$, ammoniac $\text{NH}_3$, savon.
- Dans l'eau : $\text{HCl} \to \text{H}^+ + \text{Cl}^-$ (en fait $\text{H}_3\text{O}^+$) ; $\text{NaOH} \to \text{Na}^+ + \text{OH}^-$.`,
  en: r`- **Acid** (Brønsted): gives away an $\text{H}^+$ ion (proton). E.g. hydrochloric acid $\text{HCl}$, sulfuric acid $\text{H}_2\text{SO}_4$, vinegar, lemon.
- **Base**: accepts an $\text{H}^+$; in water it gives hydroxide ions $\text{OH}^-$. E.g. sodium hydroxide $\text{NaOH}$, ammonia $\text{NH}_3$, soap.
- In water: $\text{HCl} \to \text{H}^+ + \text{Cl}^-$ (really $\text{H}_3\text{O}^+$); $\text{NaOH} \to \text{Na}^+ + \text{OH}^-$.`,
},
{
  id: "ch-ph", s: "ch",
  t: { fr: "Le pH", en: "pH" },
  kw: "ph echelle scale acide neutre basique acidic neutral alkaline 7 14",
  fr: r`Échelle de **0 à 14** (dans l'eau, à 25 °C).
- **pH < 7** : acide (plus il est petit, plus c'est acide). Citron ≈ 2.
- **pH = 7** : neutre (eau pure).
- **pH > 7** : basique. Savon ≈ 10, soude ≈ 14.
Une unité de pH en moins = 10 fois plus d'ions $\text{H}^+$.`,
  en: r`Scale from **0 to 14** (in water, at 25 °C).
- **pH < 7**: acidic (the lower, the more acidic). Lemon ≈ 2.
- **pH = 7**: neutral (pure water).
- **pH > 7**: basic (alkaline). Soap ≈ 10, sodium hydroxide ≈ 14.
One pH unit lower = 10 times more $\text{H}^+$ ions.`,
},
{
  id: "ch-neutralisation", s: "ch",
  t: { fr: "La neutralisation", en: "Neutralisation" },
  kw: "neutralisation neutralization acide base sel eau salt water titrage",
  fr: r`**Acide + base → sel + eau.**
- $\text{HCl} + \text{NaOH} \to \text{NaCl} + \text{H}_2\text{O}$
- Au fond : $\text{H}^+ + \text{OH}^- \to \text{H}_2\text{O}$.
- Avec les bonnes quantités, la solution devient neutre (pH 7). Un **indicateur** montre le moment où c'est neutre (titrage).`,
  en: r`**Acid + base → salt + water.**
- $\text{HCl} + \text{NaOH} \to \text{NaCl} + \text{H}_2\text{O}$
- What really happens: $\text{H}^+ + \text{OH}^- \to \text{H}_2\text{O}$.
- With the right amounts the solution becomes neutral (pH 7). An **indicator** shows when it is neutral (titration).`,
},
{
  id: "ch-indicateurs", s: "ch",
  t: { fr: "Les indicateurs colorés", en: "Indicators" },
  kw: "indicateur colore indicator tournesol litmus phenolphtaleine bbt bleu de bromothymol papier ph couleur",
  fr: r`Un **indicateur** change de couleur selon le pH.
- **Tournesol** : rouge en milieu acide, bleu en milieu basique.
- **Phénolphtaléine** : incolore en acide et neutre, rose en basique (pH > env. 8,2).
- **Bleu de bromothymol (BBT)** : jaune (acide), vert (neutre), bleu (basique).
- **Papier pH** universel : couleur → valeur approximative du pH.`,
  en: r`An **indicator** changes colour depending on pH.
- **Litmus**: red in acid, blue in base.
- **Phenolphthalein**: colourless in acid and neutral, pink in base (pH > about 8.2).
- **Bromothymol blue**: yellow (acid), green (neutral), blue (base).
- Universal **pH paper**: colour → approximate pH.`,
},
{
  id: "ch-etats", s: "ch",
  t: { fr: "États de la matière et changements d'état", en: "States of matter and changes of state" },
  kw: "etats de la matiere solide liquide gaz states of matter fusion solidification vaporisation condensation sublimation changement d etat",
  fr: r`- **Solide** (forme propre), **liquide** (prend la forme du récipient), **gaz** (occupe tout l'espace).
- Fusion : solide → liquide ; solidification : liquide → solide ; vaporisation : liquide → gaz ; liquéfaction (condensation) : gaz → liquide ; sublimation : solide → gaz ; condensation solide (déposition) : gaz → solide.
- Eau pure : fusion à 0 °C, ébullition à 100 °C (à pression normale). Pendant un changement d'état d'un corps pur, la température reste constante.`,
  en: r`- **Solid** (own shape), **liquid** (takes the container's shape), **gas** (fills all the space).
- Melting: solid → liquid; freezing: liquid → solid; evaporation/boiling: liquid → gas; condensation: gas → liquid; sublimation: solid → gas; deposition: gas → solid.
- Pure water: melts at 0 °C, boils at 100 °C (normal pressure). During a change of state of a pure substance the temperature stays constant.`,
},
{
  id: "ch-melanges", s: "ch",
  t: { fr: "Corps purs, mélanges et techniques de séparation", en: "Pure substances, mixtures and separation" },
  kw: "corps pur melange homogene heterogene mixture pure substance separation filtration decantation distillation evaporation chromatographie",
  fr: r`- **Corps pur** : une seule substance (eau distillée). **Mélange** : plusieurs substances.
- **Homogène** : on ne distingue pas les constituants (eau salée). **Hétérogène** : on les distingue (eau + sable).
- Séparation : **décantation** et **filtration** (solide non dissous), **évaporation** (récupérer le sel dissous), **distillation** (séparer des liquides par leur température d'ébullition), **chromatographie** (colorants).`,
  en: r`- **Pure substance**: only one substance (distilled water). **Mixture**: several substances.
- **Homogeneous**: you can't see the parts (salt water). **Heterogeneous**: you can (water + sand).
- Separation: **decanting** and **filtration** (undissolved solid), **evaporation** (get dissolved salt back), **distillation** (separate liquids by boiling point), **chromatography** (dyes).`,
},
{
  id: "ch-types-reactions", s: "ch",
  t: { fr: "Types de réactions chimiques", en: "Types of chemical reactions" },
  kw: "types de reactions reaction chimique combustion synthese decomposition oxydation precipitation chemical reaction types exothermique endothermique",
  fr: r`- **Synthèse** : A + B → AB : $2\,\text{Na} + \text{Cl}_2 \to 2\,\text{NaCl}$
- **Décomposition** : AB → A + B : $2\,\text{H}_2\text{O} \to 2\,\text{H}_2 + \text{O}_2$ (électrolyse)
- **Combustion** : avec le dioxygène : $\text{C} + \text{O}_2 \to \text{CO}_2$ ; méthane : $\text{CH}_4 + 2\,\text{O}_2 \to \text{CO}_2 + 2\,\text{H}_2\text{O}$
- **Acide-base** (neutralisation) et **précipitation** (un solide se forme).
- **Exothermique** : libère de la chaleur ; **endothermique** : en absorbe.
- Signes d'une réaction : gaz, changement de couleur, chaleur, précipité.`,
  en: r`- **Synthesis**: A + B → AB: $2\,\text{Na} + \text{Cl}_2 \to 2\,\text{NaCl}$
- **Decomposition**: AB → A + B: $2\,\text{H}_2\text{O} \to 2\,\text{H}_2 + \text{O}_2$ (electrolysis)
- **Combustion**: with oxygen: $\text{C} + \text{O}_2 \to \text{CO}_2$; methane: $\text{CH}_4 + 2\,\text{O}_2 \to \text{CO}_2 + 2\,\text{H}_2\text{O}$
- **Acid-base** (neutralisation) and **precipitation** (a solid forms).
- **Exothermic**: releases heat; **endothermic**: absorbs heat.
- Signs of a reaction: gas, colour change, heat, a precipitate.`,
},
{
  id: "ch-securite", s: "ch",
  t: { fr: "Sécurité au labo et pictogrammes", en: "Lab safety and hazard symbols" },
  kw: "securite laboratoire labo lab safety pictogrammes hazard symbols corrosif inflammable toxique lunettes blouse",
  fr: r`- Toujours : **lunettes**, blouse, cheveux attachés ; ne jamais goûter ni sentir directement.
- **Acide dilué** : verser l'acide dans l'eau, jamais l'inverse.
- Pictogrammes (losange rouge) : **corrosif** (ronge la peau/métal), **inflammable** (flamme), **toxique** (tête de mort), **comburant** (flamme sur un cercle), **danger pour l'environnement** (arbre et poisson), **irritant** (point d'exclamation).`,
  en: r`- Always: **goggles**, lab coat, hair tied back; never taste or sniff directly.
- **Diluting acid**: pour acid into water, never the other way round.
- Hazard symbols (red diamond): **corrosive** (eats skin/metal), **flammable** (flame), **toxic** (skull), **oxidising** (flame over a circle), **environmental hazard** (tree and fish), **irritant** (exclamation mark).`,
},
];
