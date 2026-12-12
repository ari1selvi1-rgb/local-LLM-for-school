// Built-in lesson cards: Maths for GE 11 (theory; exact calculations are done by js/mathengine.js).
const r = String.raw;
export const MATHS = [
{
  id: "ma-identites", s: "ma",
  t: { fr: "Les identités remarquables", en: "Special products (identités remarquables)" },
  kw: "identites remarquables identite remarquable special products binome carre square squares developper factoriser a+b a-b",
  fr: r`1. $(a+b)^2 = a^2 + 2ab + b^2$
2. $(a-b)^2 = a^2 - 2ab + b^2$
3. $(a+b)(a-b) = a^2 - b^2$

- $(x+3)^2 = x^2 + 6x + 9$
- $(2x-1)^2 = 4x^2 - 4x + 1$
- $(5-3)^2 = 25 - 30 + 9 = 4$
- Factoriser : $x^2 - 16 = (x+4)(x-4)$

⚠️ $(a+b)^2 \neq a^2 + b^2$ : n'oublie pas le double produit $2ab$.
👉 Écris ton calcul (par ex. « développe (x+3)^2 ») : l'app le fait avec les étapes.`,
  en: r`1. $(a+b)^2 = a^2 + 2ab + b^2$
2. $(a-b)^2 = a^2 - 2ab + b^2$
3. $(a+b)(a-b) = a^2 - b^2$

- $(x+3)^2 = x^2 + 6x + 9$
- $(2x-1)^2 = 4x^2 - 4x + 1$
- $(5-3)^2 = 25 - 30 + 9 = 4$
- Factorise: $x^2 - 16 = (x+4)(x-4)$

⚠️ $(a+b)^2 \neq a^2 + b^2$: don't forget the middle term $2ab$.
👉 Type your calculation (e.g. "expand (x+3)^2"): the app does it step by step.`,
},
{
  id: "ma-developper-factoriser", s: "ma",
  t: { fr: "Développer et factoriser", en: "Expanding and factorising" },
  kw: "developper factoriser distributivite double distributivite facteur commun expand factorise factor distributive",
  fr: r`- **Développer** = transformer un produit en somme. Distributivité : $k(a+b) = ka + kb$. Double distributivité : $(a+b)(c+d) = ac + ad + bc + bd$.
  - $(x+2)(x-5) = x^2 - 5x + 2x - 10 = x^2 - 3x - 10$
- **Factoriser** = transformer une somme en produit.
  - Facteur commun : $6x^2 + 9x = 3x(2x + 3)$
  - Identité remarquable : $x^2 - 10x + 25 = (x-5)^2$
- Vérifie toujours en redéveloppant.`,
  en: r`- **Expand** = turn a product into a sum. Distributive law: $k(a+b) = ka + kb$. Double: $(a+b)(c+d) = ac + ad + bc + bd$.
  - $(x+2)(x-5) = x^2 - 5x + 2x - 10 = x^2 - 3x - 10$
- **Factorise** = turn a sum into a product.
  - Common factor: $6x^2 + 9x = 3x(2x + 3)$
  - Special product: $x^2 - 10x + 25 = (x-5)^2$
- Always check by expanding again.`,
},
{
  id: "ma-equation1", s: "ma",
  t: { fr: "Résoudre une équation du 1er degré", en: "Solving a linear equation" },
  kw: "equation premier degre linear equation resoudre solve inconnue unknown isoler membre",
  fr: r`But : isoler $x$. On fait **la même opération des deux côtés**.
1. Développe et réduis chaque membre.
2. Regroupe les $x$ d'un côté, les nombres de l'autre.
3. Divise par le coefficient de $x$.
4. Vérifie en remplaçant.

$2x + 3 = 11 \Rightarrow 2x = 8 \Rightarrow x = 4$. Vérification : $2 \cdot 4 + 3 = 11$ ✓
👉 Écris ton équation : l'app la résout avec les étapes.`,
  en: r`Goal: get $x$ alone. Do **the same operation on both sides**.
1. Expand and simplify each side.
2. Put the $x$ terms on one side, numbers on the other.
3. Divide by the coefficient of $x$.
4. Check by substituting.

$2x + 3 = 11 \Rightarrow 2x = 8 \Rightarrow x = 4$. Check: $2 \cdot 4 + 3 = 11$ ✓
👉 Type your equation: the app solves it step by step.`,
},
{
  id: "ma-produit-nul", s: "ma",
  t: { fr: "Équation produit nul", en: "Zero-product equations" },
  kw: "equation produit nul zero product facteur nul factored equation",
  fr: r`Un produit est nul **si et seulement si** un de ses facteurs est nul.
$(x-2)(x+3) = 0 \iff x - 2 = 0$ ou $x + 3 = 0 \iff x = 2$ ou $x = -3$.
Pour $x^2 - 5x = 0$ : factoriser d'abord : $x(x-5) = 0$, donc $x = 0$ ou $x = 5$.`,
  en: r`A product is zero **if and only if** one of its factors is zero.
$(x-2)(x+3) = 0 \iff x - 2 = 0$ or $x + 3 = 0 \iff x = 2$ or $x = -3$.
For $x^2 - 5x = 0$: factorise first: $x(x-5) = 0$, so $x = 0$ or $x = 5$.`,
},
{
  id: "ma-equation2", s: "ma",
  t: { fr: "Équation du 2e degré (discriminant)", en: "Quadratic equations (discriminant)" },
  kw: "equation second degre quadratique quadratic discriminant delta racines roots ax2+bx+c formule",
  fr: r`$ax^2 + bx + c = 0$ avec $a \neq 0$. Discriminant : $\Delta = b^2 - 4ac$.
- $\Delta > 0$ : deux solutions $x = \dfrac{-b \pm \sqrt{\Delta}}{2a}$
- $\Delta = 0$ : une solution $x = -\dfrac{b}{2a}$
- $\Delta < 0$ : pas de solution réelle

$x^2 - 5x + 6 = 0$ : $\Delta = 25 - 24 = 1$, $x = \dfrac{5 \pm 1}{2}$, donc $x = 2$ ou $x = 3$.`,
  en: r`$ax^2 + bx + c = 0$ with $a \neq 0$. Discriminant: $\Delta = b^2 - 4ac$.
- $\Delta > 0$: two solutions $x = \dfrac{-b \pm \sqrt{\Delta}}{2a}$
- $\Delta = 0$: one solution $x = -\dfrac{b}{2a}$
- $\Delta < 0$: no real solution

$x^2 - 5x + 6 = 0$: $\Delta = 25 - 24 = 1$, $x = \dfrac{5 \pm 1}{2}$, so $x = 2$ or $x = 3$.`,
},
{
  // v0.5.3: ARI asked "How to calculate a system of inequations" and got the single-inequality card.
  id: "ma-systemes-inequations", s: "ma",
  t: { fr: "Systèmes d'inéquations", en: "Systems of inequalities", de: "Ungleichungssysteme" },
  kw: "systeme systemes inequations inequation system systems inequalities inequality plusieurs simultanement intersection intervalles both region graphique demi-plan half-plane ungleichungssystem ungleichungen ungleichung schnittmenge",
  fr: r`**Méthode** : on résout **chaque inéquation séparément**, puis on garde les $x$ qui vérifient **toutes** les inéquations : l'**intersection** des solutions.
1. Résous la 1re inéquation → un intervalle (attention : diviser par un **négatif** change le sens).
2. Résous la 2e inéquation → un autre intervalle.
3. Dessine les deux sur une **même droite graduée** (ou compare les bornes) et garde la partie **commune**.
4. Écris la solution en intervalle (crochet fermé pour $\leq$ / $\geq$, ouvert pour $<$ / $>$).

**Exemple 1** : $\begin{cases} 2x - 1 > 3 \\ x + 4 \leq 9 \end{cases}$ → $2x > 4$ donc $x > 2$ ; $x \leq 5$. Commun : $2 < x \leq 5$, soit $S = \,]2 ; 5]$.
**Exemple 2 (aucune solution)** : $\begin{cases} x + 1 < 0 \\ 3x \geq 6 \end{cases}$ → $x < -1$ et $x \geq 2$ : rien de commun, $S = \varnothing$.
**Deux inconnues** ($x + y \leq 4$ et $y > x$) : chaque inéquation est un **demi-plan** ; on trace la droite ($y = 4 - x$, $y = x$), on teste un point (par ex. $(0 ; 1)$) pour savoir quel côté garder, et la solution est la **zone commune**.
⚠️ Erreurs fréquentes : faire l'**union** au lieu de l'intersection ; oublier de changer le sens en divisant par un négatif ; mélanger crochets ouverts et fermés.
👉 Écris ton système (par ex. « résous 2x-1>3 et x+4<=9 ») : l'app le résout avec les étapes.`,
  en: r`**Method**: solve **each inequality on its own**, then keep the $x$ that satisfy **all** of them: the **intersection** of the solution sets.
1. Solve the 1st inequality → an interval (careful: dividing by a **negative** flips the sign).
2. Solve the 2nd inequality → another interval.
3. Draw both on the **same number line** (or compare the endpoints) and keep the **common** part.
4. Write the answer as an interval (closed bracket for $\leq$ / $\geq$, open for $<$ / $>$).

**Example 1**: $\begin{cases} 2x - 1 > 3 \\ x + 4 \leq 9 \end{cases}$ → $2x > 4$ so $x > 2$; $x \leq 5$. Common part: $2 < x \leq 5$, i.e. $S = \,]2 ; 5]$ (also written $(2, 5]$).
**Example 2 (no solution)**: $\begin{cases} x + 1 < 0 \\ 3x \geq 6 \end{cases}$ → $x < -1$ and $x \geq 2$: nothing in common, $S = \varnothing$.
**Two unknowns** ($x + y \leq 4$ and $y > x$): each inequality is a **half-plane**; draw the line ($y = 4 - x$, $y = x$), test a point (e.g. $(0, 1)$) to see which side to keep, and the solution is the **region they share**.
⚠️ Common mistakes: taking the **union** instead of the intersection; forgetting to flip the sign when dividing by a negative; mixing up open and closed brackets.
👉 Type your system (e.g. “solve 2x-1>3 and x+4<=9”): the app solves it with every step.`,
  de: r`**Methode**: Löse **jede Ungleichung einzeln** und behalte die $x$, die **alle** erfüllen: die **Schnittmenge** der Lösungen.
1. Löse die 1. Ungleichung → ein Intervall (Achtung: Teilen durch eine **negative** Zahl dreht das Zeichen um).
2. Löse die 2. Ungleichung → ein anderes Intervall.
3. Zeichne beide auf **denselben Zahlenstrahl** (oder vergleiche die Grenzen) und behalte den **gemeinsamen** Teil.
4. Schreib die Lösung als Intervall (eckige Klammer zu für $\leq$ / $\geq$, offen für $<$ / $>$).

**Beispiel 1**: $\begin{cases} 2x - 1 > 3 \\ x + 4 \leq 9 \end{cases}$ → $2x > 4$, also $x > 2$; $x \leq 5$. Gemeinsam: $2 < x \leq 5$, also $L = \,]2 ; 5]$.
**Beispiel 2 (keine Lösung)**: $\begin{cases} x + 1 < 0 \\ 3x \geq 6 \end{cases}$ → $x < -1$ und $x \geq 2$: nichts gemeinsam, $L = \varnothing$.
**Zwei Unbekannte** ($x + y \leq 4$ und $y > x$): Jede Ungleichung ist eine **Halbebene**; zeichne die Gerade ($y = 4 - x$, $y = x$), teste einen Punkt (z. B. $(0 ; 1)$), und die Lösung ist das **gemeinsame Gebiet**.
⚠️ Häufige Fehler: **Vereinigung** statt Schnittmenge; vergessen, das Zeichen umzudrehen; offene und geschlossene Klammern verwechseln.
👉 Schreib dein System (z. B. „löse 2x-1>3 und x+4<=9“): die App löst es mit allen Schritten.`,
  practice: ["2x-1>3 et x+4<=9", "x+1<0 et 3x>=6", "3x-6>=0 et -x+7>0"],
},
{
  id: "ma-inequations", s: "ma",
  t: { fr: "Les inéquations", en: "Inequalities" },
  kw: "inequation inegalite inequality inferieur superieur sens change negatif intervalle",
  fr: r`On résout comme une équation, **mais** : si on multiplie ou divise par un nombre **négatif**, on **change le sens** de l'inégalité.
- $3x - 2 < 7 \Rightarrow 3x < 9 \Rightarrow x < 3$
- $-2x \geq 6 \Rightarrow x \leq -3$ (division par $-2$ : le sens change)
Solution en intervalle : $x < 3 \iff x \in \,]-\infty ; 3[$.`,
  en: r`Solve like an equation, **but**: when you multiply or divide by a **negative** number, **flip** the inequality sign.
- $3x - 2 < 7 \Rightarrow 3x < 9 \Rightarrow x < 3$
- $-2x \geq 6 \Rightarrow x \leq -3$ (divided by $-2$: the sign flips)
As an interval: $x < 3 \iff x \in \,]-\infty ; 3[$.`,
},
{
  id: "ma-systemes", s: "ma",
  t: { fr: "Systèmes de deux équations", en: "Systems of two equations" },
  kw: "systeme equations system of equations substitution combinaison elimination deux inconnues two unknowns",
  fr: r`$\begin{cases} x + y = 10 \\ x - y = 2 \end{cases}$
- **Combinaison** : on additionne : $2x = 12$, donc $x = 6$, puis $y = 4$.
- **Substitution** : $x = 10 - y$, on remplace dans l'autre : $10 - y - y = 2 \Rightarrow y = 4$, $x = 6$.
Vérifie dans les **deux** équations.`,
  en: r`$\begin{cases} x + y = 10 \\ x - y = 2 \end{cases}$
- **Elimination**: add them: $2x = 12$, so $x = 6$, then $y = 4$.
- **Substitution**: $x = 10 - y$, put it in the other: $10 - y - y = 2 \Rightarrow y = 4$, $x = 6$.
Check in **both** equations.`,
},
{
  id: "ma-fonction-affine", s: "ma",
  t: { fr: "Fonctions affines et linéaires", en: "Linear (affine) functions" },
  kw: "fonction affine lineaire linear function affine pente ordonnee a l origine droite graphe slope intercept y=mx+h f(x)=ax+b",
  fr: r`- **Fonction affine** : $f(x) = ax + b$ (en Suisse souvent $y = mx + h$). Graphe : une **droite**.
  - $a$ (ou $m$) = **pente** : quand $x$ augmente de 1, $y$ change de $a$.
  - $b$ (ou $h$) = **ordonnée à l'origine** : la droite coupe l'axe $y$ en $(0 ; b)$.
- **Fonction linéaire** : $b = 0$, $f(x) = ax$ → droite par l'origine = **proportionnalité**.
- Exemple : $f(x) = 2x - 3$ : $f(0) = -3$, $f(2) = 1$. Zéro : $2x - 3 = 0 \Rightarrow x = 1{,}5$.`,
  en: r`- **Affine function**: $f(x) = ax + b$ (in Switzerland often $y = mx + h$). Graph: a **straight line**.
  - $a$ (or $m$) = **slope**: when $x$ goes up by 1, $y$ changes by $a$.
  - $b$ (or $h$) = **y-intercept**: the line crosses the $y$-axis at $(0 ; b)$.
- **Linear function**: $b = 0$, $f(x) = ax$ → a line through the origin = **proportionality**.
- Example: $f(x) = 2x - 3$: $f(0) = -3$, $f(2) = 1$. Zero: $2x - 3 = 0 \Rightarrow x = 1.5$.`,
},
{
  id: "ma-pente", s: "ma",
  t: { fr: "Pente d'une droite et équation par deux points", en: "Slope of a line and its equation from two points" },
  kw: "pente coefficient directeur slope deux points two points equation de droite gradient",
  fr: r`Pente entre $A(x_1 ; y_1)$ et $B(x_2 ; y_2)$ : $\;a = \dfrac{y_2 - y_1}{x_2 - x_1}$.
Puis $b = y_1 - a\,x_1$.
Exemple : $A(1 ; 3)$, $B(3 ; 7)$ : $a = \dfrac{7-3}{3-1} = 2$, $b = 3 - 2 = 1$ → $y = 2x + 1$.
Pente positive : la droite monte ; négative : elle descend ; nulle : horizontale. Droites parallèles = même pente.`,
  en: r`Slope between $A(x_1 ; y_1)$ and $B(x_2 ; y_2)$: $\;a = \dfrac{y_2 - y_1}{x_2 - x_1}$.
Then $b = y_1 - a\,x_1$.
Example: $A(1 ; 3)$, $B(3 ; 7)$: $a = \dfrac{7-3}{3-1} = 2$, $b = 3 - 2 = 1$ → $y = 2x + 1$.
Positive slope: the line goes up; negative: down; zero: horizontal. Parallel lines = same slope.`,
},
{
  id: "ma-pythagore", s: "ma",
  t: { fr: "Le théorème de Pythagore", en: "Pythagoras' theorem" },
  kw: "pythagore pythagoras theoreme theorem triangle rectangle right triangle hypotenuse reciproque converse",
  fr: r`Dans un **triangle rectangle**, le carré de l'**hypoténuse** (côté opposé à l'angle droit, le plus long) est égal à la somme des carrés des deux autres côtés : $\;c^2 = a^2 + b^2$.
- Côtés 3 et 4 : $c^2 = 9 + 16 = 25$, donc $c = 5$.
- Trouver un petit côté : $a^2 = c^2 - b^2$.
- **Réciproque** : si $c^2 = a^2 + b^2$ (avec $c$ le plus grand côté), le triangle est rectangle.`,
  en: r`In a **right triangle**, the square of the **hypotenuse** (side opposite the right angle, the longest) equals the sum of the squares of the other two sides: $\;c^2 = a^2 + b^2$.
- Sides 3 and 4: $c^2 = 9 + 16 = 25$, so $c = 5$.
- Finding a shorter side: $a^2 = c^2 - b^2$.
- **Converse**: if $c^2 = a^2 + b^2$ (with $c$ the longest side), the triangle is right-angled.`,
},
{
  id: "ma-thales", s: "ma",
  t: { fr: "Le théorème de Thalès", en: "Thales' (intercept) theorem" },
  kw: "thales theoreme theorem intercept paralleles proportionnels rapport agrandissement reduction triangles semblables",
  fr: r`Si deux droites sécantes en $A$ sont coupées par deux **parallèles** $(BC) \parallel (DE)$ (avec $B, D$ sur une droite et $C, E$ sur l'autre), alors
$\dfrac{AB}{AD} = \dfrac{AC}{AE} = \dfrac{BC}{DE}$.
Exemple : $AB = 3$, $AD = 6$, $BC = 2$ → $\dfrac{3}{6} = \dfrac{2}{DE}$, donc $DE = 4$.
**Réciproque** : si les rapports $\dfrac{AB}{AD}$ et $\dfrac{AC}{AE}$ sont égaux (points dans le même ordre), les droites sont parallèles.`,
  en: r`If two lines meeting at $A$ are cut by two **parallel** lines $(BC) \parallel (DE)$ (with $B, D$ on one line and $C, E$ on the other), then
$\dfrac{AB}{AD} = \dfrac{AC}{AE} = \dfrac{BC}{DE}$.
Example: $AB = 3$, $AD = 6$, $BC = 2$ → $\dfrac{3}{6} = \dfrac{2}{DE}$, so $DE = 4$.
**Converse**: if the ratios $\dfrac{AB}{AD}$ and $\dfrac{AC}{AE}$ are equal (points in the same order), the lines are parallel.`,
},
{
  id: "ma-trigo", s: "ma",
  t: { fr: "Trigonométrie dans le triangle rectangle", en: "Trigonometry in a right triangle" },
  kw: "trigonometrie trigonometry sinus cosinus tangente sine cosine tangent soh cah toa angle triangle rectangle",
  fr: r`Pour un angle aigu $\alpha$ d'un triangle rectangle :
- $\sin \alpha = \dfrac{\text{opposé}}{\text{hypoténuse}}$, $\;\cos \alpha = \dfrac{\text{adjacent}}{\text{hypoténuse}}$, $\;\tan \alpha = \dfrac{\text{opposé}}{\text{adjacent}}$ (« SOH CAH TOA »).
- Trouver un angle : touches $\sin^{-1}$, $\cos^{-1}$, $\tan^{-1}$ (calculatrice en **degrés**).
- Exemple : hypoténuse 10, angle 30° : côté opposé $= 10 \cdot \sin 30° = 5$.`,
  en: r`For an acute angle $\alpha$ of a right triangle:
- $\sin \alpha = \dfrac{\text{opposite}}{\text{hypotenuse}}$, $\;\cos \alpha = \dfrac{\text{adjacent}}{\text{hypotenuse}}$, $\;\tan \alpha = \dfrac{\text{opposite}}{\text{adjacent}}$ ("SOH CAH TOA").
- Finding an angle: $\sin^{-1}$, $\cos^{-1}$, $\tan^{-1}$ keys (calculator in **degrees**).
- Example: hypotenuse 10, angle 30°: opposite side $= 10 \cdot \sin 30° = 5$.`,
},
{
  id: "ma-puissances", s: "ma",
  t: { fr: "Les puissances (règles de calcul)", en: "Powers (exponent rules)" },
  kw: "puissances puissance exposant powers exponent exponents regles rules produit quotient negatif zero",
  fr: r`- $a^m \cdot a^n = a^{m+n}$ $\quad$ $\dfrac{a^m}{a^n} = a^{m-n}$ $\quad$ $(a^m)^n = a^{m \cdot n}$
- $(ab)^n = a^n b^n$ $\quad$ $a^0 = 1$ $\quad$ $a^{-n} = \dfrac{1}{a^n}$
- $2^3 \cdot 2^4 = 2^7 = 128$ ; $\;10^{-2} = 0{,}01$ ; $\;(-2)^2 = 4$ mais $-2^2 = -4$.
⚠️ $a^m + a^n$ ne se simplifie **pas** en $a^{m+n}$.`,
  en: r`- $a^m \cdot a^n = a^{m+n}$ $\quad$ $\dfrac{a^m}{a^n} = a^{m-n}$ $\quad$ $(a^m)^n = a^{m \cdot n}$
- $(ab)^n = a^n b^n$ $\quad$ $a^0 = 1$ $\quad$ $a^{-n} = \dfrac{1}{a^n}$
- $2^3 \cdot 2^4 = 2^7 = 128$; $\;10^{-2} = 0.01$; $\;(-2)^2 = 4$ but $-2^2 = -4$.
⚠️ $a^m + a^n$ does **not** simplify to $a^{m+n}$.`,
},
{
  id: "ma-notation-scientifique", s: "ma",
  t: { fr: "La notation scientifique", en: "Scientific notation" },
  kw: "notation scientifique scientific notation puissance de 10 power of ten grands petits nombres",
  fr: r`Un nombre s'écrit $a \cdot 10^n$ avec $1 \leq a < 10$ et $n$ entier.
- $45\,000 = 4{,}5 \cdot 10^4$ $\quad$ $0{,}0032 = 3{,}2 \cdot 10^{-3}$
- Multiplier : $(2 \cdot 10^3)(4 \cdot 10^5) = 8 \cdot 10^8$.
- En chimie : $N_A \approx 6{,}022 \cdot 10^{23}$.`,
  en: r`A number is written $a \cdot 10^n$ with $1 \leq a < 10$ and $n$ an integer.
- $45\,000 = 4.5 \cdot 10^4$ $\quad$ $0.0032 = 3.2 \cdot 10^{-3}$
- Multiplying: $(2 \cdot 10^3)(4 \cdot 10^5) = 8 \cdot 10^8$.
- In chemistry: $N_A \approx 6.022 \cdot 10^{23}$.`,
},
{
  id: "ma-racines", s: "ma",
  t: { fr: "Les racines carrées", en: "Square roots" },
  kw: "racine carree square root racines simplifier radical sqrt",
  fr: r`$\sqrt{a}$ est le nombre **positif** dont le carré vaut $a$ ($a \geq 0$) : $\sqrt{49} = 7$.
- $\sqrt{ab} = \sqrt{a}\sqrt{b}$ $\quad$ $\sqrt{\dfrac{a}{b}} = \dfrac{\sqrt{a}}{\sqrt{b}}$
- Simplifier : $\sqrt{50} = \sqrt{25 \cdot 2} = 5\sqrt{2}$
- ⚠️ $\sqrt{a+b} \neq \sqrt{a} + \sqrt{b}$ : $\sqrt{9+16} = 5$, pas $7$.
- $x^2 = 9 \iff x = 3$ ou $x = -3$.`,
  en: r`$\sqrt{a}$ is the **positive** number whose square is $a$ ($a \geq 0$): $\sqrt{49} = 7$.
- $\sqrt{ab} = \sqrt{a}\sqrt{b}$ $\quad$ $\sqrt{\dfrac{a}{b}} = \dfrac{\sqrt{a}}{\sqrt{b}}$
- Simplify: $\sqrt{50} = \sqrt{25 \cdot 2} = 5\sqrt{2}$
- ⚠️ $\sqrt{a+b} \neq \sqrt{a} + \sqrt{b}$: $\sqrt{9+16} = 5$, not $7$.
- $x^2 = 9 \iff x = 3$ or $x = -3$.`,
},
{
  id: "ma-fractions", s: "ma",
  t: { fr: "Calculer avec des fractions", en: "Calculating with fractions" },
  kw: "fractions fraction denominateur commun common denominator numerateur additionner multiplier diviser simplifier inverse",
  fr: r`- **Addition/soustraction** : même dénominateur d'abord : $\dfrac{3}{4} + \dfrac{1}{6} = \dfrac{9}{12} + \dfrac{2}{12} = \dfrac{11}{12}$
- **Multiplication** : numérateurs ensemble, dénominateurs ensemble : $\dfrac{2}{3} \cdot \dfrac{5}{7} = \dfrac{10}{21}$
- **Division** : multiplier par l'inverse : $\dfrac{2}{3} : \dfrac{4}{5} = \dfrac{2}{3} \cdot \dfrac{5}{4} = \dfrac{5}{6}$
- **Simplifier** : diviser en haut et en bas par le même nombre : $\dfrac{12}{18} = \dfrac{2}{3}$`,
  en: r`- **Add/subtract**: same denominator first: $\dfrac{3}{4} + \dfrac{1}{6} = \dfrac{9}{12} + \dfrac{2}{12} = \dfrac{11}{12}$
- **Multiply**: tops together, bottoms together: $\dfrac{2}{3} \cdot \dfrac{5}{7} = \dfrac{10}{21}$
- **Divide**: multiply by the reciprocal: $\dfrac{2}{3} : \dfrac{4}{5} = \dfrac{2}{3} \cdot \dfrac{5}{4} = \dfrac{5}{6}$
- **Simplify**: divide top and bottom by the same number: $\dfrac{12}{18} = \dfrac{2}{3}$`,
},
{
  id: "ma-pourcentages", s: "ma",
  t: { fr: "Les pourcentages", en: "Percentages" },
  kw: "pourcentage pourcentages percent percentage increase decrease augmentation diminution reduction rabais taux coefficient multiplicateur",
  fr: r`- $p\,\%$ de $x$ = $\dfrac{p}{100} \cdot x$ : $20\,\%$ de $80 = 16$.
- **Augmenter** de $t\,\%$ : multiplier par $1 + \dfrac{t}{100}$ : $80 + 20\,\% = 80 \cdot 1{,}2 = 96$.
- **Diminuer** de $t\,\%$ : multiplier par $1 - \dfrac{t}{100}$ : $80 - 25\,\% = 80 \cdot 0{,}75 = 60$.
- **Taux d'évolution** : $\dfrac{\text{nouveau} - \text{ancien}}{\text{ancien}} \cdot 100$ : de 50 à 60 → $+20\,\%$.
- Retrouver le prix avant une hausse de 20 % : $96 : 1{,}2 = 80$ (pas $96 - 20\,\%$ !).`,
  en: r`- $p\,\%$ of $x$ = $\dfrac{p}{100} \cdot x$: $20\,\%$ of $80 = 16$.
- **Increase** by $t\,\%$: multiply by $1 + \dfrac{t}{100}$: $80 + 20\,\% = 80 \cdot 1.2 = 96$.
- **Decrease** by $t\,\%$: multiply by $1 - \dfrac{t}{100}$: $80 - 25\,\% = 80 \cdot 0.75 = 60$.
- **Percentage change**: $\dfrac{\text{new} - \text{old}}{\text{old}} \cdot 100$: from 50 to 60 → $+20\,\%$.
- Price before a 20 % rise: $96 : 1.2 = 80$ (not $96 - 20\,\%$!).`,
},
{
  id: "ma-pourcentages-successifs", s: "ma",
  t: { fr: "Pourcentages successifs", en: "Successive percentages" },
  kw: "pourcentages successifs successive percentages hausse puis baisse coefficients multiplier interets compose compound interest",
  fr: r`Les pourcentages successifs se **multiplient** (ils ne s'additionnent pas).
- $+10\,\%$ puis $-10\,\%$ : $1{,}1 \cdot 0{,}9 = 0{,}99$ → **baisse de 1 %**, pas 0 %.
- Intérêts composés : capital $C$ à $t\,\%$ pendant $n$ ans : $C \cdot \left(1 + \dfrac{t}{100}\right)^n$. $1000 \cdot 1{,}02^3 \approx 1061{,}21$.`,
  en: r`Successive percentages **multiply** (they don't add up).
- $+10\,\%$ then $-10\,\%$: $1.1 \cdot 0.9 = 0.99$ → **a 1 % decrease**, not 0 %.
- Compound interest: capital $C$ at $t\,\%$ for $n$ years: $C \cdot \left(1 + \dfrac{t}{100}\right)^n$. $1000 \cdot 1.02^3 \approx 1061.21$.`,
},
{
  id: "ma-statistiques", s: "ma",
  t: { fr: "Statistiques : moyenne, médiane, mode, étendue", en: "Statistics: mean, median, mode, range" },
  kw: "statistiques statistics moyenne mean average mediane median mode etendue range effectif frequence donnees data",
  fr: r`Série : 2, 4, 4, 5, 10.
- **Moyenne** = somme : effectif = $\dfrac{25}{5} = 5$.
- **Médiane** = valeur du milieu de la série **rangée** = 4 (si effectif pair : moyenne des deux du milieu).
- **Mode** = valeur la plus fréquente = 4.
- **Étendue** = max − min = $10 - 2 = 8$.
- **Fréquence** d'une valeur = effectif de la valeur : effectif total ($4$ : $\tfrac{2}{5} = 40\,\%$).
- La médiane est moins sensible aux valeurs extrêmes que la moyenne.`,
  en: r`Data: 2, 4, 4, 5, 10.
- **Mean** = sum ÷ count = $\dfrac{25}{5} = 5$.
- **Median** = middle value of the **sorted** data = 4 (even count: mean of the two middle values).
- **Mode** = most frequent value = 4.
- **Range** = max − min = $10 - 2 = 8$.
- **Relative frequency** = count of a value ÷ total ($4$: $\tfrac{2}{5} = 40\,\%$).
- The median is less affected by extreme values than the mean.`,
},
{
  id: "ma-probabilites", s: "ma",
  t: { fr: "Probabilités (bases)", en: "Probability (basics)" },
  kw: "probabilite probabilites probability chance de evenement event equiprobable issues outcomes arbre tree contraire",
  fr: r`Si toutes les issues sont équiprobables : $P(A) = \dfrac{\text{nombre d'issues favorables}}{\text{nombre d'issues possibles}}$.
- Dé : $P(\text{pair}) = \dfrac{3}{6} = \dfrac{1}{2}$.
- $0 \leq P(A) \leq 1$ ; événement contraire : $P(\bar A) = 1 - P(A)$.
- Deux épreuves indépendantes (arbre) : on **multiplie** le long d'une branche : pile puis pile $= \tfrac12 \cdot \tfrac12 = \tfrac14$.`,
  en: r`If all outcomes are equally likely: $P(A) = \dfrac{\text{favourable outcomes}}{\text{possible outcomes}}$.
- Die: $P(\text{even}) = \dfrac{3}{6} = \dfrac{1}{2}$.
- $0 \leq P(A) \leq 1$; complement: $P(\bar A) = 1 - P(A)$.
- Two independent trials (tree): **multiply** along a branch: heads then heads $= \tfrac12 \cdot \tfrac12 = \tfrac14$.`,
},
{
  id: "ma-aires", s: "ma",
  t: { fr: "Aires et périmètres", en: "Areas and perimeters" },
  kw: "aire aires surface perimetre perimeter area rectangle triangle cercle disque circle trapeze parallelogramme pi",
  fr: r`- Rectangle : $A = L \cdot l$, $P = 2(L + l)$
- Triangle : $A = \dfrac{b \cdot h}{2}$
- Parallélogramme : $A = b \cdot h$ ; trapèze : $A = \dfrac{(B + b)\,h}{2}$
- Disque : $A = \pi r^2$ ; cercle : $P = 2\pi r$
- Unités : aire en cm², m² ; $1\ \text{m}^2 = 10\,000\ \text{cm}^2$.`,
  en: r`- Rectangle: $A = L \cdot l$, $P = 2(L + l)$
- Triangle: $A = \dfrac{b \cdot h}{2}$
- Parallelogram: $A = b \cdot h$; trapezium: $A = \dfrac{(B + b)\,h}{2}$
- Disc: $A = \pi r^2$; circle: $P = 2\pi r$
- Units: area in cm², m²; $1\ \text{m}^2 = 10\,000\ \text{cm}^2$.`,
},
{
  id: "ma-volumes", s: "ma",
  t: { fr: "Volumes", en: "Volumes" },
  kw: "volume volumes cube pave prisme cylindre cone pyramide sphere boule litre",
  fr: r`- Pavé : $V = L \cdot l \cdot h$ ; cube : $V = a^3$
- Prisme et cylindre : $V = \text{aire de la base} \cdot h$ (cylindre : $\pi r^2 h$)
- Pyramide et cône : $V = \dfrac{\text{aire de la base} \cdot h}{3}$
- Boule : $V = \dfrac{4}{3}\pi r^3$
- $1\ \text{dm}^3 = 1\ \text{L}$ ; $1\ \text{m}^3 = 1000\ \text{L}$.`,
  en: r`- Cuboid: $V = L \cdot l \cdot h$; cube: $V = a^3$
- Prism and cylinder: $V = \text{base area} \cdot h$ (cylinder: $\pi r^2 h$)
- Pyramid and cone: $V = \dfrac{\text{base area} \cdot h}{3}$
- Sphere: $V = \dfrac{4}{3}\pi r^3$
- $1\ \text{dm}^3 = 1\ \text{L}$; $1\ \text{m}^3 = 1000\ \text{L}$.`,
},
{
  id: "ma-angles", s: "ma",
  t: { fr: "Angles et triangles", en: "Angles and triangles" },
  kw: "angles angle triangle somme 180 sum alternes internes correspondants isocele equilateral parallel",
  fr: r`- Somme des angles d'un triangle : **180°** (quadrilatère : 360°).
- Triangle isocèle : 2 angles égaux ; équilatéral : 3 angles de 60°.
- Deux parallèles coupées par une sécante : angles **alternes-internes** égaux, angles **correspondants** égaux.
- Angles opposés par le sommet : égaux ; angles supplémentaires : somme 180°.`,
  en: r`- Sum of the angles in a triangle: **180°** (quadrilateral: 360°).
- Isosceles triangle: 2 equal angles; equilateral: three 60° angles.
- Two parallel lines cut by a transversal: **alternate** angles are equal, **corresponding** angles are equal.
- Vertically opposite angles are equal; supplementary angles add up to 180°.`,
},
{
  id: "ma-priorites", s: "ma",
  t: { fr: "Priorités des opérations", en: "Order of operations" },
  kw: "priorites operations order of operations parentheses puissances multiplication avant addition pemdas bodmas",
  fr: r`Ordre : 1. **parenthèses** 2. **puissances** 3. **multiplications et divisions** (de gauche à droite) 4. **additions et soustractions** (de gauche à droite).
- $3 + 4 \cdot 2 = 3 + 8 = 11$ (pas 14)
- $(3 + 4) \cdot 2 = 14$
- $2 \cdot 3^2 = 2 \cdot 9 = 18$
- $20 - 8 : 4 = 20 - 2 = 18$`,
  en: r`Order: 1. **brackets** 2. **powers** 3. **multiplication and division** (left to right) 4. **addition and subtraction** (left to right).
- $3 + 4 \cdot 2 = 3 + 8 = 11$ (not 14)
- $(3 + 4) \cdot 2 = 14$
- $2 \cdot 3^2 = 2 \cdot 9 = 18$
- $20 - 8 : 4 = 20 - 2 = 18$`,
},
{
  id: "ma-relatifs", s: "ma",
  t: { fr: "Nombres relatifs : règle des signes", en: "Negative numbers: sign rules" },
  kw: "nombres relatifs negatifs negative numbers regle des signes sign rules moins par moins plus",
  fr: r`- **Multiplication / division** : signes identiques → **+** ; signes différents → **−**. $(-3) \cdot (-4) = 12$ ; $(-12) : 3 = -4$.
- **Addition** : même signe → on additionne et on garde le signe ; signes différents → on soustrait et on garde le signe du plus grand en valeur absolue. $-7 + 3 = -4$.
- **Soustraire** = additionner l'opposé : $5 - (-2) = 5 + 2 = 7$.`,
  en: r`- **Multiply / divide**: same signs → **+**; different signs → **−**. $(-3) \cdot (-4) = 12$; $(-12) : 3 = -4$.
- **Add**: same sign → add and keep the sign; different signs → subtract and keep the sign of the larger absolute value. $-7 + 3 = -4$.
- **Subtracting** = adding the opposite: $5 - (-2) = 5 + 2 = 7$.`,
},
{
  id: "ma-proportionnalite", s: "ma",
  t: { fr: "Proportionnalité et règle de trois", en: "Proportionality and the rule of three" },
  kw: "proportionnalite proportionnel proportional regle de trois rule of three produit en croix cross multiplication echelle vitesse",
  fr: r`Deux grandeurs sont proportionnelles si on passe de l'une à l'autre en multipliant toujours par le même nombre.
- **Règle de trois** : 3 cahiers coûtent 7,50 CHF → 1 cahier : $7{,}50 : 3 = 2{,}50$ → 5 cahiers : $5 \cdot 2{,}50 = 12{,}50$ CHF.
- **Produit en croix** : $\dfrac{a}{b} = \dfrac{c}{d} \iff a \cdot d = b \cdot c$.
- Vitesse : $v = \dfrac{d}{t}$ ; échelle 1 : 25 000 → 1 cm sur la carte = 250 m en vrai.`,
  en: r`Two quantities are proportional if you always multiply by the same number to go from one to the other.
- **Rule of three**: 3 notebooks cost CHF 7.50 → 1 notebook: $7.50 : 3 = 2.50$ → 5 notebooks: $5 \cdot 2.50 = 12.50$ CHF.
- **Cross-multiplication**: $\dfrac{a}{b} = \dfrac{c}{d} \iff a \cdot d = b \cdot c$.
- Speed: $v = \dfrac{d}{t}$; scale 1 : 25 000 → 1 cm on the map = 250 m in reality.`,
},
];
