// Physique 11e-M1. Source: programme de physique École Moser (maturité) / Collège de Genève (DF physique 1re-2e).
import { mk } from "./k.js";
const c = mk("ph");
export const PH = [
c("ph-unites-si", "Unités SI et grandeurs physiques", "SI units and physical quantities",
"unites si systeme international grandeurs metre kilogramme seconde ampere kelvin mole candela newton joule watt pascal units si",
`**7 unités de base SI** : mètre (m, longueur), kilogramme (kg, masse), seconde (s, temps), ampère (A, courant), kelvin (K, température), mole (mol, quantité de matière), candela (cd).
**Unités dérivées** : newton N = kg·m/s² (force) ; joule J = N·m (énergie) ; watt W = J/s (puissance) ; pascal Pa = N/m² (pression) ; hertz Hz = 1/s ; volt V = W/A ; ohm Ω = V/A.
**Préfixes** : G (10⁹), M (10⁶), k (10³), c (10⁻²), m (10⁻³), µ (10⁻⁶), n (10⁻⁹).
Toujours écrire **valeur + unité**, et vérifier l'**homogénéité** : les deux membres d'une formule ont la même unité.
T(K) = θ(°C) + 273,15.`,
`**7 SI base units**: metre (m, length), kilogram (kg, mass), second (s, time), ampere (A, current), kelvin (K, temperature), mole (mol, amount of substance), candela (cd).
**Derived units**: newton N = kg·m/s² (force); joule J = N·m (energy); watt W = J/s (power); pascal Pa = N/m² (pressure); hertz Hz = 1/s; volt V = W/A; ohm Ω = V/A.
**Prefixes**: G (10⁹), M (10⁶), k (10³), c (10⁻²), m (10⁻³), µ (10⁻⁶), n (10⁻⁹).
Always write **value + unit**, and check **dimensional consistency**: both sides of a formula must have the same unit.
T(K) = θ(°C) + 273.15.`),

c("ph-notation-scientifique", "Notation scientifique, conversions et chiffres significatifs", "Scientific notation, conversions and significant figures",
"notation scientifique puissances de dix conversion unites chiffres significatifs ordre de grandeur km/h m/s scientific notation significant figures conversion",
`**Notation scientifique** : a × 10ⁿ avec 1 ≤ a < 10 : 0,00045 m = 4,5·10⁻⁴ m ; 300 000 km/s = 3,0·10⁸ m/s.
**Conversions** : multiplier par des « 1 » : 72 km/h = 72 · 1000 m / 3600 s = **20 m/s** (÷ 3,6 ; inversement × 3,6).
1 L = 1 dm³ = 10⁻³ m³ ; 1 cm³ = 10⁻⁶ m³ ; 1 g/cm³ = 1000 kg/m³ ; 1 h = 3600 s.
**Chiffres significatifs** : tous les chiffres sauf les zéros de tête : 0,0450 → 3 c.s. Un résultat a autant de c.s. que la donnée la **moins précise** (× et ÷).
**Ordre de grandeur** : la puissance de 10 la plus proche — utile pour vérifier qu'un résultat est plausible.`,
`**Scientific notation**: a × 10ⁿ with 1 ≤ a < 10: 0.00045 m = 4.5·10⁻⁴ m; 300,000 km/s = 3.0·10⁸ m/s.
**Conversions**: multiply by "ones": 72 km/h = 72 · 1000 m / 3600 s = **20 m/s** (÷ 3.6; the other way × 3.6).
1 L = 1 dm³ = 10⁻³ m³; 1 cm³ = 10⁻⁶ m³; 1 g/cm³ = 1000 kg/m³; 1 h = 3600 s.
**Significant figures**: all digits except leading zeros: 0.0450 → 3 s.f. A result keeps as many s.f. as the **least precise** data (× and ÷).
**Order of magnitude**: the nearest power of 10 — useful to check a result is plausible.`),

c("ph-mru", "Mouvement rectiligne uniforme (MRU) et vitesse", "Uniform linear motion and speed",
"mru mouvement rectiligne uniforme vitesse moyenne v = d/t distance temps position x = x0 + vt uniform motion speed velocity",
`**Vitesse moyenne** : v = Δx / Δt (m/s).
**MRU** : vitesse **constante** → x(t) = x₀ + v·t.
- graphique x(t) : droite, **pente = v** ;
- graphique v(t) : horizontale ; **aire sous la courbe = distance**.
Ex. Un train roule à 90 km/h = 25 m/s pendant 2 min = 120 s : d = 25 · 120 = **3000 m**.
Rattrapage : deux mobiles se rencontrent quand x₁(t) = x₂(t) → résoudre l'équation en t.
Vitesse ≠ vitesse moyenne : la moyenne d'un aller à 60 km/h et d'un retour à 40 km/h vaut 48 km/h (pas 50 : on passe plus de temps lentement).`,
`**Average speed**: v = Δx / Δt (m/s).
**Uniform motion**: **constant** velocity → x(t) = x₀ + v·t.
- x(t) graph: straight line, **slope = v**;
- v(t) graph: horizontal; **area under the graph = distance**.
E.g. A train at 90 km/h = 25 m/s for 2 min = 120 s: d = 25 · 120 = **3000 m**.
Catch-up problems: two objects meet when x₁(t) = x₂(t) → solve for t.
Average speed of a trip at 60 km/h out and 40 km/h back is 48 km/h (not 50: more time is spent going slowly).`),

c("ph-mrua", "Mouvement uniformément accéléré (MRUA)", "Uniformly accelerated motion",
"mrua mouvement rectiligne uniformement accelere acceleration v = v0 + at x = x0 + v0t + 1/2 at2 v2 = v02 + 2ad freinage uniformly accelerated motion kinematics",
`**Accélération** : a = Δv / Δt (m/s²). MRUA : a constante.
- v(t) = v₀ + a·t
- x(t) = x₀ + v₀·t + ½·a·t²
- v² = v₀² + 2·a·Δx (sans le temps)
- Δx = (v₀ + v)/2 · t
Graphes : v(t) droite de **pente a** ; x(t) parabole ; aire sous v(t) = déplacement.
Ex. **Freinage** de 20 m/s à 0 avec a = −5 m/s² : t = 20/5 = **4 s** ; d = v₀²/(2|a|) = 400/10 = **40 m**.
Distance d'arrêt = distance de réaction (v · t_réaction) + distance de freinage.`,
`**Acceleration**: a = Δv / Δt (m/s²). Uniformly accelerated: a constant.
- v(t) = v₀ + a·t
- x(t) = x₀ + v₀·t + ½·a·t²
- v² = v₀² + 2·a·Δx (no time)
- Δx = (v₀ + v)/2 · t
Graphs: v(t) a line with **slope a**; x(t) a parabola; area under v(t) = displacement.
E.g. **Braking** from 20 m/s to 0 at a = −5 m/s²: t = 20/5 = **4 s**; d = v₀²/(2|a|) = 400/10 = **40 m**.
Stopping distance = reaction distance (v · reaction time) + braking distance.`),

c("ph-chute-libre", "Chute libre et lancer vertical", "Free fall and vertical throw",
"chute libre g 9.81 acceleration pesanteur lancer vertical hauteur maximale temps de chute free fall gravity vertical throw",
`Sans frottement de l'air, tous les corps tombent avec la même accélération **g ≈ 9,81 m/s²** (vers le bas), quelle que soit leur masse.
Axe vers le haut : a = −g ; v = v₀ − g·t ; y = y₀ + v₀·t − ½·g·t².
- **Lâché** d'une hauteur h : t = √(2h/g) ; vitesse à l'arrivée v = √(2gh).
  Ex. h = 20 m : t = √(40/9,81) ≈ **2,0 s** ; v ≈ **19,8 m/s**.
- **Lancé vers le haut** à v₀ : au sommet v = 0 → t_montée = v₀/g ; h_max = v₀²/(2g). Il retombe à la même vitesse (en valeur).
Lancer horizontal : mouvement horizontal **uniforme** + vertical en chute libre, indépendants.`,
`Without air resistance, all bodies fall with the same acceleration **g ≈ 9.81 m/s²** (downwards), whatever their mass.
Axis pointing up: a = −g; v = v₀ − g·t; y = y₀ + v₀·t − ½·g·t².
- **Dropped** from height h: t = √(2h/g); impact speed v = √(2gh).
  E.g. h = 20 m: t = √(40/9.81) ≈ **2.0 s**; v ≈ **19.8 m/s**.
- **Thrown up** at v₀: at the top v = 0 → rise time v₀/g; h_max = v₀²/(2g). It comes back down at the same speed.
Horizontal launch: **uniform** horizontal motion + free-fall vertical motion, independent of each other.`),

c("ph-forces", "Les forces : représentation et somme", "Forces: representation and resultant",
"force vecteur newton point d application direction sens intensite resultante somme des forces dynamometre forces vector resultant net force",
`Une **force** est une action qui peut déformer un objet ou modifier son mouvement. C'est un **vecteur** : point d'application, direction, sens, intensité (en **N**, mesurée au dynamomètre).
Forces usuelles : poids P, réaction normale N, frottement f, tension T (fil), force élastique (ressort), poussée d'Archimède.
**Résultante** = somme **vectorielle** : forces de même direction → on additionne/soustrait ; perpendiculaires → Pythagore : F = √(F₁² + F₂²).
Méthode : 1) isoler le système ; 2) faire le **bilan des forces** (diagramme) ; 3) choisir des axes ; 4) projeter.
Ex. 3 N vers l'est + 4 N vers le nord → résultante **5 N**.`,
`A **force** is an action that can deform an object or change its motion. It is a **vector**: point of application, line of action, direction, magnitude (in **N**, measured with a spring scale).
Common forces: weight W, normal force N, friction f, tension T (string), spring force, buoyancy.
**Resultant (net force)** = **vector** sum: same line → add/subtract; perpendicular → Pythagoras: F = √(F₁² + F₂²).
Method: 1) isolate the system; 2) draw a **free-body diagram**; 3) choose axes; 4) project.
E.g. 3 N east + 4 N north → resultant **5 N**.`),

c("ph-lois-newton", "Les trois lois de Newton", "Newton's three laws",
"lois de newton loi de newton newton law newton laws second law first law third law premiere loi inertie deuxieme loi f = ma principe fondamental troisieme loi action reaction newton laws inertia",
`1. **Principe d'inertie** : si la somme des forces est **nulle**, un corps reste au repos ou en **MRU** (et réciproquement).
2. **Principe fondamental** : **ΣF = m·a** (vecteurs). La force résultante a la direction de l'accélération.
   Ex. Pousser un chariot de 20 kg avec 50 N (frottements 10 N) : a = (50 − 10)/20 = **2 m/s²**.
3. **Action-réaction** : si A exerce F sur B, B exerce **−F** sur A (même intensité, sens opposé, **sur deux corps différents** — elles ne s'annulent pas).
   Ex. La Terre attire la pomme, la pomme attire la Terre avec la même force.
⚠️ Une vitesse constante **n'exige pas** de force (idée fausse d'Aristote).`,
`1. **Law of inertia**: if the net force is **zero**, a body stays at rest or in **uniform straight motion** (and vice versa).
2. **Fundamental law**: **ΣF = m·a** (vectors). The net force points in the direction of the acceleration.
   E.g. Pushing a 20 kg cart with 50 N (friction 10 N): a = (50 − 10)/20 = **2 m/s²**.
3. **Action–reaction**: if A exerts F on B, B exerts **−F** on A (same size, opposite direction, **on two different bodies** — they don't cancel).
   E.g. Earth pulls the apple, the apple pulls Earth with the same force.
⚠️ Constant velocity does **not** need a force (Aristotle's misconception).`),

c("ph-poids-masse", "Poids et masse, gravitation", "Weight and mass, gravitation",
"poids masse difference p = mg newton kilogramme gravitation universelle g lune intensite de pesanteur weight mass gravity",
`- **Masse** m (kg) : quantité de matière, **la même partout**.
- **Poids** P (N) : force d'attraction de l'astre : **P = m·g** ; g = 9,81 N/kg sur Terre, ≈ 1,6 N/kg sur la Lune.
  Ex. 60 kg → P ≈ 589 N sur Terre, ≈ 97 N sur la Lune (masse toujours 60 kg).
- **Gravitation universelle** : F = G·m₁·m₂ / d², G = 6,67·10⁻¹¹ N·m²/kg². Doubler la distance → force ÷ 4.
- g à la surface : g = G·M/R².
Le poids est vertical, vers le centre de la Terre, appliqué au **centre de gravité**.`,
`- **Mass** m (kg): amount of matter, **the same everywhere**.
- **Weight** W (N): the planet's pull: **W = m·g**; g = 9.81 N/kg on Earth, ≈ 1.6 N/kg on the Moon.
  E.g. 60 kg → W ≈ 589 N on Earth, ≈ 97 N on the Moon (mass still 60 kg).
- **Universal gravitation**: F = G·m₁·m₂ / d², G = 6.67·10⁻¹¹ N·m²/kg². Double the distance → force ÷ 4.
- Surface gravity: g = G·M/R².
Weight is vertical, toward Earth's centre, applied at the **centre of gravity**.`),

c("ph-frottement-plan-incline", "Frottement et plan incliné", "Friction and inclined plane",
"frottement coefficient de frottement mu statique cinetique plan incline composantes du poids mg sin mg cos friction inclined plane",
`**Frottement** (solide sur solide) : f = **µ·N** (N = réaction normale). Statique µₛ (empêche le démarrage) ≥ cinétique µ_c (pendant le glissement). Il s'oppose au mouvement (ou à sa tendance).
**Plan incliné** d'angle α : on décompose le poids :
- parallèle à la pente : **P∥ = m·g·sin α** (fait descendre) ;
- perpendiculaire : **P⊥ = m·g·cos α** → N = m·g·cos α.
Sans frottement : a = g·sin α. Avec frottement (descente) : a = g(sin α − µ cos α).
Ex. α = 30°, sans frottement : a = 9,81 · 0,5 ≈ **4,9 m/s²**.
Le bloc reste immobile si tan α ≤ µₛ.`,
`**Friction** (solid on solid): f = **µ·N** (N = normal force). Static µₛ (prevents starting) ≥ kinetic µₖ (while sliding). It opposes motion (or the tendency to move).
**Inclined plane** at angle α: split the weight:
- along the slope: **W∥ = m·g·sin α** (pulls it down);
- perpendicular: **W⊥ = m·g·cos α** → N = m·g·cos α.
Frictionless: a = g·sin α. With friction (sliding down): a = g(sin α − µ cos α).
E.g. α = 30°, frictionless: a = 9.81 · 0.5 ≈ **4.9 m/s²**.
The block stays put if tan α ≤ µₛ.`),

c("ph-ressort-hooke", "Loi de Hooke (ressorts)", "Hooke's law (springs)",
"loi de hooke ressort constante de raideur k allongement f = k x elastique energie elastique hooke law spring constant",
`**Loi de Hooke** : la force exercée par un ressort est proportionnelle à son allongement : **F = k·Δl** (k = constante de raideur, N/m).
Ex. Un ressort s'allonge de 5 cm sous 2 N : k = 2 / 0,05 = **40 N/m**. Avec 3 N : Δl = 3/40 = 7,5 cm.
Graphe F(Δl) : droite passant par l'origine, **pente k** (valable dans le domaine élastique).
Énergie élastique : E = ½·k·Δl².
Ressorts **en série** : 1/k = 1/k₁ + 1/k₂ (plus souple) ; **en parallèle** : k = k₁ + k₂ (plus raide).`,
`**Hooke's law**: a spring's force is proportional to its extension: **F = k·Δl** (k = spring constant, N/m).
E.g. A spring stretches 5 cm under 2 N: k = 2 / 0.05 = **40 N/m**. With 3 N: Δl = 3/40 = 7.5 cm.
F(Δl) graph: straight line through the origin, **slope k** (in the elastic range).
Elastic energy: E = ½·k·Δl².
Springs **in series**: 1/k = 1/k₁ + 1/k₂ (softer); **in parallel**: k = k₁ + k₂ (stiffer).`),

c("ph-masse-planetes", "Masse de la Terre / des planètes (et leur « poids »)", "Mass of the Earth / of planets (and their \"weight\")",
"masse de la terre poids de la terre combien pese la terre masse des planetes poids d une planete masse de la lune masse du soleil masse de mars jupiter planete astre g = g m / r2 5.97 10 24 kg weight of the earth mass of the earth how much does the earth weigh planet mass solar system attraction du soleil sur la terre",
`**Le « poids » d'une planète n'a pas de sens seul** : le poids est la force d'attraction d'un astre sur un **objet** (P = m·g). Pour la Terre elle-même, on calcule sa **masse**.
- **Masse de la Terre** : à la surface, m·g = G·m·M/R², donc **M = g·R² / G**. Avec g = 9,81 N/kg, R = 6,371·10⁶ m, G = 6,67·10⁻¹¹ N·m²/kg² : M ≈ **5,97·10²⁴ kg**.
- Autres astres (masse, g à la surface) : Lune **7,34·10²² kg** (1,62 N/kg) ; Mars **6,42·10²³ kg** (3,71) ; Jupiter **1,90·10²⁷ kg** (24,8) ; Soleil **1,99·10³⁰ kg** (274).
- **Force du Soleil sur la Terre** : F = G·M_S·M_T / d² avec d = 1,496·10¹¹ m → F ≈ **3,5·10²² N**. Terre–Lune (d = 3,84·10⁸ m) : F ≈ **2,0·10²⁰ N**.
- La force est la même sur les deux corps (action-réaction), mais la Terre, bien plus massive, accélère beaucoup moins.`,
`**A planet's "weight" isn't defined on its own**: weight is the pull of a body on an **object** (W = m·g). For the Earth itself we compute its **mass**.
- **Mass of the Earth**: at the surface m·g = G·m·M/R², so **M = g·R² / G**. With g = 9.81 N/kg, R = 6.371·10⁶ m, G = 6.67·10⁻¹¹ N·m²/kg²: M ≈ **5.97·10²⁴ kg**.
- Other bodies (mass, surface g): Moon **7.34·10²² kg** (1.62 N/kg); Mars **6.42·10²³ kg** (3.71); Jupiter **1.90·10²⁷ kg** (24.8); Sun **1.99·10³⁰ kg** (274).
- **Sun's pull on the Earth**: F = G·M_S·M_E / d² with d = 1.496·10¹¹ m → F ≈ **3.5·10²² N**. Earth–Moon (d = 3.84·10⁸ m): F ≈ **2.0·10²⁰ N**.
- The force is the same on both bodies (action–reaction), but the much heavier Earth accelerates far less.`,
[[`**g change avec l'altitude** : g(h) = G·M / (R + h)² (distance depuis le **centre**). À 400 km (station spatiale) : g ≈ **8,69 N/kg**, soit environ 89 % de g à la surface. Les astronautes « flottent » car ils sont en **chute libre**, pas parce qu'il n'y a plus de gravité.`,
`**g changes with altitude**: g(h) = G·M / (R + h)² (distance from the **centre**). At 400 km (space station): g ≈ **8.69 N/kg**, about 89% of surface g. Astronauts "float" because they are in **free fall**, not because gravity is gone.`]]),

c("ph-masse-volumique", "Masse volumique (densité)", "Density",
"masse volumique densite rho m/v kg/m3 g/cm3 flotte coule eau 1000 density mass volume",
`**Masse volumique** : **ρ = m / V** (kg/m³ ou g/cm³ ; 1 g/cm³ = 1000 kg/m³).
Valeurs : eau 1000 kg/m³ ; glace 920 ; huile ≈ 900 ; aluminium 2700 ; fer 7870 ; or 19 300 ; air ≈ 1,2.
Ex. Un cube de 2 cm de côté pèse 21,6 g : V = 8 cm³ → ρ = 2,7 g/cm³ → **aluminium**.
**Densité** d = ρ / ρ_eau (sans unité).
Un objet **flotte** dans un liquide si sa masse volumique (moyenne) est **inférieure** à celle du liquide (glace sur l'eau, bateau en acier creux).`,
`**Density**: **ρ = m / V** (kg/m³ or g/cm³; 1 g/cm³ = 1000 kg/m³).
Values: water 1000 kg/m³; ice 920; oil ≈ 900; aluminium 2700; iron 7870; gold 19,300; air ≈ 1.2.
E.g. A 2 cm cube has mass 21.6 g: V = 8 cm³ → ρ = 2.7 g/cm³ → **aluminium**.
**Relative density** d = ρ / ρ_water (no unit).
An object **floats** in a liquid if its (average) density is **less** than the liquid's (ice on water, a hollow steel ship).`),

c("ph-pression", "La pression (p = F/S)", "Pressure (p = F/A)",
"pression p = f/s pascal bar surface force pressante unite pression pressure pascal force area",
`**Pression** : force pressante perpendiculaire divisée par la surface : **p = F / S** (Pa = N/m²).
1 bar = 10⁵ Pa ; 1 hPa = 100 Pa ; 1 atm ≈ 1013 hPa.
Même force, surface plus petite → pression plus grande : couteau aiguisé, talons aiguilles ; surface plus grande → pression plus faible : skis, raquettes, chenilles.
Ex. Une personne de 600 N debout sur 0,04 m² : p = 600/0,04 = **15 000 Pa** ; sur des skis (0,3 m²) : 2000 Pa.
**Principe de Pascal** : dans un liquide, une variation de pression se transmet partout → **presse hydraulique** : F₂/S₂ = F₁/S₁ (petite force sur petit piston = grande force sur grand piston).`,
`**Pressure**: perpendicular force divided by area: **p = F / A** (Pa = N/m²).
1 bar = 10⁵ Pa; 1 hPa = 100 Pa; 1 atm ≈ 1013 hPa.
Same force on a smaller area → higher pressure: sharp knife, stiletto heels; larger area → lower pressure: skis, snowshoes, tank tracks.
E.g. A 600 N person standing on 0.04 m²: p = 600/0.04 = **15,000 Pa**; on skis (0.3 m²): 2000 Pa.
**Pascal's principle**: a pressure change in a liquid spreads everywhere → **hydraulic press**: F₂/A₂ = F₁/A₁ (small force on a small piston = big force on a big piston).`),

c("ph-pression-hydrostatique", "Pression hydrostatique et atmosphérique", "Hydrostatic and atmospheric pressure",
"pression hydrostatique profondeur p = rho g h vases communicants pression atmospherique barometre altitude plongee hydrostatic atmospheric pressure",
`**Pression dans un liquide** : p = p₀ + **ρ·g·h** (h = profondeur). Elle ne dépend **que de la profondeur** (pas de la forme du récipient).
Ex. Eau à 10 m : ρgh = 1000 · 9,81 · 10 ≈ **98 000 Pa ≈ 1 bar** en plus de la pression atmosphérique → ≈ 2 bar au total.
**Vases communicants** : un même liquide au repos atteint le même niveau dans toutes les branches.
**Pression atmosphérique** : poids de la colonne d'air ≈ **1013 hPa** au niveau de la mer ; elle **diminue avec l'altitude** (≈ −12 hPa par 100 m près du sol). Mesurée au **baromètre** (Torricelli : 760 mm de mercure).
Applications : paille, ventouse, eau qui bout à plus basse température en montagne.`,
`**Pressure in a liquid**: p = p₀ + **ρ·g·h** (h = depth). It depends **only on depth** (not on the container's shape).
E.g. Water at 10 m: ρgh = 1000 · 9.81 · 10 ≈ **98,000 Pa ≈ 1 bar** on top of atmospheric pressure → ≈ 2 bar in total.
**Communicating vessels**: one liquid at rest reaches the same level in every branch.
**Atmospheric pressure**: weight of the air column ≈ **1013 hPa** at sea level; it **decreases with altitude** (≈ −12 hPa per 100 m near the ground). Measured with a **barometer** (Torricelli: 760 mm of mercury).
Applications: drinking straw, suction cup, water boiling at a lower temperature in the mountains.`),

c("ph-archimede", "Poussée d'Archimède", "Archimedes' principle (buoyancy)",
"poussee d archimede flottaison fluide deplace volume immerge flotte coule buoyancy archimedes principle",
`Tout corps plongé dans un fluide subit une force **verticale vers le haut** égale au **poids du fluide déplacé** :
**F_A = ρ_fluide · V_immergé · g**.
- F_A > P → le corps **monte** (flotte) ; F_A = P → équilibre ; F_A < P → il **coule**.
- Un corps qui flotte s'enfonce jusqu'à ce que F_A = P : fraction immergée = ρ_corps / ρ_fluide (glace : 920/1000 → **92 %** sous l'eau, d'où les icebergs).
Ex. Une pierre de 0,5 L dans l'eau : F_A = 1000 · 0,0005 · 9,81 ≈ **4,9 N** ; elle « pèse » 4,9 N de moins.
Vaut aussi pour les gaz (montgolfière : air chaud moins dense).`,
`Any body immersed in a fluid feels an **upward** force equal to the **weight of the fluid displaced**:
**F_B = ρ_fluid · V_submerged · g**.
- F_B > W → the body **rises** (floats); F_B = W → balance; F_B < W → it **sinks**.
- A floating body sinks until F_B = W: submerged fraction = ρ_body / ρ_fluid (ice: 920/1000 → **92 %** under water, hence icebergs).
E.g. A 0.5 L stone in water: F_B = 1000 · 0.0005 · 9.81 ≈ **4.9 N**; it "weighs" 4.9 N less.
Works for gases too (hot-air balloon: hot air is less dense).`),

c("ph-travail-energie", "Travail, énergie cinétique et potentielle", "Work, kinetic and potential energy",
"travail w = f d cos energie cinetique 1/2 mv2 energie potentielle mgh joule theoreme energie cinetique work kinetic potential energy",
`**Travail** d'une force constante sur un déplacement d : **W = F·d·cos α** (J). Moteur si α < 90°, nul si α = 90° (ex. le poids lors d'un déplacement horizontal), résistant si α > 90° (frottement).
**Énergie cinétique** : **E_c = ½·m·v²**. Doubler la vitesse → E_c × 4 (d'où la distance de freinage × 4).
**Énergie potentielle de pesanteur** : **E_p = m·g·h** (h par rapport à un niveau choisi).
**Théorème de l'énergie cinétique** : ΔE_c = somme des travaux des forces.
Ex. Une voiture de 1000 kg à 20 m/s : E_c = ½ · 1000 · 400 = **200 kJ**. Monter 1 sac de 10 kg de 3 m : E_p = 10 · 9,81 · 3 ≈ **294 J**.`,
`**Work** by a constant force over a displacement d: **W = F·d·cos α** (J). Positive if α < 90°, zero at 90° (e.g. weight during horizontal motion), negative if α > 90° (friction).
**Kinetic energy**: **KE = ½·m·v²**. Double the speed → KE × 4 (so braking distance × 4).
**Gravitational potential energy**: **PE = m·g·h** (h from a chosen reference level).
**Work–energy theorem**: ΔKE = sum of the work done by all forces.
E.g. A 1000 kg car at 20 m/s: KE = ½ · 1000 · 400 = **200 kJ**. Lifting a 10 kg bag by 3 m: PE = 10 · 9.81 · 3 ≈ **294 J**.`),

c("ph-conservation-energie", "Conservation de l'énergie mécanique", "Conservation of mechanical energy",
"conservation energie mecanique em = ec + ep sans frottement vitesse en bas pendule toboggan energie dissipee chaleur conservation of energy mechanical",
`**Énergie mécanique** : E_m = E_c + E_p. **Sans frottement**, elle se **conserve** : ½mv₁² + mgh₁ = ½mv₂² + mgh₂.
→ La vitesse ne dépend que de la **hauteur descendue**, pas de la masse ni de la forme de la pente : **v = √(2g·Δh)** (départ arrêté).
Ex. Toboggan de 5 m : v = √(2 · 9,81 · 5) ≈ **9,9 m/s**.
**Avec frottements** : E_m diminue ; l'énergie « perdue » est transformée en **chaleur** : ΔE_m = W_frottement.
Principe général : l'énergie totale ne se crée ni ne se détruit, elle se **transforme** (chimique → électrique → lumineuse + thermique…).
Pendule : E_p max aux extrémités, E_c max au point le plus bas.`,
`**Mechanical energy**: E = KE + PE. **Without friction** it is **conserved**: ½mv₁² + mgh₁ = ½mv₂² + mgh₂.
→ Speed depends only on the **height dropped**, not on mass or the slope's shape: **v = √(2g·Δh)** (starting at rest).
E.g. A 5 m slide: v = √(2 · 9.81 · 5) ≈ **9.9 m/s**.
**With friction**: mechanical energy decreases; the "lost" energy becomes **heat**: ΔE = W_friction.
General principle: total energy is never created or destroyed, only **transformed** (chemical → electrical → light + heat…).
Pendulum: PE is max at the ends, KE max at the lowest point.`),

c("ph-puissance-rendement", "Puissance et rendement", "Power and efficiency",
"puissance p = e/t p = w/t watt kilowattheure kwh rendement eta energie utile power efficiency watt kwh",
`**Puissance** = énergie transférée par unité de temps : **P = E / t = W / t** (W = J/s). Aussi P = F·v.
**kWh** : énergie d'un appareil de 1 kW pendant 1 h = **3,6·10⁶ J** (unité des factures).
Ex. Bouilloire 2000 W pendant 3 min : E = 2000 · 180 = 360 kJ = **0,1 kWh**.
**Rendement** : **η = E_utile / E_reçue** (entre 0 et 1, ou en %). Toujours < 100 % (pertes, surtout en chaleur).
Ex. Moteur recevant 500 J et fournissant 400 J de travail : η = **80 %**.
Ordres de grandeur : LED ≈ 40 %, ampoule à incandescence ≈ 5 %, moteur électrique ≈ 90 %, moteur à essence ≈ 30 %.`,
`**Power** = energy transferred per unit time: **P = E / t = W / t** (W = J/s). Also P = F·v.
**kWh**: energy of a 1 kW device running for 1 h = **3.6·10⁶ J** (unit on electricity bills).
E.g. A 2000 W kettle for 3 min: E = 2000 · 180 = 360 kJ = **0.1 kWh**.
**Efficiency**: **η = useful energy / energy input** (0 to 1, or in %). Always < 100 % (losses, mostly as heat).
E.g. A motor taking in 500 J and doing 400 J of work: η = **80 %**.
Typical values: LED ≈ 40 %, incandescent bulb ≈ 5 %, electric motor ≈ 90 %, petrol engine ≈ 30 %.`),

c("ph-chaleur", "Chaleur, température et capacité thermique", "Heat, temperature and specific heat",
"chaleur temperature q = m c delta t capacite thermique massique chaleur specifique calorimetrie equilibre thermique conduction convection rayonnement heat specific heat capacity",
`- **Température** : agitation des particules (°C ou K). **Chaleur** Q : énergie transférée du chaud vers le froid (J).
- **Q = m·c·ΔT** ; c = capacité thermique massique (eau : **4180 J/(kg·K)**, très élevée ; fer ≈ 450 ; aluminium ≈ 900).
  Ex. Chauffer 2 kg d'eau de 20 °C à 100 °C : Q = 2 · 4180 · 80 ≈ **669 kJ**.
- **Calorimétrie** (mélange, sans pertes) : chaleur cédée = chaleur reçue → m₁c₁(T₁ − T_f) = m₂c₂(T_f − T₂).
  Ex. 1 kg d'eau à 80 °C + 1 kg à 20 °C → **50 °C**.
- Modes de transfert : **conduction** (contact, métaux), **convection** (mouvements d'un fluide), **rayonnement** (lumière, IR, même dans le vide).
- Dilatation : la plupart des corps se dilatent en chauffant (rails, ponts).`,
`- **Temperature**: particle agitation (°C or K). **Heat** Q: energy transferred from hot to cold (J).
- **Q = m·c·ΔT**; c = specific heat capacity (water: **4180 J/(kg·K)**, very high; iron ≈ 450; aluminium ≈ 900).
  E.g. Heating 2 kg of water from 20 °C to 100 °C: Q = 2 · 4180 · 80 ≈ **669 kJ**.
- **Calorimetry** (mixing, no losses): heat lost = heat gained → m₁c₁(T₁ − T_f) = m₂c₂(T_f − T₂).
  E.g. 1 kg of water at 80 °C + 1 kg at 20 °C → **50 °C**.
- Transfer modes: **conduction** (contact, metals), **convection** (fluid movement), **radiation** (light, IR, even through vacuum).
- Expansion: most materials expand when heated (rails, bridges).`),

c("ph-changements-etat", "Changements d'état et chaleur latente", "Changes of state and latent heat",
"changements d etat fusion solidification vaporisation condensation sublimation chaleur latente q = m l palier temperature changes of state latent heat",
`États : **solide, liquide, gaz**. Fusion (s→l), solidification (l→s), vaporisation (l→g), condensation/liquéfaction (g→l), sublimation (s→g), condensation solide (g→s).
Pendant un changement d'état d'un corps pur, la **température reste constante** (palier) : l'énergie sert à rompre/créer les liaisons.
**Q = m·L** (L = chaleur latente, J/kg) : eau **L_f = 334 kJ/kg** (fusion), **L_v = 2260 kJ/kg** (vaporisation).
Ex. Faire fondre 0,5 kg de glace à 0 °C : Q = 0,5 · 334 = **167 kJ**.
Fusion et vaporisation **absorbent** de la chaleur (la transpiration refroidit) ; solidification et condensation en **libèrent**.
La température d'ébullition dépend de la pression (≈ 85 °C au sommet du Mont-Blanc).`,
`States: **solid, liquid, gas**. Melting (s→l), freezing (l→s), vaporisation (l→g), condensation (g→l), sublimation (s→g), deposition (g→s).
During a change of state of a pure substance the **temperature stays constant** (plateau): the energy goes into breaking/forming bonds.
**Q = m·L** (L = latent heat, J/kg): water **L_f = 334 kJ/kg** (melting), **L_v = 2260 kJ/kg** (vaporisation).
E.g. Melting 0.5 kg of ice at 0 °C: Q = 0.5 · 334 = **167 kJ**.
Melting and evaporation **absorb** heat (sweating cools you); freezing and condensation **release** it.
Boiling point depends on pressure (≈ 85 °C on top of Mont Blanc).`),

c("ph-reflexion", "Lumière : propagation et réflexion", "Light: propagation and reflection",
"lumiere propagation rectiligne vitesse de la lumiere reflexion miroir plan angle d incidence angle de reflexion image virtuelle light reflection mirror",
`La lumière se propage **en ligne droite** dans un milieu homogène, à **c ≈ 3,0·10⁸ m/s** dans le vide (ombres, éclipses).
**Loi de la réflexion** : rayon incident, rayon réfléchi et normale sont dans un même plan ; **angle de réflexion = angle d'incidence** (mesurés par rapport à la **normale**).
**Miroir plan** : l'image est **virtuelle**, **symétrique** de l'objet par rapport au miroir, de même taille (droite/gauche inversées). Pour se voir en entier, il faut un miroir de la moitié de sa taille.
Réflexion **diffuse** (surface rugueuse → on voit les objets) vs **spéculaire** (miroir).
Couleurs : un objet rouge réfléchit le rouge et absorbe les autres couleurs.`,
`Light travels in **straight lines** in a uniform medium, at **c ≈ 3.0·10⁸ m/s** in vacuum (shadows, eclipses).
**Law of reflection**: incident ray, reflected ray and normal lie in one plane; **angle of reflection = angle of incidence** (both measured from the **normal**).
**Plane mirror**: the image is **virtual**, **symmetric** to the object across the mirror, same size (left/right swapped). To see yourself fully you need a mirror half your height.
**Diffuse** reflection (rough surface → we see objects) vs **specular** (mirror).
Colours: a red object reflects red and absorbs the other colours.`),

c("ph-refraction", "Réfraction et loi de Snell-Descartes", "Refraction and Snell's law",
"refraction loi de snell descartes indice de refraction n1 sin i1 = n2 sin i2 reflexion totale angle limite fibre optique refraction snell law refractive index",
`**Réfraction** : changement de direction de la lumière en changeant de milieu (paille « cassée » dans l'eau).
**Indice** n = c / v (vide 1 ; air ≈ 1,00 ; eau 1,33 ; verre ≈ 1,5 ; diamant 2,42).
**Loi de Snell-Descartes** : **n₁·sin i₁ = n₂·sin i₂** (angles par rapport à la normale).
- vers un milieu **plus réfringent** (n plus grand) : le rayon se **rapproche** de la normale ;
- vers un milieu moins réfringent : il s'en éloigne.
Ex. air → eau, i₁ = 45° : sin i₂ = sin 45°/1,33 ≈ 0,53 → **i₂ ≈ 32°**.
**Réflexion totale** (n₁ > n₂) si i₁ > angle limite : sin i_lim = n₂/n₁ (eau→air ≈ 48,8° ; verre→air ≈ 42°) → **fibres optiques**.
**Dispersion** : n dépend de la couleur → le prisme décompose la lumière blanche (arc-en-ciel).`,
`**Refraction**: light changes direction when it enters another medium ("bent" straw in water).
**Index** n = c / v (vacuum 1; air ≈ 1.00; water 1.33; glass ≈ 1.5; diamond 2.42).
**Snell's law**: **n₁·sin i₁ = n₂·sin i₂** (angles from the normal).
- into a **denser** medium (higher n): the ray bends **toward** the normal;
- into a less dense medium: away from it.
E.g. air → water, i₁ = 45°: sin i₂ = sin 45°/1.33 ≈ 0.53 → **i₂ ≈ 32°**.
**Total internal reflection** (n₁ > n₂) if i₁ > critical angle: sin i_c = n₂/n₁ (water→air ≈ 48.8°; glass→air ≈ 42°) → **optical fibres**.
**Dispersion**: n depends on colour → a prism splits white light (rainbow).`),

c("ph-lentilles", "Lentilles minces convergentes", "Thin converging lenses",
"lentille convergente divergente foyer distance focale vergence dioptrie construction rayons image reelle virtuelle loupe oeil 1/f lens focal length",
`**Lentille convergente** (bords minces) : les rayons parallèles à l'axe convergent au **foyer image F'** ; distance focale f (m) ; **vergence** C = 1/f (dioptries δ).
**Trois rayons de construction** : 1) parallèle à l'axe → passe par F' ; 2) passant par le centre O → non dévié ; 3) passant par F → ressort parallèle.
**Formule** : 1/f = 1/d_o + 1/d_i (distances positives pour image réelle) ; **grandissement** γ = −d_i/d_o.
Ex. f = 10 cm, objet à 30 cm : 1/d_i = 1/10 − 1/30 → d_i = **15 cm** ; image réelle, renversée, γ = −0,5.
- objet au-delà de F → image **réelle renversée** (projecteur, appareil photo, œil) ;
- objet entre F et la lentille → image **virtuelle droite agrandie** (**loupe**).
Lentille **divergente** (bords épais) : image toujours virtuelle, plus petite ; corrige la **myopie** (la convergente corrige l'hypermétropie).`,
`**Converging lens** (thin edges): rays parallel to the axis meet at the **image focus F'**; focal length f (m); **power** P = 1/f (dioptres).
**Three construction rays**: 1) parallel to the axis → through F'; 2) through the centre O → undeviated; 3) through F → exits parallel.
**Formula**: 1/f = 1/d_o + 1/d_i (distances positive for a real image); **magnification** m = −d_i/d_o.
E.g. f = 10 cm, object at 30 cm: 1/d_i = 1/10 − 1/30 → d_i = **15 cm**; real, inverted image, m = −0.5.
- object beyond F → **real inverted** image (projector, camera, eye);
- object between F and the lens → **virtual upright magnified** image (**magnifying glass**).
**Diverging** lens (thick edges): image always virtual and smaller; corrects **short-sightedness** (converging corrects long-sightedness).`),

c("ph-ondes-son", "Ondes et son", "Waves and sound",
"ondes onde periodique frequence periode longueur d onde v = lambda f son vitesse du son decibel echo ultrasons waves sound frequency wavelength",
`Une **onde** transporte de l'énergie **sans transport de matière**. Transversale (corde, lumière) ou longitudinale (son, ressort).
Grandeurs : **période** T (s), **fréquence** f = 1/T (Hz), **longueur d'onde** λ (m), célérité **v = λ·f**.
**Son** : onde mécanique de pression, a besoin d'un milieu (pas de son dans le vide). Vitesse ≈ **340 m/s** dans l'air, ≈ 1500 m/s dans l'eau, ≈ 5000 m/s dans l'acier.
Audible : 20 Hz – 20 kHz (infrasons en dessous, **ultrasons** au-dessus : échographie, sonar). Hauteur ↔ fréquence ; intensité ↔ amplitude (dB).
Ex. **Écho** reçu après 2 s : d = 340 · 2 / 2 = **340 m**. Orage : 3 s entre éclair et tonnerre ≈ 1 km.
La 440 Hz : λ = 340/440 ≈ **0,77 m**.`,
`A **wave** carries energy **without carrying matter**. Transverse (string, light) or longitudinal (sound, slinky).
Quantities: **period** T (s), **frequency** f = 1/T (Hz), **wavelength** λ (m), speed **v = λ·f**.
**Sound**: a mechanical pressure wave, needs a medium (no sound in vacuum). Speed ≈ **340 m/s** in air, ≈ 1500 m/s in water, ≈ 5000 m/s in steel.
Audible: 20 Hz – 20 kHz (infrasound below, **ultrasound** above: scans, sonar). Pitch ↔ frequency; loudness ↔ amplitude (dB).
E.g. **Echo** heard after 2 s: d = 340 · 2 / 2 = **340 m**. Storm: 3 s between lightning and thunder ≈ 1 km.
A at 440 Hz: λ = 340/440 ≈ **0.77 m**.`),

c("ph-electricite", "Électricité : courant, tension, loi d'Ohm", "Electricity: current, voltage, Ohm's law",
"electricite courant intensite ampere tension volt resistance ohm loi d ohm u = r i puissance electrique p = u i charge electricity current voltage resistance ohm law",
`- **Charge** q (coulomb C) ; électron : −1,6·10⁻¹⁹ C.
- **Intensité** I = q / t (A) : débit de charges ; mesurée par un **ampèremètre en série**.
- **Tension** U (V) : « différence de potentiel », énergie par charge ; mesurée par un **voltmètre en parallèle** (en dérivation).
- **Loi d'Ohm** (conducteur ohmique) : **U = R·I** (R en Ω).
  Ex. R = 100 Ω sous 12 V : I = 12/100 = **0,12 A**.
- **Puissance** : **P = U·I** = R·I² = U²/R ; énergie E = P·t.
  Ex. Appareil 230 V, 5 A → P = **1150 W**.
- Résistance d'un fil : R = ρ·L/S (plus long → plus résistant ; plus épais → moins).
Sécurité : le courant à travers le corps est dangereux dès ~30 mA (disjoncteur différentiel FI).`,
`- **Charge** q (coulomb C); electron: −1.6·10⁻¹⁹ C.
- **Current** I = q / t (A): flow of charge; measured with an **ammeter in series**.
- **Voltage** U (V): potential difference, energy per charge; measured with a **voltmeter in parallel**.
- **Ohm's law** (ohmic conductor): **U = R·I** (R in Ω).
  E.g. R = 100 Ω at 12 V: I = 12/100 = **0.12 A**.
- **Power**: **P = U·I** = R·I² = U²/R; energy E = P·t.
  E.g. A 230 V, 5 A appliance → P = **1150 W**.
- Wire resistance: R = ρ·L/A (longer → more resistance; thicker → less).
Safety: current through the body is dangerous from ~30 mA (residual-current breaker).`),

c("ph-circuits", "Circuits série et parallèle", "Series and parallel circuits",
"circuit serie parallele derivation resistance equivalente loi des noeuds loi des mailles kirchhoff ampoules series parallel circuits equivalent resistance",
`**En série** (une seule boucle) :
- même courant partout : I = I₁ = I₂ ;
- tensions s'additionnent : U = U₁ + U₂ (**loi des mailles**) ;
- **R_éq = R₁ + R₂**. Une ampoule grillée → tout s'éteint.
**En parallèle** (dérivation) :
- même tension aux bornes de chaque branche : U = U₁ = U₂ ;
- courants s'additionnent : I = I₁ + I₂ (**loi des nœuds**) ;
- **1/R_éq = 1/R₁ + 1/R₂** (R_éq plus petite que la plus petite). Installations domestiques en parallèle.
Ex. 6 Ω et 3 Ω : série → 9 Ω ; parallèle → 1/R = 1/6 + 1/3 = 1/2 → **2 Ω**. Sous 12 V en parallèle : I = 12/2 = **6 A** (2 A + 4 A).`,
`**Series** (single loop):
- same current everywhere: I = I₁ = I₂;
- voltages add: U = U₁ + U₂ (**loop rule**);
- **R_eq = R₁ + R₂**. One blown bulb → everything goes off.
**Parallel**:
- same voltage across each branch: U = U₁ = U₂;
- currents add: I = I₁ + I₂ (**junction rule**);
- **1/R_eq = 1/R₁ + 1/R₂** (R_eq smaller than the smallest). Home wiring is parallel.
E.g. 6 Ω and 3 Ω: series → 9 Ω; parallel → 1/R = 1/6 + 1/3 = 1/2 → **2 Ω**. At 12 V in parallel: I = 12/2 = **6 A** (2 A + 4 A).`),

c("ph-mouvement-circulaire", "Mouvement circulaire uniforme", "Uniform circular motion",
"mouvement circulaire uniforme periode frequence vitesse angulaire omega acceleration centripete v2/r force centripete satellite circular motion centripetal",
`Trajectoire circulaire à vitesse constante en valeur (mais **direction qui change** → il y a accélération).
- Période T, fréquence f = 1/T ; vitesse **v = 2πr / T** ; vitesse angulaire ω = 2π/T (rad/s), v = ω·r.
- **Accélération centripète** (vers le centre) : **a = v²/r** = ω²r.
- **Force centripète** nécessaire : F = m·v²/r (fournie par la tension d'un fil, le frottement des pneus, la gravitation…).
Ex. Voiture de 1000 kg à 20 m/s dans un virage de 50 m : F = 1000 · 400/50 = **8000 N** (frottement des pneus).
Satellite : gravitation = force centripète → v = √(GM/r).
Si la force disparaît, l'objet part en ligne droite (**tangente**), il n'est pas « éjecté vers l'extérieur ».`,
`Circular path at constant speed (but **changing direction** → there is an acceleration).
- Period T, frequency f = 1/T; speed **v = 2πr / T**; angular speed ω = 2π/T (rad/s), v = ω·r.
- **Centripetal acceleration** (toward the centre): **a = v²/r** = ω²r.
- Required **centripetal force**: F = m·v²/r (provided by string tension, tyre friction, gravity…).
E.g. A 1000 kg car at 20 m/s on a 50 m bend: F = 1000 · 400/50 = **8000 N** (tyre friction).
Satellite: gravity = centripetal force → v = √(GM/r).
If the force disappears, the object flies off in a straight line (**tangent**), not "outward".`),
];
