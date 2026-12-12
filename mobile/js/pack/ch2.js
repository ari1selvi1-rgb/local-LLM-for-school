// Chimie M1 (approfondissement). Source: programme de chimie École Moser (maturité) / Collège de Genève.
import { mk } from "./k.js";
const c = mk("ch");
export const CH2 = [
c("ch-lewis", "Formules de Lewis (structure électronique des molécules)", "Lewis structures",
"formule de lewis structure de lewis doublet liant non liant regle de l octet electrons de valence lewis structure dot diagram",
`1. Compter les **électrons de valence** de tous les atomes (± charge de l'ion) ; diviser par 2 = nombre de **doublets**.
2. Placer l'atome central (le moins électronégatif, jamais H) et relier par des liaisons simples.
3. Compléter les **octets** (H : 2 électrons) avec des doublets **non liants** ; s'il en manque, former des **doubles/triples liaisons**.
Ex. **H₂O** : 8 e⁻ = 4 doublets → O avec 2 liaisons O–H et **2 doublets non liants**. **CO₂** : 16 e⁻ → O=C=O. **N₂** : N≡N. **NH₃** : 3 liaisons + 1 doublet non liant sur N.
Nombre de liaisons habituel : H 1, O 2, N 3, C 4, halogènes 1.
**Charge formelle** = e⁻ de valence − (non liants + ½ liants) ; la meilleure structure minimise les charges.`,
`1. Count the **valence electrons** of all atoms (± ion charge); divide by 2 = number of **electron pairs**.
2. Place the central atom (least electronegative, never H) and join with single bonds.
3. Complete the **octets** (H: 2 electrons) with **lone pairs**; if short, make **double/triple bonds**.
E.g. **H₂O**: 8 e⁻ = 4 pairs → O with 2 O–H bonds and **2 lone pairs**. **CO₂**: 16 e⁻ → O=C=O. **N₂**: N≡N. **NH₃**: 3 bonds + 1 lone pair on N.
Usual bond counts: H 1, O 2, N 3, C 4, halogens 1.
**Formal charge** = valence e⁻ − (lone-pair e⁻ + ½ bonding e⁻); the best structure minimises charges.`),

c("ch-geometrie-molecules", "Géométrie des molécules (VSEPR)", "Molecular geometry (VSEPR)",
"geometrie des molecules vsepr gillespie tetraedrique pyramidale coudee lineaire trigonale angle 109.5 104.5 molecular shape geometry",
`**VSEPR** : les doublets (liants et non liants) autour de l'atome central se **repoussent** et s'éloignent au maximum.
| doublets autour du centre | dont non liants | géométrie | exemple | angle |
|---|---|---|---|---|
| 2 | 0 | linéaire | CO₂, BeCl₂ | 180° |
| 3 | 0 | triangulaire plane | BF₃, CH₂O | 120° |
| 4 | 0 | **tétraédrique** | CH₄ | 109,5° |
| 4 | 1 | **pyramidale** | NH₃ | ≈ 107° |
| 4 | 2 | **coudée** | H₂O | ≈ 104,5° |
Une double liaison compte comme **une** direction. Les doublets non liants repoussent plus fort → angles plus petits.`,
`**VSEPR**: electron pairs (bonding and lone) around the central atom **repel** and spread out as far as possible.
| pairs around centre | of which lone | shape | example | angle |
|---|---|---|---|---|
| 2 | 0 | linear | CO₂, BeCl₂ | 180° |
| 3 | 0 | trigonal planar | BF₃, CH₂O | 120° |
| 4 | 0 | **tetrahedral** | CH₄ | 109.5° |
| 4 | 1 | **trigonal pyramidal** | NH₃ | ≈ 107° |
| 4 | 2 | **bent** | H₂O | ≈ 104.5° |
A double bond counts as **one** direction. Lone pairs repel more → smaller angles.`),

c("ch-polarite-interactions", "Polarité et forces intermoléculaires", "Polarity and intermolecular forces",
"polarite molecule polaire apolaire dipole forces intermoleculaires van der waals london pont hydrogene liaison hydrogene solubilite point d ebullition polarity intermolecular forces hydrogen bond",
`**Liaison polaire** : différence d'électronégativité (ΔEN ≈ 0,4–1,7) → charges partielles δ+/δ−.
**Molécule polaire** = liaisons polaires **et** géométrie non symétrique : H₂O, NH₃, HCl polaires ; CO₂, CH₄, CCl₄ **apolaires** (dipôles qui s'annulent).
**Forces intermoléculaires** (de la plus faible à la plus forte) :
1. **London** (dipôles instantanés) : toutes les molécules ; augmentent avec la taille.
2. **Dipôle-dipôle** : molécules polaires.
3. **Ponts hydrogène** : H lié à **N, O ou F** + doublet d'un N/O/F voisin (eau, alcools, ADN).
Conséquences : l'eau bout à 100 °C (vs H₂S −60 °C) ; « **le semblable dissout le semblable** » : polaire dans polaire (sel, sucre dans l'eau), apolaire dans apolaire (huile dans l'essence).`,
`**Polar bond**: electronegativity difference (ΔEN ≈ 0.4–1.7) → partial charges δ+/δ−.
**Polar molecule** = polar bonds **and** an unsymmetrical shape: H₂O, NH₃, HCl are polar; CO₂, CH₄, CCl₄ are **non-polar** (dipoles cancel).
**Intermolecular forces** (weakest to strongest):
1. **London dispersion** (instantaneous dipoles): all molecules; grow with size.
2. **Dipole–dipole**: polar molecules.
3. **Hydrogen bonds**: H bonded to **N, O or F** + a lone pair on a nearby N/O/F (water, alcohols, DNA).
Consequences: water boils at 100 °C (vs H₂S −60 °C); "**like dissolves like**": polar in polar (salt, sugar in water), non-polar in non-polar (oil in petrol).`),

c("ch-nomenclature", "Nomenclature inorganique (noms des composés)", "Inorganic nomenclature (naming compounds)",
"nomenclature chimique nom des composes chlorure de sodium oxyde sulfate nitrate carbonate hydroxyde ions polyatomiques prefixes di tri naming compounds",
`**Composés ioniques** : anion « de » cation : NaCl = chlorure **de** sodium ; CaO = oxyde de calcium ; FeCl₃ = chlorure de fer(III).
Anions simples : -**ure** (Cl⁻ chlorure, S²⁻ sulfure), O²⁻ oxyde.
**Ions polyatomiques** à connaître : OH⁻ hydroxyde, NO₃⁻ nitrate, SO₄²⁻ sulfate, CO₃²⁻ carbonate, PO₄³⁻ phosphate, HCO₃⁻ hydrogénocarbonate, NH₄⁺ ammonium.
Formule : charges totales nulles → Ca²⁺ + 2 NO₃⁻ = **Ca(NO₃)₂** ; Al³⁺ + SO₄²⁻ → **Al₂(SO₄)₃**.
**Composés moléculaires** : préfixes mono, di, tri, tétra, penta : CO monoxyde de carbone, CO₂ dioxyde de carbone, N₂O₄ tétraoxyde de diazote, PCl₅ pentachlorure de phosphore.
Acides : HCl acide chlorhydrique, H₂SO₄ sulfurique, HNO₃ nitrique, H₃PO₄ phosphorique, CH₃COOH acétique.`,
`**Ionic compounds** (French order: anion "de" cation): NaCl = sodium chloride; CaO = calcium oxide; FeCl₃ = iron(III) chloride.
Simple anions: -**ide** (Cl⁻ chloride, S²⁻ sulfide), O²⁻ oxide.
**Polyatomic ions** to know: OH⁻ hydroxide, NO₃⁻ nitrate, SO₄²⁻ sulfate, CO₃²⁻ carbonate, PO₄³⁻ phosphate, HCO₃⁻ hydrogen carbonate, NH₄⁺ ammonium.
Formula: total charge zero → Ca²⁺ + 2 NO₃⁻ = **Ca(NO₃)₂**; Al³⁺ + SO₄²⁻ → **Al₂(SO₄)₃**.
**Molecular compounds**: prefixes mono, di, tri, tetra, penta: CO carbon monoxide, CO₂ carbon dioxide, N₂O₄ dinitrogen tetroxide, PCl₅ phosphorus pentachloride.
Acids: HCl hydrochloric, H₂SO₄ sulfuric, HNO₃ nitric, H₃PO₄ phosphoric, CH₃COOH acetic.`),

c("ch-stoechiometrie", "Stœchiométrie et réactif limitant", "Stoichiometry and limiting reagent",
"stoechiometrie calcul stoechiometrique reactif limitant reactif en exces rendement quantite de matiere coefficients masse produit stoichiometry limiting reactant yield",
`Les **coefficients** de l'équation équilibrée donnent les rapports de **moles** (pas de masses !).
**Méthode** : masse → moles (n = m/M) → rapport des coefficients → moles du produit → masse.
Ex. 2 H₂ + O₂ → 2 H₂O. Avec **4 g de H₂** (M = 2 g/mol) : n = 2 mol → n(H₂O) = 2 mol → m = 2 · 18 = **36 g** d'eau.
**Réactif limitant** : celui qui s'épuise en premier ; comparer n/coefficient pour chaque réactif — le plus petit est limitant.
Ex. 3 mol H₂ + 1 mol O₂ : H₂ → 3/2 = 1,5 ; O₂ → 1/1 = 1 → **O₂ limitant**, il se forme 2 mol d'eau, il reste 1 mol de H₂.
**Rendement** = quantité obtenue / quantité théorique × 100 %.`,
`The **coefficients** of the balanced equation give **mole** ratios (not mass ratios!).
**Method**: mass → moles (n = m/M) → coefficient ratio → moles of product → mass.
E.g. 2 H₂ + O₂ → 2 H₂O. With **4 g of H₂** (M = 2 g/mol): n = 2 mol → n(H₂O) = 2 mol → m = 2 · 18 = **36 g** of water.
**Limiting reagent**: the one used up first; compare n/coefficient for each reactant — the smallest is limiting.
E.g. 3 mol H₂ + 1 mol O₂: H₂ → 3/2 = 1.5; O₂ → 1/1 = 1 → **O₂ is limiting**, 2 mol of water form, 1 mol of H₂ is left over.
**Yield** = amount obtained / theoretical amount × 100 %.`),

c("ch-gaz-parfaits", "Loi des gaz parfaits et volume molaire", "Ideal gas law and molar volume",
"loi des gaz parfaits pv = nrt volume molaire 22.4 24 l/mol boyle mariotte charles gay lussac avogadro pression temperature kelvin ideal gas law molar volume",
`**pV = nRT** : p en Pa, V en m³, n en mol, T en **K**, R = 8,314 J/(mol·K).
**Volume molaire** (même pour tous les gaz, Avogadro) : **22,4 L/mol** à 0 °C et 1013 hPa ; ≈ **24 L/mol** à 20–25 °C.
Ex. 2 mol de CO₂ à 25 °C : V ≈ 2 · 24,5 ≈ **49 L**.
Lois particulières :
- Boyle-Mariotte (T constante) : p₁V₁ = p₂V₂ ;
- Charles / Gay-Lussac (p constante) : V/T = constante ;
- à V constant : p/T = constante (bombe aérosol au feu = danger).
⚠️ Toujours convertir les °C en kelvins (+273).`,
`**pV = nRT**: p in Pa, V in m³, n in mol, T in **K**, R = 8.314 J/(mol·K).
**Molar volume** (same for every gas, Avogadro): **22.4 L/mol** at 0 °C and 1013 hPa; ≈ **24 L/mol** at 20–25 °C.
E.g. 2 mol of CO₂ at 25 °C: V ≈ 2 · 24.5 ≈ **49 L**.
Special cases:
- Boyle (constant T): p₁V₁ = p₂V₂;
- Charles (constant p): V/T = constant;
- constant V: p/T = constant (aerosol can in a fire = danger).
⚠️ Always convert °C to kelvin (+273).`),

c("ch-dilution-titrage", "Dilution et titrage acide-base", "Dilution and acid–base titration",
"dilution c1v1 = c2v2 titrage dosage burette point d equivalence indicateur concentration inconnue dilution titration equivalence point",
`**Dilution** : la quantité de soluté ne change pas : **c₁·V₁ = c₂·V₂**.
Ex. Préparer 250 mL à 0,1 mol/L à partir d'une solution à 1 mol/L : V₁ = 0,1 · 250 / 1 = **25 mL** complétés à 250 mL. (Verser l'**acide dans l'eau**, jamais l'inverse.)
**Titrage** : on ajoute à la **burette** une solution de concentration connue jusqu'à l'**équivalence** (réactifs dans les proportions stœchiométriques), repérée par un **indicateur** ou un saut de pH.
À l'équivalence (acide monoprotique + base monobasique) : **c_a·V_a = c_b·V_b**.
Ex. 20 mL de HCl titrés par 15 mL de NaOH à 0,1 mol/L → c_a = 0,1 · 15/20 = **0,075 mol/L**.
Pour H₂SO₄ (diacide) : 2 n(H₂SO₄) = n(NaOH).`,
`**Dilution**: the amount of solute doesn't change: **c₁·V₁ = c₂·V₂**.
E.g. Making 250 mL at 0.1 mol/L from a 1 mol/L solution: V₁ = 0.1 · 250 / 1 = **25 mL** topped up to 250 mL. (Pour **acid into water**, never the reverse.)
**Titration**: a solution of known concentration is added from a **burette** until the **equivalence point** (reactants in stoichiometric ratio), shown by an **indicator** or a pH jump.
At equivalence (monoprotic acid + monobasic base): **c_a·V_a = c_b·V_b**.
E.g. 20 mL of HCl titrated by 15 mL of 0.1 mol/L NaOH → c_a = 0.1 · 15/20 = **0.075 mol/L**.
For H₂SO₄ (diprotic): 2 n(H₂SO₄) = n(NaOH).`),

c("ch-acides-faibles", "Acides forts, acides faibles, Ka et pKa", "Strong and weak acids, Ka and pKa",
"acide fort acide faible base faible ka pka couple acide base conjuguee bronsted ph acide faible equilibre strong weak acid pka conjugate",
`**Brønsted** : acide = donneur de H⁺, base = accepteur. **Couple acide/base conjuguée** : HA/A⁻ (CH₃COOH/CH₃COO⁻, NH₄⁺/NH₃, H₃O⁺/H₂O, H₂O/OH⁻).
- **Acide fort** : totalement dissocié (HCl, HNO₃, H₂SO₄) → **pH = −log c**. Ex. HCl 0,01 mol/L → pH = **2**.
- **Acide faible** : dissociation partielle, équilibre HA + H₂O ⇌ A⁻ + H₃O⁺ ; **Ka = [A⁻][H₃O⁺]/[HA]**, **pKa = −log Ka**. Plus le pKa est petit, plus l'acide est fort.
  pH ≈ ½(pKa − log c). Ex. acide acétique (pKa 4,75) à 0,1 mol/L : pH ≈ ½(4,75 + 1) ≈ **2,9**.
- pKa + pKb = 14 (à 25 °C) ; Kₑ = [H₃O⁺][OH⁻] = 10⁻¹⁴.
- **Tampon** : mélange HA + A⁻ ; pH = pKa + log([A⁻]/[HA]) (Henderson-Hasselbalch) ; résiste aux variations de pH (sang ≈ 7,4).`,
`**Brønsted**: acid = H⁺ donor, base = acceptor. **Conjugate pair**: HA/A⁻ (CH₃COOH/CH₃COO⁻, NH₄⁺/NH₃, H₃O⁺/H₂O, H₂O/OH⁻).
- **Strong acid**: fully dissociated (HCl, HNO₃, H₂SO₄) → **pH = −log c**. E.g. 0.01 mol/L HCl → pH = **2**.
- **Weak acid**: partial dissociation, equilibrium HA + H₂O ⇌ A⁻ + H₃O⁺; **Ka = [A⁻][H₃O⁺]/[HA]**, **pKa = −log Ka**. Smaller pKa = stronger acid.
  pH ≈ ½(pKa − log c). E.g. acetic acid (pKa 4.75) at 0.1 mol/L: pH ≈ ½(4.75 + 1) ≈ **2.9**.
- pKa + pKb = 14 (at 25 °C); Kw = [H₃O⁺][OH⁻] = 10⁻¹⁴.
- **Buffer**: HA + A⁻ mixture; pH = pKa + log([A⁻]/[HA]) (Henderson–Hasselbalch); resists pH changes (blood ≈ 7.4).`),

c("ch-precipitation", "Solubilité et réactions de précipitation", "Solubility and precipitation reactions",
"precipitation precipite solubilite sel insoluble chlorure d argent agcl equation ionique ions spectateurs test des ions precipitation solubility spectator ions",
`Un **précipité** est un solide **peu soluble** qui se forme en mélangeant deux solutions ioniques.
Règles utiles : sels de Na⁺, K⁺, NH₄⁺ et **nitrates** : solubles ; **AgCl**, BaSO₄, CaCO₃, la plupart des hydroxydes métalliques (Fe(OH)₃, Cu(OH)₂) : **insolubles**.
**Équation ionique nette** (sans ions spectateurs) :
AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq) → net : **Ag⁺ + Cl⁻ → AgCl(s)** (blanc). Na⁺ et NO₃⁻ sont **spectateurs**.
**Tests d'ions** : Cl⁻ → AgNO₃ (précipité blanc) ; SO₄²⁻ → BaCl₂ (blanc) ; Cu²⁺ → NaOH (bleu) ; Fe³⁺ → NaOH (rouille) ; CO₃²⁻ + acide → CO₂ (trouble l'eau de chaux).
Dureté de l'eau : calcaire CaCO₃ (tartre).`,
`A **precipitate** is a **poorly soluble** solid formed when two ionic solutions are mixed.
Useful rules: salts of Na⁺, K⁺, NH₄⁺ and **nitrates** are soluble; **AgCl**, BaSO₄, CaCO₃, most metal hydroxides (Fe(OH)₃, Cu(OH)₂) are **insoluble**.
**Net ionic equation** (no spectator ions):
AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq) → net: **Ag⁺ + Cl⁻ → AgCl(s)** (white). Na⁺ and NO₃⁻ are **spectators**.
**Ion tests**: Cl⁻ → AgNO₃ (white precipitate); SO₄²⁻ → BaCl₂ (white); Cu²⁺ → NaOH (blue); Fe³⁺ → NaOH (rust-brown); CO₃²⁻ + acid → CO₂ (turns limewater cloudy).
Water hardness: limescale CaCO₃.`),

c("ch-oxydoreduction", "Oxydoréduction (redox) et nombres d'oxydation", "Redox reactions and oxidation numbers",
"oxydoreduction redox oxydation reduction oxydant reducteur nombre d oxydation degre d oxydation transfert d electrons demi equation pile corrosion redox oxidation reduction oxidation number",
`**Oxydation** = **perte** d'électrons ; **réduction** = **gain** d'électrons (mnémo : « *l'oxydé perd* »). L'**oxydant** capte les e⁻ (il est réduit), le **réducteur** les cède (il est oxydé).
Ex. Zn + Cu²⁺ → Zn²⁺ + Cu : Zn → Zn²⁺ + 2e⁻ (oxydation) ; Cu²⁺ + 2e⁻ → Cu (réduction).
**Nombres d'oxydation (NO)** : corps simple 0 ; ion simple = sa charge ; O = −II (sauf peroxydes −I) ; H = +I (sauf hydrures) ; somme = charge totale.
Ex. dans KMnO₄ : +1 + x + 4(−2) = 0 → Mn = **+VII**. Le NO augmente → oxydation ; il diminue → réduction.
**Équilibrer** : demi-équations (O avec H₂O, H avec H⁺, charges avec e⁻), puis égaler les électrons.
Applications : **piles** (oxydation à l'anode −, réduction à la cathode +), électrolyse, **corrosion** (rouille), combustion, respiration.`,
`**Oxidation** = **loss** of electrons; **reduction** = **gain** of electrons ("OIL RIG"). The **oxidising agent** takes e⁻ (is reduced), the **reducing agent** gives them (is oxidised).
E.g. Zn + Cu²⁺ → Zn²⁺ + Cu: Zn → Zn²⁺ + 2e⁻ (oxidation); Cu²⁺ + 2e⁻ → Cu (reduction).
**Oxidation numbers**: element 0; simple ion = its charge; O = −II (except peroxides −I); H = +I (except hydrides); sum = overall charge.
E.g. in KMnO₄: +1 + x + 4(−2) = 0 → Mn = **+VII**. Number goes up → oxidation; down → reduction.
**Balancing**: half-equations (O with H₂O, H with H⁺, charge with e⁻), then match the electrons.
Applications: **batteries** (oxidation at the anode −, reduction at the cathode +), electrolysis, **corrosion** (rust), combustion, respiration.`),

c("ch-thermochimie", "Énergie des réactions : exo/endothermique, enthalpie, Hess", "Reaction energy: exo/endothermic, enthalpy, Hess",
"thermochimie enthalpie delta h exothermique endothermique energie de liaison loi de hess diagramme energetique energie d activation thermochemistry enthalpy hess law",
`- **Exothermique** : libère de la chaleur, **ΔH < 0** (combustion, neutralisation). **Endothermique** : absorbe, **ΔH > 0** (photosynthèse, dissolution de NH₄NO₃).
- Rompre une liaison **coûte** de l'énergie, en former une en **libère** : ΔH ≈ Σ E(liaisons rompues) − Σ E(liaisons formées).
  Ex. H₂ + Cl₂ → 2 HCl : (436 + 243) − 2·432 = **−185 kJ** (exothermique).
- **Loi de Hess** : ΔH ne dépend que des états initial et final → on peut additionner des équations (et leurs ΔH, en changeant le signe si on inverse).
- Avec enthalpies de formation : ΔH = Σ ΔH_f(produits) − Σ ΔH_f(réactifs).
- **Énergie d'activation** Eₐ : « bosse » à franchir pour que la réaction démarre (une allumette pour le bois).`,
`- **Exothermic**: releases heat, **ΔH < 0** (combustion, neutralisation). **Endothermic**: absorbs heat, **ΔH > 0** (photosynthesis, dissolving NH₄NO₃).
- Breaking a bond **costs** energy, forming one **releases** energy: ΔH ≈ Σ E(bonds broken) − Σ E(bonds formed).
  E.g. H₂ + Cl₂ → 2 HCl: (436 + 243) − 2·432 = **−185 kJ** (exothermic).
- **Hess's law**: ΔH depends only on initial and final states → equations (and their ΔH) can be added (change the sign if you reverse one).
- With enthalpies of formation: ΔH = Σ ΔH_f(products) − Σ ΔH_f(reactants).
- **Activation energy** Eₐ: the "hump" needed to start the reaction (a match for wood).`),

c("ch-cinetique", "Vitesse de réaction et catalyseurs", "Reaction rate and catalysts",
"cinetique chimique vitesse de reaction facteurs concentration temperature surface de contact catalyseur enzyme collisions reaction rate catalyst",
`**Théorie des collisions** : une réaction a lieu quand des particules se heurtent avec **assez d'énergie** (≥ Eₐ) et la bonne orientation.
La vitesse **augmente** avec :
- la **concentration** (ou la pression pour les gaz) → plus de chocs ;
- la **température** → chocs plus nombreux et plus énergétiques (règle approximative : +10 °C ≈ vitesse × 2) ;
- la **surface de contact** (poudre plutôt que bloc ; explosion de poussières) ;
- un **catalyseur** : abaisse l'énergie d'activation, n'est **pas consommé**, ne change ni ΔH ni l'équilibre (pot catalytique, **enzymes** en biologie).
Vitesse = variation de concentration / temps (mol/(L·s)) ; elle diminue au cours du temps car les réactifs s'épuisent.`,
`**Collision theory**: a reaction happens when particles collide with **enough energy** (≥ Eₐ) and the right orientation.
The rate **increases** with:
- **concentration** (or pressure for gases) → more collisions;
- **temperature** → more and harder collisions (rule of thumb: +10 °C ≈ rate × 2);
- **surface area** (powder rather than a lump; dust explosions);
- a **catalyst**: lowers the activation energy, is **not used up**, changes neither ΔH nor the equilibrium (catalytic converter, **enzymes** in biology).
Rate = change in concentration / time (mol/(L·s)); it slows down as reactants are used up.`),

c("ch-equilibre", "Équilibre chimique et principe de Le Chatelier", "Chemical equilibrium and Le Chatelier's principle",
"equilibre chimique reaction reversible constante d equilibre k le chatelier deplacement d equilibre haber ammoniac chemical equilibrium le chatelier",
`Réaction **réversible** : A + B ⇌ C + D. À l'**équilibre**, les vitesses directe et inverse sont égales ; les concentrations restent constantes (équilibre **dynamique**).
**Constante d'équilibre** : pour aA + bB ⇌ cC + dD, **K = [C]ᶜ[D]ᵈ / ([A]ᵃ[B]ᵇ)**. K ≫ 1 : produits favorisés ; K ≪ 1 : réactifs favorisés.
**Principe de Le Chatelier** : si on perturbe un équilibre, il se déplace pour **s'opposer** à la perturbation :
- ajouter un réactif → déplacement vers les produits ;
- augmenter la pression → vers le côté avec **moins de moles de gaz** ;
- augmenter T → dans le sens **endothermique** (K change).
Ex. Haber : N₂ + 3 H₂ ⇌ 2 NH₃, ΔH < 0 → haute pression favorable ; T modérée + catalyseur (compromis vitesse/rendement).`,
`**Reversible** reaction: A + B ⇌ C + D. At **equilibrium** the forward and reverse rates are equal; concentrations stay constant (**dynamic** equilibrium).
**Equilibrium constant**: for aA + bB ⇌ cC + dD, **K = [C]ᶜ[D]ᵈ / ([A]ᵃ[B]ᵇ)**. K ≫ 1: products favoured; K ≪ 1: reactants favoured.
**Le Chatelier's principle**: a disturbed equilibrium shifts to **counteract** the change:
- add a reactant → shift toward products;
- raise pressure → toward the side with **fewer moles of gas**;
- raise T → in the **endothermic** direction (K changes).
E.g. Haber: N₂ + 3 H₂ ⇌ 2 NH₃, ΔH < 0 → high pressure helps; moderate T + catalyst (rate/yield compromise).`),

c("ch-organique-hydrocarbures", "Chimie organique : alcanes, alcènes, nomenclature", "Organic chemistry: alkanes, alkenes, naming",
"chimie organique hydrocarbures alcanes alcenes alcynes methane ethane propane butane nomenclature iupac isomeres combustion addition organic chemistry alkanes alkenes",
`**Hydrocarbures** : C et H seulement. Préfixes : 1 **méth**, 2 **éth**, 3 **prop**, 4 **but**, 5 pent, 6 hex, 7 hept, 8 oct.
- **Alcanes** CₙH₂ₙ₊₂ (liaisons simples, « saturés ») : méthane CH₄, éthane C₂H₆, propane C₃H₈, butane C₄H₁₀. Réaction typique : **combustion** (CH₄ + 2 O₂ → CO₂ + 2 H₂O) et substitution.
- **Alcènes** CₙH₂ₙ (une **C=C**) : éthène (éthylène) C₂H₄ ; réaction d'**addition** (+ Br₂ décolore l'eau de brome ; + H₂) ; polymérisation → polyéthylène.
- **Alcynes** CₙH₂ₙ₋₂ (C≡C) : éthyne (acétylène).
**Nommer** : chaîne la plus longue → numéroter pour donner les plus petits numéros aux substituants/liaisons multiples : CH₃–CH(CH₃)–CH₃ = **2-méthylpropane** ; CH₂=CH–CH₂–CH₃ = **but-1-ène**.
**Isomères** : même formule brute, structure différente (butane / 2-méthylpropane).`,
`**Hydrocarbons**: only C and H. Prefixes: 1 **meth**, 2 **eth**, 3 **prop**, 4 **but**, 5 pent, 6 hex, 7 hept, 8 oct.
- **Alkanes** CₙH₂ₙ₊₂ (single bonds, "saturated"): methane CH₄, ethane C₂H₆, propane C₃H₈, butane C₄H₁₀. Typical reactions: **combustion** (CH₄ + 2 O₂ → CO₂ + 2 H₂O) and substitution.
- **Alkenes** CₙH₂ₙ (one **C=C**): ethene (ethylene) C₂H₄; **addition** reactions (+ Br₂ decolourises bromine water; + H₂); polymerisation → polyethylene.
- **Alkynes** CₙH₂ₙ₋₂ (C≡C): ethyne (acetylene).
**Naming**: longest chain → number to give the lowest numbers to substituents/multiple bonds: CH₃–CH(CH₃)–CH₃ = **2-methylpropane**; CH₂=CH–CH₂–CH₃ = **but-1-ene**.
**Isomers**: same molecular formula, different structure (butane / 2-methylpropane).`),

c("ch-groupes-fonctionnels", "Groupes fonctionnels organiques (alcool, acide, ester…)", "Organic functional groups (alcohol, acid, ester…)",
"groupes fonctionnels alcool ethanol aldehyde cetone acide carboxylique ester amine amide esterification polymere functional groups alcohol carboxylic acid ester",
`| famille | groupe | suffixe | exemple |
|---|---|---|---|
| **alcool** | –OH | -**ol** | éthanol CH₃CH₂OH |
| **aldéhyde** | –CHO | -**al** | éthanal CH₃CHO |
| **cétone** | C=O dans la chaîne | -**one** | propanone (acétone) CH₃COCH₃ |
| **acide carboxylique** | –COOH | acide …-**oïque** | acide éthanoïque (acétique) CH₃COOH |
| **ester** | –COO– | …-**oate** de …yle | éthanoate d'éthyle (odeur fruitée) |
| **amine** | –NH₂ | -**amine** | méthylamine CH₃NH₂ |
**Estérification** : acide + alcool ⇌ ester + eau (lente, réversible, catalysée par H⁺).
Oxydation des alcools : primaire → aldéhyde → acide ; secondaire → cétone.
Polymères : polyéthylène (addition), polyesters et polyamides/nylon (condensation).`,
`| family | group | suffix | example |
|---|---|---|---|
| **alcohol** | –OH | -**ol** | ethanol CH₃CH₂OH |
| **aldehyde** | –CHO | -**al** | ethanal CH₃CHO |
| **ketone** | C=O within the chain | -**one** | propanone (acetone) CH₃COCH₃ |
| **carboxylic acid** | –COOH | …-**oic acid** | ethanoic (acetic) acid CH₃COOH |
| **ester** | –COO– | …yl …-**oate** | ethyl ethanoate (fruity smell) |
| **amine** | –NH₂ | -**amine** | methylamine CH₃NH₂ |
**Esterification**: acid + alcohol ⇌ ester + water (slow, reversible, H⁺-catalysed).
Oxidising alcohols: primary → aldehyde → acid; secondary → ketone.
Polymers: polyethylene (addition), polyesters and polyamides/nylon (condensation).`),
];
