// Maths M1 niveau avancé (MA2), part 3: geometry, trigonometry, analytic geometry, vectors, counting, probability, statistics.
import { mk } from "./k.js";
const c = mk("ma"), r = String.raw;
export const MATHS_M1C = [
c("m1-angles-cercle", "Angles inscrits et angles au centre", "Inscribed angles and central angles",
"angle inscrit angle au centre arc cercle demi-cercle thales quadrilatere inscriptible inscribed angle central angle arc circle semicircle",
r`- **Angle au centre** : sommet au centre $O$. **Angle inscrit** : sommet sur le cercle.
- **Théorème** : un angle inscrit vaut **la moitié** de l'angle au centre qui intercepte le même arc.
- Deux angles inscrits interceptant le même arc sont **égaux**.
- **Cercle de Thalès** : un angle inscrit dans un demi-cercle est **droit** ($90°$).
- Quadrilatère inscrit dans un cercle : angles opposés **supplémentaires** (somme $180°$).
- Rappels : angles opposés par le sommet égaux ; droites parallèles coupées par une sécante → angles alternes-internes et correspondants égaux ; somme des angles d'un triangle $= 180°$, d'un polygone à $n$ côtés $= (n-2) \cdot 180°$.
Ex. angle au centre $110°$ → angle inscrit sur le même arc $55°$.`,
r`- **Central angle**: vertex at the centre $O$. **Inscribed angle**: vertex on the circle.
- **Theorem**: an inscribed angle is **half** the central angle on the same arc.
- Two inscribed angles on the same arc are **equal**.
- **Thales' circle**: an angle inscribed in a semicircle is a **right angle** ($90°$).
- Cyclic quadrilateral: opposite angles are **supplementary** (sum $180°$).
- Reminders: vertically opposite angles are equal; parallel lines cut by a transversal → alternate and corresponding angles are equal; angle sum of a triangle $= 180°$, of an $n$-sided polygon $= (n-2) \cdot 180°$.
E.g. central angle $110°$ → inscribed angle on the same arc $55°$.`),

c("m1-euclide-hauteur", "Théorèmes d'Euclide et de la hauteur", "Euclid's theorem (leg rule) and the altitude theorem",
"theoreme d euclide theoreme de la hauteur triangle rectangle projection cathete hypotenuse euclid theorem altitude theorem right triangle leg projection",
r`Triangle rectangle en $C$, hypoténuse $c$, hauteur $h$ issue de $C$ qui partage $c$ en $p$ (côté de $a$) et $q$ (côté de $b$), $p + q = c$.
- **Pythagore** : $a^2 + b^2 = c^2$
- **Euclide** (théorème de la cathète) : $a^2 = c \cdot p$ et $b^2 = c \cdot q$
- **Hauteur** : $h^2 = p \cdot q$
- Aire : $\frac{ab}{2} = \frac{ch}{2}$ donc $h = \frac{ab}{c}$.
Ex. $a = 6$, $b = 8$ → $c = 10$, $p = \frac{36}{10} = 3{,}6$, $q = 6{,}4$, $h = \sqrt{3{,}6 \cdot 6{,}4} = 4{,}8$ (et $\frac{6 \cdot 8}{10} = 4{,}8$ ✓).
Ces trois théorèmes se démontrent avec les triangles **semblables** formés par la hauteur.`,
r`Right triangle with the right angle at $C$, hypotenuse $c$, altitude $h$ from $C$ splitting $c$ into $p$ (next to $a$) and $q$ (next to $b$), $p + q = c$.
- **Pythagoras**: $a^2 + b^2 = c^2$
- **Euclid** (leg rule): $a^2 = c \cdot p$ and $b^2 = c \cdot q$
- **Altitude theorem**: $h^2 = p \cdot q$
- Area: $\frac{ab}{2} = \frac{ch}{2}$ so $h = \frac{ab}{c}$.
E.g. $a = 6$, $b = 8$ → $c = 10$, $p = \frac{36}{10} = 3.6$, $q = 6.4$, $h = \sqrt{3.6 \cdot 6.4} = 4.8$ (and $\frac{6 \cdot 8}{10} = 4.8$ ✓).
All three are proved with the **similar** triangles made by the altitude.`),

c("m1-droites-remarquables", "Droites remarquables du triangle", "Special lines of a triangle",
"droites remarquables mediatrice bissectrice mediane hauteur cercle circonscrit inscrit centre de gravite orthocentre perpendicular bisector angle bisector median altitude circumcircle incircle centroid orthocentre",
r`| Droite | Définition | Point de concours | Propriété |
|---|---|---|---|
| **Médiatrices** | perpendiculaires au milieu des côtés | centre du cercle **circonscrit** | à égale distance des 3 sommets |
| **Bissectrices** | coupent les angles en deux | centre du cercle **inscrit** | à égale distance des 3 côtés |
| **Médianes** | sommet → milieu du côté opposé | **centre de gravité** $G$ | $G$ est aux $\frac{2}{3}$ de chaque médiane depuis le sommet |
| **Hauteurs** | sommet ⊥ côté opposé | **orthocentre** $H$ | — |
Dans un triangle rectangle, le centre du cercle circonscrit est le **milieu de l'hypoténuse**.`,
r`| Line | Definition | Meeting point | Property |
|---|---|---|---|
| **Perpendicular bisectors** | perpendicular through the midpoint of each side | centre of the **circumcircle** | same distance from the 3 vertices |
| **Angle bisectors** | cut each angle in half | centre of the **incircle** | same distance from the 3 sides |
| **Medians** | vertex → midpoint of the opposite side | **centroid** $G$ | $G$ is $\frac{2}{3}$ of the way along each median from the vertex |
| **Altitudes** | from a vertex, perpendicular to the opposite side | **orthocentre** $H$ | — |
In a right triangle, the centre of the circumcircle is the **midpoint of the hypotenuse**.`),

c("m1-similitude", "Triangles semblables et rapport de similitude", "Similar triangles and scale factor",
"similitude triangles semblables rapport de similitude agrandissement reduction aire volume k2 k3 similar triangles scale factor enlargement area volume",
r`Deux triangles sont **semblables** s'ils ont les mêmes angles (2 angles égaux suffisent) ; leurs côtés sont alors **proportionnels**.
Critères : 2 angles égaux ; ou les 3 rapports de côtés égaux ; ou 1 angle égal entre deux côtés proportionnels.
**Rapport** $k$ = longueur image / longueur de départ. Alors :
- longueurs × $k$ ; **aires × $k^2$** ; **volumes × $k^3$**.
Ex. plan à l'échelle $1:50$ : une pièce de $8\,\text{cm}^2$ sur le plan mesure $8 \cdot 2500 = 20\,000\,\text{cm}^2 = 2\,\text{m}^2$.
Thalès est un cas particulier (droites parallèles → triangles semblables).`,
r`Two triangles are **similar** if they have the same angles (2 equal angles are enough); then their sides are **proportional**.
Tests: 2 equal angles; or all 3 side ratios equal; or 1 equal angle between two proportional sides.
**Scale factor** $k$ = new length / original length. Then:
- lengths × $k$; **areas × $k^2$**; **volumes × $k^3$**.
E.g. plan at scale $1:50$: a room of $8\,\text{cm}^2$ on the plan is $8 \cdot 2500 = 20\,000\,\text{cm}^2 = 2\,\text{m}^2$.
The intercept theorem (Thales) is a special case (parallel lines → similar triangles).`),

c("m1-radians", "Radians, longueur d'arc et aire d'un secteur", "Radians, arc length and sector area",
"radian radians degres conversion longueur d arc aire secteur circulaire pi radian degrees conversion arc length sector area",
r`Un **radian** est l'angle qui intercepte un arc de longueur égale au rayon. $360° = 2\pi$ rad, $180° = \pi$ rad.
Conversion : $\alpha_{\text{rad}} = \alpha_{\text{deg}} \cdot \dfrac{\pi}{180}$ et inversement $\cdot \dfrac{180}{\pi}$.
| $30°$ | $45°$ | $60°$ | $90°$ | $120°$ | $135°$ | $150°$ | $180°$ | $270°$ |
|---|---|---|---|---|---|---|---|---|
| $\frac{\pi}{6}$ | $\frac{\pi}{4}$ | $\frac{\pi}{3}$ | $\frac{\pi}{2}$ | $\frac{2\pi}{3}$ | $\frac{3\pi}{4}$ | $\frac{5\pi}{6}$ | $\pi$ | $\frac{3\pi}{2}$ |
Avec $\alpha$ en radians : **longueur d'arc** $\ell = r\alpha$ ; **aire du secteur** $A = \frac{1}{2} r^2 \alpha$.
Ex. $r = 6$, $\alpha = \frac{\pi}{3}$ : $\ell = 2\pi \approx 6{,}28$, $A = 6\pi \approx 18{,}85$.
👉 Écris « convertir 135° en radians » : l'app le calcule.`,
r`A **radian** is the angle whose arc has the same length as the radius. $360° = 2\pi$ rad, $180° = \pi$ rad.
Conversion: $\alpha_{\text{rad}} = \alpha_{\text{deg}} \cdot \dfrac{\pi}{180}$ and back with $\cdot \dfrac{180}{\pi}$.
| $30°$ | $45°$ | $60°$ | $90°$ | $120°$ | $135°$ | $150°$ | $180°$ | $270°$ |
|---|---|---|---|---|---|---|---|---|
| $\frac{\pi}{6}$ | $\frac{\pi}{4}$ | $\frac{\pi}{3}$ | $\frac{\pi}{2}$ | $\frac{2\pi}{3}$ | $\frac{3\pi}{4}$ | $\frac{5\pi}{6}$ | $\pi$ | $\frac{3\pi}{2}$ |
With $\alpha$ in radians: **arc length** $\ell = r\alpha$; **sector area** $A = \frac{1}{2} r^2 \alpha$.
E.g. $r = 6$, $\alpha = \frac{\pi}{3}$: $\ell = 2\pi \approx 6.28$, $A = 6\pi \approx 18.85$.
👉 Type "convert 135° to radians": the app works it out.`),

c("m1-cercle-trigo", "Cercle trigonométrique et valeurs remarquables", "Unit circle and exact values",
"cercle trigonometrique cercle unite sinus cosinus tangente valeurs remarquables sin cos tan 30 45 60 unit circle exact values sine cosine tangent",
r`Sur le cercle de rayon 1, le point d'angle $\alpha$ a pour coordonnées $(\cos\alpha ; \sin\alpha)$, et $\tan\alpha = \dfrac{\sin\alpha}{\cos\alpha}$.
**Relation fondamentale** : $\sin^2\alpha + \cos^2\alpha = 1$. Donc $-1 \leq \sin, \cos \leq 1$.
| $\alpha$ | $0$ | $\frac{\pi}{6}$ (30°) | $\frac{\pi}{4}$ (45°) | $\frac{\pi}{3}$ (60°) | $\frac{\pi}{2}$ (90°) |
|---|---|---|---|---|---|
| $\sin$ | $0$ | $\frac{1}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{\sqrt{3}}{2}$ | $1$ |
| $\cos$ | $1$ | $\frac{\sqrt{3}}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{1}{2}$ | $0$ |
| $\tan$ | $0$ | $\frac{\sqrt{3}}{3}$ | $1$ | $\sqrt{3}$ | — |
Signes par quadrant : I tout $+$ ; II $\sin > 0$ ; III $\tan > 0$ ; IV $\cos > 0$.
👉 Écris « sin(150°) » ou « cos(2π/3) » : l'app donne la valeur exacte avec les étapes.`,
r`On the circle of radius 1, the point at angle $\alpha$ has coordinates $(\cos\alpha ; \sin\alpha)$, and $\tan\alpha = \dfrac{\sin\alpha}{\cos\alpha}$.
**Pythagorean identity**: $\sin^2\alpha + \cos^2\alpha = 1$. So $-1 \leq \sin, \cos \leq 1$.
| $\alpha$ | $0$ | $\frac{\pi}{6}$ (30°) | $\frac{\pi}{4}$ (45°) | $\frac{\pi}{3}$ (60°) | $\frac{\pi}{2}$ (90°) |
|---|---|---|---|---|---|
| $\sin$ | $0$ | $\frac{1}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{\sqrt{3}}{2}$ | $1$ |
| $\cos$ | $1$ | $\frac{\sqrt{3}}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{1}{2}$ | $0$ |
| $\tan$ | $0$ | $\frac{\sqrt{3}}{3}$ | $1$ | $\sqrt{3}$ | — |
Signs by quadrant: I all $+$; II $\sin > 0$; III $\tan > 0$; IV $\cos > 0$ ("All Students Take Calculus").
👉 Type "sin(150°)" or "cos(2π/3)": the app gives the exact value with the steps.`),

c("m1-angles-associes", "Angles associés", "Related angles (angle identities)",
"angles associes angle oppose supplementaire complementaire pi-x pi+x pi/2-x related angles supplementary complementary symmetry",
r`Par symétrie sur le cercle trigonométrique :
- **Opposé** $-x$ : $\sin(-x) = -\sin x$, $\cos(-x) = \cos x$
- **Supplémentaire** $\pi - x$ : $\sin(\pi - x) = \sin x$, $\cos(\pi - x) = -\cos x$
- $\pi + x$ : $\sin(\pi + x) = -\sin x$, $\cos(\pi + x) = -\cos x$
- **Complémentaire** $\frac{\pi}{2} - x$ : $\sin\left(\frac{\pi}{2} - x\right) = \cos x$, $\cos\left(\frac{\pi}{2} - x\right) = \sin x$
- Périodicité : $\sin(x + 2\pi) = \sin x$, $\tan(x + \pi) = \tan x$
Ex. $\cos\frac{5\pi}{6} = \cos\left(\pi - \frac{\pi}{6}\right) = -\frac{\sqrt{3}}{2}$ ; $\sin\frac{7\pi}{6} = -\sin\frac{\pi}{6} = -\frac{1}{2}$.`,
r`By symmetry on the unit circle:
- **Opposite** $-x$: $\sin(-x) = -\sin x$, $\cos(-x) = \cos x$
- **Supplementary** $\pi - x$: $\sin(\pi - x) = \sin x$, $\cos(\pi - x) = -\cos x$
- $\pi + x$: $\sin(\pi + x) = -\sin x$, $\cos(\pi + x) = -\cos x$
- **Complementary** $\frac{\pi}{2} - x$: $\sin\left(\frac{\pi}{2} - x\right) = \cos x$, $\cos\left(\frac{\pi}{2} - x\right) = \sin x$
- Periodicity: $\sin(x + 2\pi) = \sin x$, $\tan(x + \pi) = \tan x$
E.g. $\cos\frac{5\pi}{6} = \cos\left(\pi - \frac{\pi}{6}\right) = -\frac{\sqrt{3}}{2}$; $\sin\frac{7\pi}{6} = -\sin\frac{\pi}{6} = -\frac{1}{2}$.`),

c("m1-equations-trigo", "Équations trigonométriques", "Trigonometric equations",
"equation trigonometrique sin x = cos x = solutions generales periode k pi trigonometric equation general solution sin x equals",
r`Il y a en général **deux familles** de solutions (à $2k\pi$ près, $k \in \mathbb{Z}$) :
- $\sin x = \sin \alpha \iff x = \alpha + 2k\pi$ **ou** $x = \pi - \alpha + 2k\pi$
- $\cos x = \cos \alpha \iff x = \alpha + 2k\pi$ **ou** $x = -\alpha + 2k\pi$
- $\tan x = \tan \alpha \iff x = \alpha + k\pi$
Ex. $\sin x = \frac{1}{2}$ : $x = \frac{\pi}{6} + 2k\pi$ ou $x = \frac{5\pi}{6} + 2k\pi$.
Ex. $\sin(2x) = \frac{\sqrt{3}}{2}$ : $2x = \frac{\pi}{3} + 2k\pi$ ou $2x = \frac{2\pi}{3} + 2k\pi$ → $x = \frac{\pi}{6} + k\pi$ ou $x = \frac{\pi}{3} + k\pi$.
Dans $[0 ; 2\pi[$ on garde les valeurs de $k$ qui conviennent. $\sin x = 2$ : aucune solution.`,
r`There are usually **two families** of solutions (up to $2k\pi$, $k \in \mathbb{Z}$):
- $\sin x = \sin \alpha \iff x = \alpha + 2k\pi$ **or** $x = \pi - \alpha + 2k\pi$
- $\cos x = \cos \alpha \iff x = \alpha + 2k\pi$ **or** $x = -\alpha + 2k\pi$
- $\tan x = \tan \alpha \iff x = \alpha + k\pi$
E.g. $\sin x = \frac{1}{2}$: $x = \frac{\pi}{6} + 2k\pi$ or $x = \frac{5\pi}{6} + 2k\pi$.
E.g. $\sin(2x) = \frac{\sqrt{3}}{2}$: $2x = \frac{\pi}{3} + 2k\pi$ or $2x = \frac{2\pi}{3} + 2k\pi$ → $x = \frac{\pi}{6} + k\pi$ or $x = \frac{\pi}{3} + k\pi$.
In $[0 ; 2\pi[$ keep the values of $k$ that fit. $\sin x = 2$: no solution.`),

c("m1-fonctions-trigo", "Fonctions trigonométriques : graphes, période, amplitude", "Trigonometric functions: graphs, period, amplitude",
"fonctions trigonometriques sinusoide graphe periode amplitude dephasage a sin(bx+c) trigonometric functions sine curve graph period amplitude phase shift",
r`- $\sin x$ et $\cos x$ : période $2\pi$, valeurs entre $-1$ et $1$. Zéros de $\sin$ : $k\pi$ ; zéros de $\cos$ : $\frac{\pi}{2} + k\pi$.
- $\tan x$ : période $\pi$, asymptotes verticales en $x = \frac{\pi}{2} + k\pi$.
- $f(x) = a \sin(bx + c) + d$ :
  - **amplitude** $|a|$ ;
  - **période** $T = \dfrac{2\pi}{|b|}$ ;
  - **décalage** horizontal $-\frac{c}{b}$ ; décalage vertical $d$ (axe $y = d$).
Ex. $f(x) = 3\sin(2x)$ : amplitude 3, période $\pi$, zéros en $x = \frac{k\pi}{2}$, maximum 3 en $x = \frac{\pi}{4}$.
$\cos x = \sin\left(x + \frac{\pi}{2}\right)$ : le cosinus est le sinus décalé de $\frac{\pi}{2}$ vers la gauche.`,
r`- $\sin x$ and $\cos x$: period $2\pi$, values between $-1$ and $1$. Zeros of $\sin$: $k\pi$; zeros of $\cos$: $\frac{\pi}{2} + k\pi$.
- $\tan x$: period $\pi$, vertical asymptotes at $x = \frac{\pi}{2} + k\pi$.
- $f(x) = a \sin(bx + c) + d$:
  - **amplitude** $|a|$;
  - **period** $T = \dfrac{2\pi}{|b|}$;
  - horizontal **shift** $-\frac{c}{b}$; vertical shift $d$ (midline $y = d$).
E.g. $f(x) = 3\sin(2x)$: amplitude 3, period $\pi$, zeros at $x = \frac{k\pi}{2}$, maximum 3 at $x = \frac{\pi}{4}$.
$\cos x = \sin\left(x + \frac{\pi}{2}\right)$: cosine is sine shifted $\frac{\pi}{2}$ to the left.`),

c("m1-theoreme-sinus", "Théorème du sinus", "Law of sines (sine rule)",
"theoreme du sinus loi des sinus triangle quelconque cercle circonscrit cas ambigu law of sines sine rule any triangle ambiguous case",
r`Dans tout triangle (côté $a$ opposé à l'angle $\alpha$, etc.), avec $R$ le rayon du cercle circonscrit :
$$\frac{a}{\sin\alpha} = \frac{b}{\sin\beta} = \frac{c}{\sin\gamma} = 2R$$
**Quand l'utiliser** : on connaît un côté et son angle opposé + une autre donnée (2 angles et 1 côté ; ou 2 côtés et un angle non compris).
Ex. $\alpha = 40°$, $\beta = 75°$, $a = 10$ : $\gamma = 65°$, $b = \frac{10 \sin 75°}{\sin 40°} \approx 15{,}03$.
⚠️ **Cas ambigu** : si on cherche un angle avec $\sin\beta = k$, il y a peut-être **deux** angles : $\beta$ et $180° - \beta$ (vérifier que la somme reste $< 180°$).`,
r`In any triangle (side $a$ opposite angle $\alpha$, etc.), with $R$ the radius of the circumcircle:
$$\frac{a}{\sin\alpha} = \frac{b}{\sin\beta} = \frac{c}{\sin\gamma} = 2R$$
**When to use it**: you know a side and its opposite angle + one more piece (2 angles and 1 side; or 2 sides and an angle not between them).
E.g. $\alpha = 40°$, $\beta = 75°$, $a = 10$: $\gamma = 65°$, $b = \frac{10 \sin 75°}{\sin 40°} \approx 15.03$.
⚠️ **Ambiguous case**: when finding an angle from $\sin\beta = k$ there may be **two** angles, $\beta$ and $180° - \beta$ (check the angle sum stays $< 180°$).`),

c("m1-theoreme-cosinus", "Théorème du cosinus (Al-Kashi)", "Law of cosines (cosine rule)",
"theoreme du cosinus loi des cosinus al-kashi pythagore generalise triangle quelconque law of cosines cosine rule generalised pythagoras",
r`Dans tout triangle :
$$c^2 = a^2 + b^2 - 2ab\cos\gamma$$
(et de même $a^2 = b^2 + c^2 - 2bc\cos\alpha$, $b^2 = a^2 + c^2 - 2ac\cos\beta$). Si $\gamma = 90°$, on retrouve Pythagore.
**Quand l'utiliser** : 2 côtés et l'angle **compris** (→ 3e côté) ; ou les 3 côtés (→ un angle : $\cos\gamma = \dfrac{a^2 + b^2 - c^2}{2ab}$).
Ex. $a = 5$, $b = 7$, $\gamma = 60°$ : $c^2 = 25 + 49 - 70 \cdot \frac{1}{2} = 39$ → $c = \sqrt{39} \approx 6{,}24$.
Ex. côtés $3, 5, 7$ : $\cos\gamma = \frac{9 + 25 - 49}{30} = -\frac{1}{2}$ → $\gamma = 120°$ (le plus grand angle est face au plus grand côté).`,
r`In any triangle:
$$c^2 = a^2 + b^2 - 2ab\cos\gamma$$
(likewise $a^2 = b^2 + c^2 - 2bc\cos\alpha$, $b^2 = a^2 + c^2 - 2ac\cos\beta$). If $\gamma = 90°$ you get Pythagoras.
**When to use it**: 2 sides and the angle **between** them (→ third side); or all 3 sides (→ an angle: $\cos\gamma = \dfrac{a^2 + b^2 - c^2}{2ab}$).
E.g. $a = 5$, $b = 7$, $\gamma = 60°$: $c^2 = 25 + 49 - 70 \cdot \frac{1}{2} = 39$ → $c = \sqrt{39} \approx 6.24$.
E.g. sides $3, 5, 7$: $\cos\gamma = \frac{9 + 25 - 49}{30} = -\frac{1}{2}$ → $\gamma = 120°$ (the largest angle faces the longest side).`),

c("m1-resolution-triangles", "Résoudre un triangle quelconque : quelle formule ?", "Solving any triangle: which formula?",
"resoudre un triangle quelconque aire sinus cosinus choisir formule donnees solve a triangle area formula half ab sin c which rule",
r`| On connaît | On utilise |
|---|---|
| 3 côtés (CCC) | cosinus → un angle, puis sinus ou cosinus |
| 2 côtés + angle compris (CAC) | cosinus → 3e côté |
| 2 angles + 1 côté (ACA, AAC) | 3e angle ($180°$), puis sinus |
| 2 côtés + angle non compris (CCA) | sinus (⚠️ cas ambigu : 0, 1 ou 2 triangles) |
**Aire** : $A = \frac{1}{2} ab \sin\gamma$ (deux côtés et l'angle entre eux). Ex. $a = 8$, $b = 5$, $\gamma = 30°$ : $A = \frac{1}{2} \cdot 8 \cdot 5 \cdot \frac{1}{2} = 10$.
Triangle rectangle : SOH-CAH-TOA suffit ($\sin = \frac{\text{opp}}{\text{hyp}}$, $\cos = \frac{\text{adj}}{\text{hyp}}$, $\tan = \frac{\text{opp}}{\text{adj}}$).
Calculatrice en mode **DEG** pour les degrés, **RAD** pour les radians !`,
r`| You know | Use |
|---|---|
| 3 sides (SSS) | cosine rule → an angle, then sine or cosine rule |
| 2 sides + included angle (SAS) | cosine rule → third side |
| 2 angles + 1 side (ASA, AAS) | third angle ($180°$), then sine rule |
| 2 sides + non-included angle (SSA) | sine rule (⚠️ ambiguous case: 0, 1 or 2 triangles) |
**Area**: $A = \frac{1}{2} ab \sin\gamma$ (two sides and the angle between). E.g. $a = 8$, $b = 5$, $\gamma = 30°$: $A = \frac{1}{2} \cdot 8 \cdot 5 \cdot \frac{1}{2} = 10$.
Right triangle: SOH-CAH-TOA is enough ($\sin = \frac{\text{opp}}{\text{hyp}}$, $\cos = \frac{\text{adj}}{\text{hyp}}$, $\tan = \frac{\text{opp}}{\text{adj}}$).
Calculator in **DEG** mode for degrees, **RAD** for radians!`),

c("m1-droites-plan", "Géométrie analytique : équations de droites", "Analytic geometry: equations of lines",
"geometrie analytique cartesienne equation de droite pente parallele perpendiculaire milieu distance deux points y=mx+h analytic geometry equation of a line slope gradient parallel perpendicular midpoint distance",
r`- **Pente** par deux points : $m = \dfrac{y_B - y_A}{x_B - x_A}$. Droite : $y = mx + h$ (ou $y - y_A = m(x - x_A)$).
- Forme générale : $ax + by + c = 0$ (droite verticale : $x = k$, pente non définie).
- **Parallèles** : même pente $m_1 = m_2$. **Perpendiculaires** : $m_1 \cdot m_2 = -1$.
- **Milieu** de $[AB]$ : $M\left(\frac{x_A + x_B}{2} ; \frac{y_A + y_B}{2}\right)$.
- **Distance** : $AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.
- Distance d'un point $P(x_0;y_0)$ à la droite $ax + by + c = 0$ : $\dfrac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$.
Ex. $A(1;2)$, $B(3;8)$ : $m = 3$, $y = 3x - 1$ ; perpendiculaire par $A$ : $y = -\frac{1}{3}x + \frac{7}{3}$ ; $AB = \sqrt{40} = 2\sqrt{10}$.`,
r`- **Slope** through two points: $m = \dfrac{y_B - y_A}{x_B - x_A}$. Line: $y = mx + h$ (or $y - y_A = m(x - x_A)$).
- General form: $ax + by + c = 0$ (vertical line: $x = k$, no slope (not defined)).
- **Parallel**: same slope $m_1 = m_2$. **Perpendicular**: $m_1 \cdot m_2 = -1$.
- **Midpoint** of $[AB]$: $M\left(\frac{x_A + x_B}{2} ; \frac{y_A + y_B}{2}\right)$.
- **Distance**: $AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.
- Distance from $P(x_0;y_0)$ to the line $ax + by + c = 0$: $\dfrac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$.
E.g. $A(1;2)$, $B(3;8)$: $m = 3$, $y = 3x - 1$; perpendicular through $A$: $y = -\frac{1}{3}x + \frac{7}{3}$; $AB = \sqrt{40} = 2\sqrt{10}$.`),

c("m1-cercle-equation", "Équation d'un cercle, intersection droite-cercle", "Equation of a circle, line-circle intersection",
"equation du cercle centre rayon intersection droite cercle tangente completer le carre equation of a circle centre radius line circle intersection tangent",
r`Cercle de centre $C(a ; b)$ et de rayon $r$ : $(x - a)^2 + (y - b)^2 = r^2$.
**Retrouver centre et rayon** (compléter les carrés) :
$x^2 + y^2 - 4x + 6y - 12 = 0 \Rightarrow (x - 2)^2 - 4 + (y + 3)^2 - 9 - 12 = 0 \Rightarrow (x-2)^2 + (y+3)^2 = 25$ → $C(2;-3)$, $r = 5$.
**Intersection avec une droite** : remplacer $y$ (de l'équation de la droite) dans celle du cercle → équation du 2e degré en $x$ :
$\Delta > 0$ : 2 points (sécante) ; $\Delta = 0$ : 1 point (**tangente**) ; $\Delta < 0$ : aucun.
La tangente en un point $T$ du cercle est **perpendiculaire au rayon** $[CT]$.`,
r`Circle with centre $C(a ; b)$ and radius $r$: $(x - a)^2 + (y - b)^2 = r^2$.
**Finding the centre and radius** (complete the squares):
$x^2 + y^2 - 4x + 6y - 12 = 0 \Rightarrow (x - 2)^2 - 4 + (y + 3)^2 - 9 - 12 = 0 \Rightarrow (x-2)^2 + (y+3)^2 = 25$ → $C(2;-3)$, $r = 5$.
**Intersection with a line**: substitute $y$ (from the line) into the circle → a quadratic in $x$:
$\Delta > 0$: 2 points (secant); $\Delta = 0$: 1 point (**tangent**); $\Delta < 0$: none.
The tangent at a point $T$ of the circle is **perpendicular to the radius** $[CT]$.`),

c("m1-vecteurs", "Vecteurs du plan", "Vectors in the plane",
"vecteur vecteurs composantes norme somme colinéaire colineaire relation de chasles multiplication par un scalaire vector vectors components magnitude norm sum collinear scalar",
r`Un **vecteur** $\vec{AB}$ : direction, sens, longueur. Composantes : $\vec{AB} = \begin{pmatrix} x_B - x_A \\ y_B - y_A \end{pmatrix}$.
- **Norme** : $\|\vec{v}\| = \sqrt{v_x^2 + v_y^2}$.
- Somme : composante par composante ; **Chasles** : $\vec{AB} + \vec{BC} = \vec{AC}$.
- $k \cdot \vec{v}$ : même direction, longueur $\times |k|$ (sens inversé si $k < 0$).
- **Colinéaires** : $\vec{v} = k\vec{u}$ ⟺ $u_x v_y - u_y v_x = 0$ (→ droites parallèles, points alignés).
- **Produit scalaire** : $\vec{u} \cdot \vec{v} = u_x v_x + u_y v_y = \|\vec{u}\|\|\vec{v}\|\cos\theta$ ; **orthogonaux** ⟺ $\vec{u} \cdot \vec{v} = 0$.
Ex. $A(1;2)$, $B(4;6)$ : $\vec{AB} = \begin{pmatrix} 3 \\ 4 \end{pmatrix}$, $\|\vec{AB}\| = 5$.`,
r`A **vector** $\vec{AB}$: direction, sense, length. Components: $\vec{AB} = \begin{pmatrix} x_B - x_A \\ y_B - y_A \end{pmatrix}$.
- **Magnitude**: $\|\vec{v}\| = \sqrt{v_x^2 + v_y^2}$.
- Sum: component by component; **Chasles**: $\vec{AB} + \vec{BC} = \vec{AC}$.
- $k \cdot \vec{v}$: same direction, length $\times |k|$ (reversed if $k < 0$).
- **Collinear**: $\vec{v} = k\vec{u}$ ⟺ $u_x v_y - u_y v_x = 0$ (→ parallel lines, points on one line).
- **Dot product**: $\vec{u} \cdot \vec{v} = u_x v_x + u_y v_y = \|\vec{u}\|\|\vec{v}\|\cos\theta$; **perpendicular** ⟺ $\vec{u} \cdot \vec{v} = 0$.
E.g. $A(1;2)$, $B(4;6)$: $\vec{AB} = \begin{pmatrix} 3 \\ 4 \end{pmatrix}$, $\|\vec{AB}\| = 5$.`),

c("m1-denombrement", "Dénombrement : permutations, arrangements, combinaisons", "Counting: permutations, arrangements, combinations",
"denombrement combinatoire permutation arrangement combinaison factorielle coefficient binomial principe multiplicatif counting combinatorics permutation combination factorial binomial coefficient n choose k",
r`- **Principe multiplicatif** : $3$ entrées × $4$ plats = $12$ menus.
- **Permutations** (ordonner $n$ objets) : $n! = n \cdot (n-1) \cdots 1$. $5! = 120$, $0! = 1$.
- **Arrangements** (choisir $k$ parmi $n$, **l'ordre compte**, sans répétition) : $A_n^k = \dfrac{n!}{(n-k)!}$. Podium de 3 parmi 10 : $10 \cdot 9 \cdot 8 = 720$.
- **Combinaisons** (l'ordre **ne compte pas**) : $C_n^k = \binom{n}{k} = \dfrac{n!}{k!(n-k)!}$. 3 délégués parmi 10 : $\binom{10}{3} = 120$.
- Avec répétition, ordre compte : $n^k$ (code à 4 chiffres : $10^4$).
- Triangle de Pascal : $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$ ; binôme : $(a+b)^n = \sum \binom{n}{k} a^{n-k} b^k$.
Question clé : **l'ordre compte-t-il ?** **Répétition possible ?**`,
r`- **Multiplication principle**: $3$ starters × $4$ mains = $12$ menus.
- **Permutations** (ordering $n$ objects): $n! = n \cdot (n-1) \cdots 1$. $5! = 120$, $0! = 1$.
- **Arrangements** (choose $k$ of $n$, **order matters**, no repetition): $A_n^k = \dfrac{n!}{(n-k)!}$. Podium of 3 from 10: $10 \cdot 9 \cdot 8 = 720$.
- **Combinations** (order **doesn't** matter): $\binom{n}{k} = \dfrac{n!}{k!(n-k)!}$. 3 delegates from 10: $\binom{10}{3} = 120$.
- With repetition, order matters: $n^k$ (4-digit code: $10^4$).
- Pascal's triangle: $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$; binomial theorem: $(a+b)^n = \sum \binom{n}{k} a^{n-k} b^k$.
Key questions: **does order matter?** **Is repetition allowed?**`),

c("m1-probabilites", "Probabilités : univers, événements, probabilité conditionnelle", "Probability: sample space, events, conditional probability",
"probabilite univers evenement complementaire incompatible union intersection conditionnelle independance arbre bayes probability sample space event complement conditional independent tree diagram",
r`- **Univers** $\Omega$ : toutes les issues. Équiprobabilité (Laplace) : $P(A) = \dfrac{\text{cas favorables}}{\text{cas possibles}}$.
- $0 \leq P(A) \leq 1$ ; **contraire** : $P(\bar{A}) = 1 - P(A)$ (« au moins un » → passer par le contraire).
- **Union** : $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ (incompatibles : $P(A \cap B) = 0$).
- **Conditionnelle** : $P(B \mid A) = \dfrac{P(A \cap B)}{P(A)}$.
- **Indépendants** : $P(A \cap B) = P(A) \cdot P(B)$.
- **Arbre** : on multiplie le long d'une branche, on additionne les branches.
Ex. deux dés : $P(\text{somme} = 7) = \frac{6}{36} = \frac{1}{6}$ ; au moins un 6 en 4 lancers : $1 - \left(\frac{5}{6}\right)^4 \approx 0{,}518$.`,
r`- **Sample space** $\Omega$: all outcomes. Equally likely outcomes (Laplace): $P(A) = \dfrac{\text{favourable outcomes}}{\text{possible outcomes}}$.
- $0 \leq P(A) \leq 1$; **complement**: $P(\bar{A}) = 1 - P(A)$ ("at least one" → use the complement).
- **Union**: $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ (mutually exclusive: $P(A \cap B) = 0$).
- **Conditional**: $P(B \mid A) = \dfrac{P(A \cap B)}{P(A)}$.
- **Independent**: $P(A \cap B) = P(A) \cdot P(B)$.
- **Tree diagram**: multiply along a branch, add the branches.
E.g. two dice: $P(\text{sum} = 7) = \frac{6}{36} = \frac{1}{6}$; at least one 6 in 4 throws: $1 - \left(\frac{5}{6}\right)^4 \approx 0.518$.`),

c("m1-statistiques", "Statistiques : variance, écart-type, quartiles", "Statistics: variance, standard deviation, quartiles",
"statistiques variance ecart-type ecart type quartiles boite a moustaches dispersion moyenne mediane etendue statistics variance standard deviation quartiles box plot spread mean median range",
r`**Position** : moyenne $\bar{x} = \frac{1}{n}\sum x_i$ ; médiane (valeur du milieu des données triées) ; mode.
**Dispersion** :
- étendue = max − min ;
- **variance** $V = \frac{1}{n}\sum (x_i - \bar{x})^2$ ; **écart-type** $\sigma = \sqrt{V}$ ;
- **quartiles** $Q_1$ (25 %), $Q_3$ (75 %), écart interquartile $Q_3 - Q_1$.
**Boîte à moustaches** : min, $Q_1$, médiane, $Q_3$, max.
Ex. $2, 4, 4, 4, 5, 5, 7, 9$ : $\bar{x} = 5$, $V = \frac{9+1+1+1+0+0+4+16}{8} = 4$, $\sigma = 2$, médiane $4{,}5$.
La médiane résiste aux valeurs extrêmes, la moyenne non.`,
r`**Centre**: mean $\bar{x} = \frac{1}{n}\sum x_i$; median (middle value of the sorted data); mode.
**Spread**:
- range = max − min;
- **variance** $V = \frac{1}{n}\sum (x_i - \bar{x})^2$; **standard deviation** $\sigma = \sqrt{V}$;
- **quartiles** $Q_1$ (25%), $Q_3$ (75%), interquartile range $Q_3 - Q_1$.
**Box plot**: min, $Q_1$, median, $Q_3$, max.
E.g. $2, 4, 4, 4, 5, 5, 7, 9$: $\bar{x} = 5$, $V = \frac{9+1+1+1+0+0+4+16}{8} = 4$, $\sigma = 2$, median $4.5$.
The median is not affected by extreme values; the mean is.`),
];
