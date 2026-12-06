// Maths M1 niveau avancé (MA2), part 2: functions, exponentials and logarithms.
import { mk } from "./k.js";
const c = mk("ma"), r = String.raw;
export const MATHS_M1B = [
c("m1-fonction-generalites", "Fonctions : image, préimage, graphe", "Functions: image, preimage, graph",
"fonction generalites image preimage antecedent graphe representation graphique ensemble de depart variable function image preimage graph input output",
r`Une **fonction** $f$ associe à chaque $x$ (de son domaine) **une seule** valeur $f(x)$.
- **Image** de $a$ : $f(a)$ (on remplace $x$ par $a$). Ex. $f(x) = x^2 - 1$ : $f(3) = 8$.
- **Préimage(s)** (antécédents) de $b$ : les $x$ tels que $f(x) = b$ (on résout). Préimages de $8$ : $x^2 - 1 = 8 \Rightarrow x = \pm 3$.
- **Graphe** : l'ensemble des points $(x ; f(x))$. Un point $(a;b)$ est sur le graphe si $f(a) = b$.
- Lecture graphique : image = on monte de $x$ jusqu'à la courbe ; préimage = on part de $y = b$ horizontalement.
- **Zéros** : préimages de $0$ (où la courbe coupe l'axe $Ox$). **Ordonnée à l'origine** : $f(0)$.
Une courbe est le graphe d'une fonction si toute verticale la coupe **au plus une fois**.`,
r`A **function** $f$ assigns to each $x$ (in its domain) **exactly one** value $f(x)$.
- **Image** of $a$: $f(a)$ (substitute $a$ for $x$). E.g. $f(x) = x^2 - 1$: $f(3) = 8$.
- **Preimage(s)** of $b$: the $x$ with $f(x) = b$ (solve). Preimages of $8$: $x^2 - 1 = 8 \Rightarrow x = \pm 3$.
- **Graph**: all points $(x ; f(x))$. A point $(a;b)$ is on the graph if $f(a) = b$.
- Reading a graph: image = go up from $x$ to the curve; preimage = go across from $y = b$.
- **Zeros**: preimages of $0$ (where the curve crosses the $x$-axis). **y-intercept**: $f(0)$.
A curve is the graph of a function if every vertical line meets it **at most once** (vertical line test).`),

c("m1-domaine", "Domaine de définition", "Domain of a function",
"domaine de definition ensemble de definition df valeurs interdites radicande denominateur domain of definition excluded values natural domain",
r`Le **domaine** $D_f$ = l'ensemble des $x$ pour lesquels $f(x)$ existe. Règles :
- **dénominateur** $\neq 0$ ;
- **sous une racine carrée** (paire) : $\geq 0$ ;
- **dans un logarithme** : $> 0$.
Ex.
- $f(x) = \dfrac{1}{x^2 - 4}$ : $D_f = \mathbb{R} \setminus \{-2 ; 2\}$
- $g(x) = \sqrt{6 - 2x}$ : $6 - 2x \geq 0 \Rightarrow D_g = \,]-\infty ; 3]$
- $h(x) = \dfrac{\sqrt{x}}{x - 1}$ : $x \geq 0$ et $x \neq 1$ → $D_h = [0 ; 1[ \,\cup\, ]1 ; +\infty[$
- $k(x) = \log(x + 2)$ : $D_k = \,]-2 ; +\infty[$`,
r`The **domain** $D_f$ = all $x$ for which $f(x)$ exists. Rules:
- **denominator** $\neq 0$;
- **under a square root** (even root): $\geq 0$;
- **inside a logarithm**: $> 0$.
E.g.
- $f(x) = \dfrac{1}{x^2 - 4}$: $D_f = \mathbb{R} \setminus \{-2 , 2\}$
- $g(x) = \sqrt{6 - 2x}$: $6 - 2x \geq 0 \Rightarrow D_g = \,]-\infty ; 3]$
- $h(x) = \dfrac{\sqrt{x}}{x - 1}$: $x \geq 0$ and $x \neq 1$ → $D_h = [0 ; 1[ \,\cup\, ]1 ; +\infty[$
- $k(x) = \log(x + 2)$: $D_k = \,]-2 ; +\infty[$`),

c("m1-variations", "Croissance, décroissance, extremums, parité", "Increasing, decreasing, extrema, even and odd functions",
"croissante decroissante variations monotone tableau de variations extremum maximum minimum paire impaire parite symetrie increasing decreasing extremum maximum minimum even odd function symmetry",
r`- $f$ **croissante** sur $I$ : si $a < b$ alors $f(a) \leq f(b)$ (la courbe monte). **Décroissante** : elle descend.
- **Maximum** $M$ en $x_0$ : $f(x) \leq f(x_0)$ pour tout $x$ (proche : maximum local). Idem minimum.
- **Tableau de variations** : flèches ↗ ↘ avec les valeurs aux bornes et aux extremums.
- **Paire** : $f(-x) = f(x)$ → symétrique par rapport à l'axe $Oy$ (ex. $x^2$, $|x|$, $\cos x$).
- **Impaire** : $f(-x) = -f(x)$ → symétrique par rapport à l'origine (ex. $x^3$, $\frac{1}{x}$, $\sin x$).
Ex. $f(x) = x^2 - 4x$ : décroissante sur $]-\infty ; 2]$, croissante sur $[2 ; +\infty[$, minimum $f(2) = -4$.`,
r`- $f$ **increasing** on $I$: if $a < b$ then $f(a) \leq f(b)$ (the curve goes up). **Decreasing**: it goes down.
- **Maximum** $M$ at $x_0$: $f(x) \leq f(x_0)$ for all $x$ (nearby only: local maximum). Same for minimum.
- **Variation table**: arrows ↗ ↘ with the values at the ends and at the extrema.
- **Even**: $f(-x) = f(x)$ → symmetric about the $y$-axis (e.g. $x^2$, $|x|$, $\cos x$).
- **Odd**: $f(-x) = -f(x)$ → symmetric about the origin (e.g. $x^3$, $\frac{1}{x}$, $\sin x$).
E.g. $f(x) = x^2 - 4x$: decreasing on $]-\infty ; 2]$, increasing on $[2 ; +\infty[$, minimum $f(2) = -4$.`),

c("m1-fonction-quadratique", "Fonction du 2e degré (parabole)", "Quadratic function (parabola)",
"fonction quadratique second degre parabole sommet axe de symetrie zeros ouverture concavite quadratic function parabola vertex axis of symmetry zeros",
r`$f(x) = ax^2 + bx + c$, $a \neq 0$. Son graphe est une **parabole**.
- $a > 0$ : ouverte vers le haut (∪) ; $a < 0$ : vers le bas (∩). $|a|$ grand → parabole étroite.
- **Sommet** $S\left(-\frac{b}{2a} ; f\left(-\frac{b}{2a}\right)\right)$, **axe de symétrie** $x = -\frac{b}{2a}$.
- **Ordonnée à l'origine** : $c$. **Zéros** : solutions de $ax^2 + bx + c = 0$ ($\Delta$).
Ex. $f(x) = -x^2 + 2x + 3 = -(x-3)(x+1)$ : ouverte vers le bas, zéros $-1$ et $3$, sommet $(1 ; 4)$ (maximum), ordonnée à l'origine $3$.
**Trouver $f$ depuis le graphe** : avec le sommet $(\alpha;\beta)$ → $f(x) = a(x-\alpha)^2 + \beta$ ; avec les zéros → $f(x) = a(x - x_1)(x - x_2)$ ; puis un autre point donne $a$.`,
r`$f(x) = ax^2 + bx + c$, $a \neq 0$. Its graph is a **parabola**.
- $a > 0$: opens upwards (∪); $a < 0$: downwards (∩). Large $|a|$ → narrow parabola.
- **Vertex** $S\left(-\frac{b}{2a} ; f\left(-\frac{b}{2a}\right)\right)$, **axis of symmetry** $x = -\frac{b}{2a}$.
- **y-intercept**: $c$. **Zeros**: solutions of $ax^2 + bx + c = 0$ ($\Delta$).
E.g. $f(x) = -x^2 + 2x + 3 = -(x-3)(x+1)$: opens downwards, zeros $-1$ and $3$, vertex $(1 ; 4)$ (maximum), y-intercept $3$.
**Finding $f$ from the graph**: with the vertex $(\alpha;\beta)$ → $f(x) = a(x-\alpha)^2 + \beta$; with the zeros → $f(x) = a(x - x_1)(x - x_2)$; then one more point gives $a$.`),

c("m1-intersection-fonctions", "Intersection de deux graphes", "Intersection of two graphs",
"intersection deux fonctions graphes droite parabole point commun resoudre f(x)=g(x) intersection of graphs line and parabola meeting points",
r`Les points d'intersection des graphes de $f$ et $g$ ont pour abscisses les solutions de $f(x) = g(x)$ ; l'ordonnée est $f(x)$.
Ex. parabole $f(x) = x^2 - 1$ et droite $g(x) = x + 1$ :
$x^2 - 1 = x + 1 \Rightarrow x^2 - x - 2 = 0 \Rightarrow (x - 2)(x + 1) = 0$
→ $x = 2$ : point $(2 ; 3)$ ; $x = -1$ : point $(-1 ; 0)$.
Nombre de points droite/parabole : $\Delta > 0$ → 2 ; $\Delta = 0$ → 1 (droite **tangente**) ; $\Delta < 0$ → aucun.
$f(x) > g(x)$ : là où le graphe de $f$ est **au-dessus** de celui de $g$.`,
r`The intersection points of the graphs of $f$ and $g$ have $x$-coordinates that solve $f(x) = g(x)$; the $y$-coordinate is $f(x)$.
E.g. parabola $f(x) = x^2 - 1$ and line $g(x) = x + 1$:
$x^2 - 1 = x + 1 \Rightarrow x^2 - x - 2 = 0 \Rightarrow (x - 2)(x + 1) = 0$
→ $x = 2$: point $(2 ; 3)$; $x = -1$: point $(-1 ; 0)$.
Line/parabola: $\Delta > 0$ → 2 points; $\Delta = 0$ → 1 (the line is **tangent**); $\Delta < 0$ → none.
$f(x) > g(x)$: where the graph of $f$ is **above** the graph of $g$.`),

c("m1-racine-inverse", "Fonction racine carrée et fonction inverse", "Square root function and reciprocal function",
"fonction racine carree fonction inverse 1/x hyperbole asymptote square root function reciprocal function hyperbola asymptote",
r`**Racine carrée** $f(x) = \sqrt{x}$ : $D_f = [0 ; +\infty[$, croissante, $f(0) = 0$, $f(1) = 1$, $f(4) = 2$. Demi-parabole couchée (réciproque de $x^2$ sur $x \geq 0$).
**Inverse** $g(x) = \dfrac{1}{x}$ : $D_g = \mathbb{R}^*$ ($x \neq 0$), graphe = **hyperbole**, impaire, décroissante sur $]-\infty ; 0[$ et sur $]0 ; +\infty[$ (mais pas sur $\mathbb{R}^*$ entier !).
Asymptotes : verticale $x = 0$, horizontale $y = 0$.
Intersection avec une droite : ex. $\frac{1}{x} = x \Rightarrow x^2 = 1 \Rightarrow x = \pm 1$ (avec $x \neq 0$) ; $\sqrt{x} = x - 2$ : élever au carré puis vérifier → $x = 4$.`,
r`**Square root** $f(x) = \sqrt{x}$: $D_f = [0 ; +\infty[$, increasing, $f(0) = 0$, $f(1) = 1$, $f(4) = 2$. Half a parabola lying on its side (inverse of $x^2$ for $x \geq 0$).
**Reciprocal** $g(x) = \dfrac{1}{x}$: $D_g = \mathbb{R}^*$ ($x \neq 0$), graph = **hyperbola**, odd, decreasing on $]-\infty ; 0[$ and on $]0 ; +\infty[$ (but not on all of $\mathbb{R}^*$!).
Asymptotes: vertical $x = 0$, horizontal $y = 0$.
Intersection with a line: e.g. $\frac{1}{x} = x \Rightarrow x^2 = 1 \Rightarrow x = \pm 1$ ($x \neq 0$); $\sqrt{x} = x - 2$: square, then check → $x = 4$.`),

c("m1-homographique", "Fonctions homographiques et asymptotes", "Rational functions (ax+b)/(cx+d) and asymptotes",
"fonction homographique asymptote verticale horizontale ax+b cx+d hyperbole reciproque rational function vertical horizontal asymptote hyperbola",
r`$f(x) = \dfrac{ax + b}{cx + d}$ avec $c \neq 0$ et $ad - bc \neq 0$. Graphe : une **hyperbole**.
- Domaine : $x \neq -\frac{d}{c}$ → **asymptote verticale** $x = -\frac{d}{c}$.
- **Asymptote horizontale** $y = \frac{a}{c}$ (quand $x \to \pm\infty$).
- Zéro : $x = -\frac{b}{a}$ ; ordonnée à l'origine $\frac{b}{d}$.
- Centre de symétrie : l'intersection des asymptotes.
Ex. $f(x) = \dfrac{2x - 1}{x + 3}$ : AV $x = -3$, AH $y = 2$, zéro $x = \frac{1}{2}$, $f(0) = -\frac{1}{3}$.
**Réciproque** : $y = \frac{2x - 1}{x + 3} \Rightarrow xy + 3y = 2x - 1 \Rightarrow x(y - 2) = -1 - 3y \Rightarrow f^{-1}(x) = \dfrac{-3x - 1}{x - 2}$.`,
r`$f(x) = \dfrac{ax + b}{cx + d}$ with $c \neq 0$ and $ad - bc \neq 0$. Graph: a **hyperbola**.
- Domain: $x \neq -\frac{d}{c}$ → **vertical asymptote** $x = -\frac{d}{c}$.
- **Horizontal asymptote** $y = \frac{a}{c}$ (as $x \to \pm\infty$).
- Zero: $x = -\frac{b}{a}$; y-intercept $\frac{b}{d}$.
- Centre of symmetry: where the asymptotes meet.
E.g. $f(x) = \dfrac{2x - 1}{x + 3}$: VA $x = -3$, HA $y = 2$, zero $x = \frac{1}{2}$, $f(0) = -\frac{1}{3}$.
**Inverse**: $y = \frac{2x - 1}{x + 3} \Rightarrow xy + 3y = 2x - 1 \Rightarrow x(y - 2) = -1 - 3y \Rightarrow f^{-1}(x) = \dfrac{-3x - 1}{x - 2}$.`),

c("m1-composition", "Composition de fonctions", "Composition of functions",
"composition composee fonctions rond g o f decomposer composition of functions composite function g of f",
r`$(g \circ f)(x) = g(f(x))$ : on applique **d'abord $f$**, puis $g$ (on lit de droite à gauche).
Ex. $f(x) = x + 1$, $g(x) = x^2$ :
- $(g \circ f)(x) = g(x + 1) = (x+1)^2$
- $(f \circ g)(x) = f(x^2) = x^2 + 1$
→ en général $g \circ f \neq f \circ g$.
Domaine : $x \in D_f$ **et** $f(x) \in D_g$. Ex. $\sqrt{x - 3}$ = $g \circ f$ avec $f(x) = x - 3$, $g(x) = \sqrt{x}$ → il faut $x \geq 3$.
**Décomposer** : $h(x) = \dfrac{1}{(2x - 5)^3}$ = $g \circ f$ avec $f(x) = 2x - 5$ et $g(x) = \dfrac{1}{x^3}$.`,
r`$(g \circ f)(x) = g(f(x))$: apply **$f$ first**, then $g$ (read right to left).
E.g. $f(x) = x + 1$, $g(x) = x^2$:
- $(g \circ f)(x) = g(x + 1) = (x+1)^2$
- $(f \circ g)(x) = f(x^2) = x^2 + 1$
→ in general $g \circ f \neq f \circ g$.
Domain: $x \in D_f$ **and** $f(x) \in D_g$. E.g. $\sqrt{x - 3}$ = $g \circ f$ with $f(x) = x - 3$, $g(x) = \sqrt{x}$ → need $x \geq 3$.
**Decomposing**: $h(x) = \dfrac{1}{(2x - 5)^3}$ = $g \circ f$ with $f(x) = 2x - 5$ and $g(x) = \dfrac{1}{x^3}$.`),

c("m1-reciproque", "Bijection et fonction réciproque", "Bijections and inverse functions",
"bijection bijective injective surjective reciproque fonction reciproque f-1 inverse symetrie y=x bijection injective surjective inverse function",
r`- **Injective** : deux $x$ différents ont des images différentes (toute horizontale coupe le graphe au plus une fois).
- **Surjective** sur $B$ : tout $y \in B$ a au moins une préimage.
- **Bijective** de $A$ vers $B$ : chaque $y \in B$ a **exactement une** préimage dans $A$.
Alors la **réciproque** $f^{-1}$ va de $B$ vers $A$ : $f^{-1}(y) = x \iff f(x) = y$, et $f(f^{-1}(x)) = x$.
**Calcul** : écrire $y = f(x)$, isoler $x$, puis échanger les noms.
Ex. $f(x) = 2x + 3$ : $x = \frac{y - 3}{2}$ → $f^{-1}(x) = \frac{x - 3}{2}$.
Ex. $f(x) = x^2$ n'est pas bijective sur $\mathbb{R}$, mais l'est de $[0;+\infty[$ vers $[0;+\infty[$, réciproque $\sqrt{x}$.
Les graphes de $f$ et $f^{-1}$ sont **symétriques par rapport à la droite $y = x$**.
⚠️ $f^{-1}(x) \neq \frac{1}{f(x)}$.`,
r`- **Injective** (one-to-one): different $x$ give different images (every horizontal line meets the graph at most once).
- **Surjective** onto $B$ (onto): every $y \in B$ has at least one preimage.
- **Bijective** from $A$ to $B$: each $y \in B$ has **exactly one** preimage in $A$.
Then the **inverse** $f^{-1}$ goes from $B$ to $A$: $f^{-1}(y) = x \iff f(x) = y$, and $f(f^{-1}(x)) = x$.
**How to find it**: write $y = f(x)$, solve for $x$, then swap the names.
E.g. $f(x) = 2x + 3$: $x = \frac{y - 3}{2}$ → $f^{-1}(x) = \frac{x - 3}{2}$.
E.g. $f(x) = x^2$ is not bijective on $\mathbb{R}$, but it is from $[0;+\infty[$ to $[0;+\infty[$, inverse $\sqrt{x}$.
The graphs of $f$ and $f^{-1}$ are **mirror images in the line $y = x$**.
⚠️ $f^{-1}(x) \neq \frac{1}{f(x)}$.`),

c("m1-transformations", "Transformations de graphes (translations, symétries, dilatations)", "Graph transformations (shifts, reflections, stretches)",
"transformation graphe translation symetrie dilatation decalage f(x)+k f(x-a) -f(x) f(-x) graph transformation shift translation reflection stretch",
r`À partir du graphe de $f$ :
- $f(x) + k$ : translation **verticale** de $k$ (vers le haut si $k > 0$).
- $f(x - a)$ : translation **horizontale** de $a$ (vers la **droite** si $a > 0$ ⚠️).
- $-f(x)$ : symétrie par rapport à l'axe $Ox$.
- $f(-x)$ : symétrie par rapport à l'axe $Oy$.
- $k \cdot f(x)$ : dilatation verticale (facteur $k$).
- $f(kx)$ : contraction horizontale (facteur $\frac{1}{k}$).
Ex. $g(x) = (x - 2)^2 + 3$ : la parabole $x^2$ décalée de 2 à droite et 3 en haut → sommet $(2;3)$.
Ex. $h(x) = -|x + 1|$ : le « V » de $|x|$ décalé de 1 à gauche, puis retourné.`,
r`Starting from the graph of $f$:
- $f(x) + k$: **vertical** shift by $k$ (up if $k > 0$).
- $f(x - a)$: **horizontal** shift by $a$ (to the **right** if $a > 0$ ⚠️).
- $-f(x)$: reflection in the $x$-axis.
- $f(-x)$: reflection in the $y$-axis.
- $k \cdot f(x)$: vertical stretch (factor $k$).
- $f(kx)$: horizontal squeeze (factor $\frac{1}{k}$).
E.g. $g(x) = (x - 2)^2 + 3$: the parabola $x^2$ moved 2 right and 3 up → vertex $(2;3)$.
E.g. $h(x) = -|x + 1|$: the "V" of $|x|$ moved 1 left, then flipped upside down.`),

c("m1-fonctions-polynomiales", "Étude de fonctions polynomiales", "Polynomial functions: zeros, sign, graph",
"fonction polynomiale polynome zeros multiplicite racine double signe comportement a l infini graphe etude polynomial function zeros multiplicity end behaviour sign",
r`Pour étudier $f(x) = $ polynôme :
1. **Factoriser** (racine évidente, division, $\Delta$).
2. **Zéros** et leur **multiplicité** : racine simple → la courbe **traverse** l'axe ; racine double → elle le **touche** (rebondit).
3. **Tableau des signes** (où $f > 0$ : au-dessus de l'axe).
4. **Comportement à l'infini** : comme le terme dominant $a_n x^n$.
Ex. $f(x) = x^3 - x^2 - 4x + 4 = (x-1)(x-2)(x+2)$ : zéros $-2, 1, 2$ ; $f(0) = 4$ ; signe : $- , + , - , +$ ; quand $x \to +\infty$, $f \to +\infty$.
Ex. $g(x) = (x - 1)^2(x + 3)$ : touche l'axe en $x = 1$, le traverse en $x = -3$.`,
r`To study a polynomial function $f$:
1. **Factorise** (obvious root, division, $\Delta$).
2. **Zeros** and their **multiplicity**: simple root → the curve **crosses** the axis; double root → it **touches** (bounces).
3. **Sign table** (where $f > 0$: above the axis).
4. **End behaviour**: like the leading term $a_n x^n$.
E.g. $f(x) = x^3 - x^2 - 4x + 4 = (x-1)(x-2)(x+2)$: zeros $-2, 1, 2$; $f(0) = 4$; signs $- , + , - , +$; as $x \to +\infty$, $f \to +\infty$.
E.g. $g(x) = (x - 1)^2(x + 3)$: touches the axis at $x = 1$, crosses at $x = -3$.`),

c("m1-exponentielle", "Fonction exponentielle", "Exponential function",
"exponentielle fonction exponentielle a puissance x croissance base e nombre e exponential function growth base e euler number",
r`$f(x) = a^x$ avec $a > 0$, $a \neq 1$. $D_f = \mathbb{R}$, $f(x) > 0$ toujours, $f(0) = 1$.
- $a > 1$ : croissante (croissance exponentielle) ; $0 < a < 1$ : décroissante.
- Asymptote horizontale $y = 0$.
**Règles** : $a^x \cdot a^y = a^{x+y}$, $\frac{a^x}{a^y} = a^{x-y}$, $(a^x)^y = a^{xy}$, $a^{-x} = \frac{1}{a^x}$.
Le nombre $e \approx 2{,}718$ donne $e^x$ (exponentielle « naturelle »).
Ex. $2^3 = 8$, $2^{-1} = \frac{1}{2}$, $\left(\frac{1}{2}\right)^x = 2^{-x}$.
$a^x = a^y \iff x = y$ : $2^{x+1} = 32 = 2^5 \Rightarrow x = 4$.`,
r`$f(x) = a^x$ with $a > 0$, $a \neq 1$. $D_f = \mathbb{R}$, $f(x) > 0$ always, $f(0) = 1$.
- $a > 1$: increasing (exponential growth); $0 < a < 1$: decreasing.
- Horizontal asymptote $y = 0$.
**Rules**: $a^x \cdot a^y = a^{x+y}$, $\frac{a^x}{a^y} = a^{x-y}$, $(a^x)^y = a^{xy}$, $a^{-x} = \frac{1}{a^x}$.
The number $e \approx 2.718$ gives $e^x$ (the "natural" exponential).
E.g. $2^3 = 8$, $2^{-1} = \frac{1}{2}$, $\left(\frac{1}{2}\right)^x = 2^{-x}$.
$a^x = a^y \iff x = y$: $2^{x+1} = 32 = 2^5 \Rightarrow x = 4$.`),

c("m1-logarithme", "Logarithmes : définition et propriétés", "Logarithms: definition and rules",
"logarithme log ln logarithme naturel decimal base proprietes changement de base logarithm log ln natural logarithm rules change of base",
r`$\log_a(x)$ est **l'exposant** qu'il faut mettre à $a$ pour obtenir $x$ : $\log_a(x) = y \iff a^y = x$ ($x > 0$, $a > 0$, $a \neq 1$).
Ex. $\log_2(8) = 3$, $\log_{10}(1000) = 3$, $\log_3\left(\frac{1}{9}\right) = -2$, $\log_a(1) = 0$, $\log_a(a) = 1$.
$\log$ = base 10 ; $\ln$ = base $e$. $\log_a$ est la **réciproque** de $a^x$.
**Propriétés** :
- $\log_a(xy) = \log_a x + \log_a y$
- $\log_a\left(\frac{x}{y}\right) = \log_a x - \log_a y$
- $\log_a(x^n) = n \log_a x$
- **Changement de base** : $\log_a x = \dfrac{\ln x}{\ln a}$
⚠️ $\log(x + y) \neq \log x + \log y$.`,
r`$\log_a(x)$ is **the exponent** you put on $a$ to get $x$: $\log_a(x) = y \iff a^y = x$ ($x > 0$, $a > 0$, $a \neq 1$).
E.g. $\log_2(8) = 3$, $\log_{10}(1000) = 3$, $\log_3\left(\frac{1}{9}\right) = -2$, $\log_a(1) = 0$, $\log_a(a) = 1$.
$\log$ = base 10; $\ln$ = base $e$. $\log_a$ is the **inverse** of $a^x$.
**Rules**:
- $\log_a(xy) = \log_a x + \log_a y$
- $\log_a\left(\frac{x}{y}\right) = \log_a x - \log_a y$
- $\log_a(x^n) = n \log_a x$
- **Change of base**: $\log_a x = \dfrac{\ln x}{\ln a}$
⚠️ $\log(x + y) \neq \log x + \log y$.`),

c("m1-equations-exp-log", "Équations exponentielles et logarithmiques", "Exponential and logarithmic equations",
"equation exponentielle equation logarithmique resoudre 2^x ln log exponential equation logarithmic equation solve",
r`**Exponentielles** :
- même base : $3^{2x - 1} = 27 = 3^3 \Rightarrow 2x - 1 = 3 \Rightarrow x = 2$
- sinon, prendre le log : $5^x = 12 \Rightarrow x = \dfrac{\ln 12}{\ln 5} \approx 1{,}544$
- changement de variable : $4^x - 3 \cdot 2^x + 2 = 0$, $t = 2^x > 0$ : $t^2 - 3t + 2 = 0 \Rightarrow t = 1$ ou $2 \Rightarrow x = 0$ ou $1$.
**Logarithmiques** : d'abord le **domaine** (arguments $> 0$), puis $\log_a A = \log_a B \iff A = B$.
$\log_2(x) + \log_2(x - 2) = 3$ ($x > 2$) : $\log_2(x(x-2)) = 3 \Rightarrow x^2 - 2x = 8 \Rightarrow x = 4$ ou $x = -2$ (rejeté) → $S = \{4\}$.`,
r`**Exponential**:
- same base: $3^{2x - 1} = 27 = 3^3 \Rightarrow 2x - 1 = 3 \Rightarrow x = 2$
- otherwise take logs: $5^x = 12 \Rightarrow x = \dfrac{\ln 12}{\ln 5} \approx 1.544$
- substitution: $4^x - 3 \cdot 2^x + 2 = 0$, $t = 2^x > 0$: $t^2 - 3t + 2 = 0 \Rightarrow t = 1$ or $2 \Rightarrow x = 0$ or $1$.
**Logarithmic**: first the **domain** (arguments $> 0$), then $\log_a A = \log_a B \iff A = B$.
$\log_2(x) + \log_2(x - 2) = 3$ ($x > 2$): $\log_2(x(x-2)) = 3 \Rightarrow x^2 - 2x = 8 \Rightarrow x = 4$ or $x = -2$ (rejected) → $S = \{4\}$.`),

c("m1-croissance-exp", "Croissance et décroissance exponentielles (intérêts, demi-vie)", "Exponential growth and decay (interest, half-life)",
"croissance exponentielle decroissance interets composes demi-vie taux pourcentage modele population exponential growth decay compound interest half-life rate model",
r`Une grandeur qui est **multipliée par le même facteur** à chaque période : $N(t) = N_0 \cdot q^t$.
- Hausse de $p\%$ par période : $q = 1 + \frac{p}{100}$ ; baisse de $p\%$ : $q = 1 - \frac{p}{100}$.
- **Intérêts composés** : $C_n = C_0 (1 + i)^n$. 1000 CHF à 2 % pendant 10 ans : $1000 \cdot 1{,}02^{10} \approx 1218{,}99$ CHF.
- **Demi-vie** $T$ : $N(t) = N_0 \left(\frac{1}{2}\right)^{t/T}$. Carbone 14 ($T \approx 5730$ ans) : après 11 460 ans, il en reste $\frac{1}{4}$.
- **Temps de doublement** : résoudre $q^t = 2 \Rightarrow t = \dfrac{\ln 2}{\ln q}$ (à 2 % : $\approx 35$ périodes).`,
r`A quantity **multiplied by the same factor** each period: $N(t) = N_0 \cdot q^t$.
- Increase of $p\%$ per period: $q = 1 + \frac{p}{100}$; decrease of $p\%$: $q = 1 - \frac{p}{100}$.
- **Compound interest**: $C_n = C_0 (1 + i)^n$. CHF 1000 at 2% for 10 years: $1000 \cdot 1.02^{10} \approx 1218.99$ CHF.
- **Half-life** $T$: $N(t) = N_0 \left(\frac{1}{2}\right)^{t/T}$. Carbon-14 ($T \approx 5730$ years): after 11,460 years, $\frac{1}{4}$ is left.
- **Doubling time**: solve $q^t = 2 \Rightarrow t = \dfrac{\ln 2}{\ln q}$ (at 2%: $\approx 35$ periods).`),

c("m1-suites", "Suites arithmétiques et géométriques", "Arithmetic and geometric sequences",
"suite suites arithmetique geometrique raison terme general somme des termes sequence arithmetic geometric common difference ratio nth term sum",
r`**Arithmétique** (on ajoute $r$) : $u_{n+1} = u_n + r$, $u_n = u_0 + nr$.
Somme : $u_0 + \dots + u_n = (n+1) \cdot \dfrac{u_0 + u_n}{2}$. Ex. $1 + 2 + \dots + 100 = 100 \cdot \frac{101}{2} = 5050$.
**Géométrique** (on multiplie par $q$) : $u_{n+1} = q \cdot u_n$, $u_n = u_0 \cdot q^n$.
Somme : $u_0 + \dots + u_n = u_0 \cdot \dfrac{1 - q^{n+1}}{1 - q}$ ($q \neq 1$). Ex. $1 + 2 + 4 + \dots + 2^9 = \frac{1 - 2^{10}}{1 - 2} = 1023$.
Reconnaître : différences constantes → arithmétique ; quotients constants → géométrique.
Ex. $3, 7, 11, 15$ : arithmétique, $r = 4$ ; $5, 15, 45$ : géométrique, $q = 3$.`,
r`**Arithmetic** (add $r$): $u_{n+1} = u_n + r$, $u_n = u_0 + nr$.
Sum: $u_0 + \dots + u_n = (n+1) \cdot \dfrac{u_0 + u_n}{2}$. E.g. $1 + 2 + \dots + 100 = 100 \cdot \frac{101}{2} = 5050$.
**Geometric** (multiply by $q$): $u_{n+1} = q \cdot u_n$, $u_n = u_0 \cdot q^n$.
Sum: $u_0 + \dots + u_n = u_0 \cdot \dfrac{1 - q^{n+1}}{1 - q}$ ($q \neq 1$). E.g. $1 + 2 + 4 + \dots + 2^9 = \frac{1 - 2^{10}}{1 - 2} = 1023$.
Recognise: constant differences → arithmetic; constant ratios → geometric.
E.g. $3, 7, 11, 15$: arithmetic, $r = 4$; $5, 15, 45$: geometric, $q = 3$.`),
];
