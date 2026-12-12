// Maths M1 niveau avancé (suite). Source: programme de mathématiques niveau avancé École Moser / Collège de Genève MA1-MA2.
import { mk } from "./k.js";
const c = mk("ma"), r = String.raw;
export const MATHS_M1D = [
c("m1-arithmetique", "Divisibilité, nombres premiers, PGCD et PPCM", "Divisibility, primes, GCD and LCM",
"arithmetique divisibilite diviseur multiple nombre premier decomposition en facteurs premiers pgcd ppcm algorithme d euclide criteres de divisibilite gcd lcm prime factorisation euclidean algorithm",
r`- **Nombre premier** : exactement deux diviseurs (1 et lui-même) : 2, 3, 5, 7, 11, 13… (1 n'est pas premier).
- **Décomposition** : $360 = 2^3 \cdot 3^2 \cdot 5$ ; $84 = 2^2 \cdot 3 \cdot 7$.
- **PGCD** = produit des facteurs **communs** avec le **plus petit** exposant : $\text{pgcd}(360; 84) = 2^2 \cdot 3 = 12$.
- **PPCM** = tous les facteurs avec le **plus grand** exposant : $\text{ppcm}(360; 84) = 2^3 \cdot 3^2 \cdot 5 \cdot 7 = 2520$.
- $\text{pgcd}(a;b) \cdot \text{ppcm}(a;b) = a \cdot b$.
- **Algorithme d'Euclide** : $\text{pgcd}(a;b) = \text{pgcd}(b; a \bmod b)$ : $\text{pgcd}(360;84)$ : $360 = 4\cdot84 + 24$, $84 = 3\cdot24 + 12$, $24 = 2\cdot12 + 0$ → **12**.
- Critères : par 3 (somme des chiffres divisible par 3), par 4 (deux derniers chiffres), par 9, par 11 (somme alternée).
Usages : simplifier une fraction (÷ pgcd), dénominateur commun (ppcm).`,
r`- **Prime number**: exactly two divisors (1 and itself): 2, 3, 5, 7, 11, 13… (1 is not prime).
- **Factorisation**: $360 = 2^3 \cdot 3^2 \cdot 5$; $84 = 2^2 \cdot 3 \cdot 7$.
- **GCD** = product of **common** factors with the **smallest** exponent: $\gcd(360, 84) = 2^2 \cdot 3 = 12$.
- **LCM** = all factors with the **largest** exponent: $\text{lcm}(360, 84) = 2^3 \cdot 3^2 \cdot 5 \cdot 7 = 2520$.
- $\gcd(a,b) \cdot \text{lcm}(a,b) = a \cdot b$.
- **Euclidean algorithm**: $\gcd(a,b) = \gcd(b, a \bmod b)$: $360 = 4\cdot84 + 24$, $84 = 3\cdot24 + 12$, $24 = 2\cdot12 + 0$ → **12**.
- Tests: by 3 (digit sum divisible by 3), by 4 (last two digits), by 9, by 11 (alternating sum).
Uses: simplify a fraction (÷ gcd), common denominator (lcm).`),

c("m1-parite-fonctions", "Fonctions paires et impaires (symétries)", "Even and odd functions (symmetry)",
"fonction paire impaire parite symetrie axe des ordonnees symetrie centrale origine f(-x) even odd function symmetry",
r`- $f$ **paire** : $f(-x) = f(x)$ pour tout $x$ du domaine (domaine symétrique) → graphe **symétrique par rapport à l'axe $Oy$**. Ex. $x^2$, $x^4$, $|x|$, $\cos x$.
- $f$ **impaire** : $f(-x) = -f(x)$ → graphe **symétrique par rapport à l'origine**. Ex. $x$, $x^3$, $\frac{1}{x}$, $\sin x$, $\tan x$.
- Ni l'un ni l'autre : $x^2 + x$ (car $f(-x) = x^2 - x$).
**Méthode** : calculer $f(-x)$ et comparer.
Ex. $f(x) = x^3 - 2x$ : $f(-x) = -x^3 + 2x = -(x^3 - 2x) = -f(x)$ → **impaire**.
Un polynôme qui n'a que des puissances paires est pair, que des puissances impaires est impair.
Intérêt : n'étudier $f$ que pour $x \geq 0$ et compléter par symétrie.`,
r`- $f$ **even**: $f(-x) = f(x)$ for all $x$ in the domain (symmetric domain) → graph **symmetric about the $y$-axis**. E.g. $x^2$, $x^4$, $|x|$, $\cos x$.
- $f$ **odd**: $f(-x) = -f(x)$ → graph **symmetric about the origin**. E.g. $x$, $x^3$, $\frac{1}{x}$, $\sin x$, $\tan x$.
- Neither: $x^2 + x$ (since $f(-x) = x^2 - x$).
**Method**: compute $f(-x)$ and compare.
E.g. $f(x) = x^3 - 2x$: $f(-x) = -x^3 + 2x = -(x^3 - 2x) = -f(x)$ → **odd**.
A polynomial with only even powers is even; only odd powers, odd.
Use: study $f$ for $x \geq 0$ only and complete by symmetry.`),

c("m1-fonctions-morceaux", "Fonctions définies par morceaux et fonction valeur absolue", "Piecewise functions and the absolute value function",
"fonction definie par morceaux fonction valeur absolue graphe de |x| tarif par tranches continuite piecewise function absolute value graph",
r`Une **fonction définie par morceaux** a une expression différente selon l'intervalle :
$f(x) = \begin{cases} x + 2 & \text{si } x < 0 \\ 2 - x^2 & \text{si } x \geq 0 \end{cases}$ → $f(-3) = -1$, $f(1) = 1$.
**Valeur absolue** : $|x| = \begin{cases} x & \text{si } x \geq 0 \\ -x & \text{si } x < 0 \end{cases}$ → graphe en **V**, sommet $(0;0)$.
- $|x - a|$ = **distance** entre $x$ et $a$.
- $g(x) = |x - 2| - 1$ : V décalé de 2 à droite et 1 vers le bas, sommet $(2; -1)$.
- $|f(x)|$ : on **replie** vers le haut les parties du graphe sous l'axe $Ox$.
Pour étudier $|2x - 6|$ : il change d'expression en $x = 3$ → $-2x + 6$ si $x < 3$, $2x - 6$ si $x \geq 3$.
Exemples concrets : tarifs par tranches, impôt progressif. **Continuité** : vérifier si les morceaux se rejoignent aux bornes.`,
r`A **piecewise function** has a different formula on each interval:
$f(x) = \begin{cases} x + 2 & \text{if } x < 0 \\ 2 - x^2 & \text{if } x \geq 0 \end{cases}$ → $f(-3) = -1$, $f(1) = 1$.
**Absolute value**: $|x| = \begin{cases} x & \text{if } x \geq 0 \\ -x & \text{if } x < 0 \end{cases}$ → a **V**-shaped graph, vertex $(0,0)$.
- $|x - a|$ = **distance** between $x$ and $a$.
- $g(x) = |x - 2| - 1$: V shifted 2 right and 1 down, vertex $(2, -1)$.
- $|f(x)|$: **reflect** upward the parts of the graph below the $x$-axis.
To study $|2x - 6|$: it changes formula at $x = 3$ → $-2x + 6$ if $x < 3$, $2x - 6$ if $x \geq 3$.
Real examples: tiered prices, progressive tax. **Continuity**: check whether the pieces meet at the boundaries.`),

c("m1-aire-triangle-trigo", "Aire d'un triangle par la trigonométrie, formule de Héron", "Triangle area with trigonometry, Heron's formula",
"aire triangle quelconque formule sinus un demi a b sin gamma formule de heron demi perimetre triangle area sine formula heron formula",
r`- **Avec deux côtés et l'angle compris** : $\mathcal{A} = \dfrac{1}{2}\, a\, b \sin\gamma$.
  Ex. $a = 8$, $b = 5$, $\gamma = 30°$ : $\mathcal{A} = \frac{1}{2}\cdot 8 \cdot 5 \cdot \frac{1}{2} = 10$.
- **Formule de Héron** (trois côtés) : $s = \dfrac{a+b+c}{2}$ (demi-périmètre), $\mathcal{A} = \sqrt{s(s-a)(s-b)(s-c)}$.
  Ex. $3, 4, 5$ : $s = 6$, $\mathcal{A} = \sqrt{6 \cdot 3 \cdot 2 \cdot 1} = 6$ ✔ (triangle rectangle : $\frac{3\cdot4}{2}$).
- Classique : $\mathcal{A} = \dfrac{\text{base} \cdot \text{hauteur}}{2}$, et la hauteur $h_a = b \sin\gamma$.
- Avec le **rayon du cercle circonscrit** : $\mathcal{A} = \dfrac{abc}{4R}$ ; du cercle inscrit : $\mathcal{A} = r \cdot s$.`,
r`- **Two sides and the included angle**: $\text{Area} = \dfrac{1}{2}\, a\, b \sin\gamma$.
  E.g. $a = 8$, $b = 5$, $\gamma = 30°$: area $= \frac{1}{2}\cdot 8 \cdot 5 \cdot \frac{1}{2} = 10$.
- **Heron's formula** (three sides): $s = \dfrac{a+b+c}{2}$ (semi-perimeter), $\text{Area} = \sqrt{s(s-a)(s-b)(s-c)}$.
  E.g. $3, 4, 5$: $s = 6$, area $= \sqrt{6 \cdot 3 \cdot 2 \cdot 1} = 6$ ✔ (right triangle: $\frac{3\cdot4}{2}$).
- Classic: area $= \dfrac{\text{base} \cdot \text{height}}{2}$, with height $h_a = b \sin\gamma$.
- With the **circumradius**: area $= \dfrac{abc}{4R}$; with the inradius: area $= r \cdot s$.`),

c("m1-arc-secteur", "Longueur d'arc et aire d'un secteur (radians)", "Arc length and sector area (radians)",
"longueur d arc aire du secteur circulaire radian angle au centre perimetre cercle arc length sector area radians",
r`Avec l'angle au centre $\alpha$ **en radians** et le rayon $r$ :
- **longueur d'arc** : $\ell = r\,\alpha$ ;
- **aire du secteur** : $\mathcal{A} = \dfrac{1}{2} r^2 \alpha$.
(En degrés : $\ell = \dfrac{\alpha}{360°}\cdot 2\pi r$, $\mathcal{A} = \dfrac{\alpha}{360°}\cdot \pi r^2$.)
Ex. $r = 6$ cm, $\alpha = \dfrac{\pi}{3}$ (60°) : $\ell = 6 \cdot \frac{\pi}{3} = 2\pi \approx 6{,}28$ cm ; $\mathcal{A} = \frac{1}{2}\cdot 36 \cdot \frac{\pi}{3} = 6\pi \approx 18{,}85$ cm².
**Segment circulaire** (entre corde et arc) = secteur − triangle : $\dfrac{1}{2}r^2(\alpha - \sin\alpha)$.
C'est pour cette simplicité qu'on utilise les radians : 1 rad = angle qui intercepte un arc de longueur $r$.`,
r`With the central angle $\alpha$ **in radians** and radius $r$:
- **arc length**: $\ell = r\,\alpha$;
- **sector area**: $A = \dfrac{1}{2} r^2 \alpha$.
(In degrees: $\ell = \dfrac{\alpha}{360°}\cdot 2\pi r$, $A = \dfrac{\alpha}{360°}\cdot \pi r^2$.)
E.g. $r = 6$ cm, $\alpha = \dfrac{\pi}{3}$ (60°): $\ell = 6 \cdot \frac{\pi}{3} = 2\pi \approx 6.28$ cm; $A = \frac{1}{2}\cdot 36 \cdot \frac{\pi}{3} = 6\pi \approx 18.85$ cm².
**Circular segment** (between chord and arc) = sector − triangle: $\dfrac{1}{2}r^2(\alpha - \sin\alpha)$.
That simplicity is why radians are used: 1 rad = the angle cutting off an arc of length $r$.`),

c("m1-identites-trigo", "Identités et formules trigonométriques", "Trigonometric identities and formulas",
"identites trigonometriques formules d addition sin(a+b) cos(a+b) formules de duplication sin 2x cos 2x sin2 + cos2 = 1 tangente trigonometric identities addition formulas double angle",
r`- **Fondamentale** : $\sin^2 x + \cos^2 x = 1$ ; $\tan x = \dfrac{\sin x}{\cos x}$ ; $1 + \tan^2 x = \dfrac{1}{\cos^2 x}$.
  Ex. $\sin x = \frac{3}{5}$, $x$ aigu → $\cos x = \sqrt{1 - \frac{9}{25}} = \frac{4}{5}$, $\tan x = \frac{3}{4}$.
- **Addition** : $\sin(a \pm b) = \sin a \cos b \pm \cos a \sin b$ ; $\cos(a \pm b) = \cos a \cos b \mp \sin a \sin b$.
  Ex. $\cos 15° = \cos(45° - 30°) = \frac{\sqrt2}{2}\cdot\frac{\sqrt3}{2} + \frac{\sqrt2}{2}\cdot\frac{1}{2} = \dfrac{\sqrt6 + \sqrt2}{4}$.
- **Duplication** : $\sin 2x = 2\sin x \cos x$ ; $\cos 2x = \cos^2 x - \sin^2 x = 2\cos^2 x - 1 = 1 - 2\sin^2 x$.
**Démontrer une identité** : partir d'un membre et le transformer jusqu'à l'autre (ne pas « faire passer » de l'autre côté).
Ex. $(\sin x + \cos x)^2 = 1 + 2\sin x\cos x = 1 + \sin 2x$.`,
r`- **Fundamental**: $\sin^2 x + \cos^2 x = 1$; $\tan x = \dfrac{\sin x}{\cos x}$; $1 + \tan^2 x = \dfrac{1}{\cos^2 x}$.
  E.g. $\sin x = \frac{3}{5}$, $x$ acute → $\cos x = \sqrt{1 - \frac{9}{25}} = \frac{4}{5}$, $\tan x = \frac{3}{4}$.
- **Addition**: $\sin(a \pm b) = \sin a \cos b \pm \cos a \sin b$; $\cos(a \pm b) = \cos a \cos b \mp \sin a \sin b$.
  E.g. $\cos 15° = \cos(45° - 30°) = \frac{\sqrt2}{2}\cdot\frac{\sqrt3}{2} + \frac{\sqrt2}{2}\cdot\frac{1}{2} = \dfrac{\sqrt6 + \sqrt2}{4}$.
- **Double angle**: $\sin 2x = 2\sin x \cos x$; $\cos 2x = \cos^2 x - \sin^2 x = 2\cos^2 x - 1 = 1 - 2\sin^2 x$.
**Proving an identity**: start from one side and transform it into the other (don't move terms across).
E.g. $(\sin x + \cos x)^2 = 1 + 2\sin x\cos x = 1 + \sin 2x$.`),

c("m1-loi-binomiale", "Épreuves répétées et loi binomiale", "Repeated trials and the binomial distribution",
"epreuves repetees bernoulli loi binomiale coefficient binomial combinaisons au moins un succes probabilite k succes sur n essais binomial distribution bernoulli trials",
r`**Épreuve de Bernoulli** : deux issues, succès (probabilité $p$) ou échec ($1 - p$).
On répète $n$ fois, de façon **indépendante**. Probabilité d'avoir exactement $k$ succès :
$$P(X = k) = \binom{n}{k} p^k (1-p)^{n-k}, \quad \binom{n}{k} = \frac{n!}{k!\,(n-k)!}$$
Ex. On lance un dé 4 fois ; « obtenir exactement 2 six » : $\binom{4}{2}\left(\frac{1}{6}\right)^2\left(\frac{5}{6}\right)^2 = 6 \cdot \frac{25}{1296} \approx 0{,}116$.
**« Au moins un »** → par le contraire : $P(X \geq 1) = 1 - (1-p)^n$. Ex. au moins un six en 4 lancers : $1 - \left(\frac{5}{6}\right)^4 \approx 0{,}518$.
Espérance : $E(X) = n p$ (en moyenne $\frac{4}{6}$ six sur 4 lancers).
Arbre : chaque chemin à $k$ succès a la même probabilité, $\binom{n}{k}$ compte ces chemins.`,
r`**Bernoulli trial**: two outcomes, success (probability $p$) or failure ($1 - p$).
Repeat $n$ times **independently**. Probability of exactly $k$ successes:
$$P(X = k) = \binom{n}{k} p^k (1-p)^{n-k}, \quad \binom{n}{k} = \frac{n!}{k!\,(n-k)!}$$
E.g. Roll a die 4 times; "exactly 2 sixes": $\binom{4}{2}\left(\frac{1}{6}\right)^2\left(\frac{5}{6}\right)^2 = 6 \cdot \frac{25}{1296} \approx 0.116$.
**"At least one"** → use the complement: $P(X \geq 1) = 1 - (1-p)^n$. E.g. at least one six in 4 rolls: $1 - \left(\frac{5}{6}\right)^4 \approx 0.518$.
Expected value: $E(X) = n p$ (on average $\frac{4}{6}$ sixes in 4 rolls).
Tree: every path with $k$ successes has the same probability; $\binom{n}{k}$ counts those paths.`),

c("m1-interets-composes", "Croissance en pourcentage, intérêts composés, demi-vie", "Percentage growth, compound interest, half-life",
"interets composes capital taux croissance exponentielle pourcentage annuel doublement demi vie decroissance radioactive population compound interest half life doubling time",
r`Une grandeur qui augmente de $t\,\%$ par période est multipliée par $q = 1 + \frac{t}{100}$ : $C_n = C_0 \cdot q^n$.
- **Intérêts composés** : 5000 CHF à 3 % pendant 10 ans : $5000 \cdot 1{,}03^{10} \approx 6719{,}58$ CHF.
- **Décroissance** de $t\,\%$ : $q = 1 - \frac{t}{100}$. Voiture qui perd 15 %/an : après 3 ans, $0{,}85^3 \approx 0{,}614$ → 61,4 % de sa valeur.
- **Temps de doublement** : $q^n = 2 \Rightarrow n = \dfrac{\ln 2}{\ln q}$. À 3 % : $n = \frac{\ln 2}{\ln 1{,}03} \approx 23{,}4$ ans (règle de 70 : $70/3 \approx 23$).
- **Demi-vie** $T$ : $N(t) = N_0 \left(\frac{1}{2}\right)^{t/T}$. Carbone 14 ($T \approx 5730$ ans) : il reste 25 % après $2T \approx 11\,460$ ans.
⚠️ +10 % puis −10 % ≠ 0 % : $1{,}1 \cdot 0{,}9 = 0{,}99$ → −1 %.`,
r`A quantity growing by $t\,\%$ per period is multiplied by $q = 1 + \frac{t}{100}$: $C_n = C_0 \cdot q^n$.
- **Compound interest**: CHF 5000 at 3 % for 10 years: $5000 \cdot 1.03^{10} \approx 6719.58$ CHF.
- **Decay** by $t\,\%$: $q = 1 - \frac{t}{100}$. A car losing 15 %/year: after 3 years, $0.85^3 \approx 0.614$ → 61.4 % of its value.
- **Doubling time**: $q^n = 2 \Rightarrow n = \dfrac{\ln 2}{\ln q}$. At 3 %: $n = \frac{\ln 2}{\ln 1.03} \approx 23.4$ years (rule of 70: $70/3 \approx 23$).
- **Half-life** $T$: $N(t) = N_0 \left(\frac{1}{2}\right)^{t/T}$. Carbon-14 ($T \approx 5730$ years): 25 % remains after $2T \approx 11{,}460$ years.
⚠️ +10 % then −10 % ≠ 0 %: $1.1 \cdot 0.9 = 0.99$ → −1 %.`),

c("m1-mise-en-equation", "Résoudre un problème : mise en équation", "Solving word problems: setting up equations",
"mise en equation probleme texte inconnue choisir l inconnue traduire en equation probleme d age vitesse melange word problem setting up an equation",
r`**Méthode** :
1. Lire, repérer ce qu'on cherche → **choisir l'inconnue** ($x$ = …, avec l'unité).
2. **Traduire** chaque phrase en expression ; écrire l'**équation** (ou le système).
3. **Résoudre**.
4. **Vérifier** dans l'énoncé (pas seulement dans l'équation) et que la solution a du sens (positive, entière…).
5. **Répondre** par une phrase.
Ex. « Un père a 30 ans de plus que son fils ; dans 5 ans il aura le triple de son âge. » $x$ = âge du fils : $x + 35 = 3(x + 5)$ → $35 - 15 = 2x$ → $x = 10$. Fils 10 ans, père 40 ans (dans 5 ans : 15 et 45 = 3·15 ✔).
Ex. Rectangle de périmètre 34 et d'aire 60 : $\ell + L = 17$, $\ell L = 60$ → $\ell(17 - \ell) = 60$ → $\ell^2 - 17\ell + 60 = 0$ → $\ell = 5$, $L = 12$.
Mots-clés : « de plus que » → $+$ ; « fois » → $\cdot$ ; « le reste » → soustraction ; vitesse : $d = v\,t$.`,
r`**Method**:
1. Read, find what is asked → **choose the unknown** ($x$ = …, with its unit).
2. **Translate** each sentence into an expression; write the **equation** (or system).
3. **Solve**.
4. **Check** against the text (not just the equation) and that the answer makes sense (positive, whole…).
5. **Answer** with a sentence.
E.g. "A father is 30 years older than his son; in 5 years he will be three times as old." $x$ = son's age: $x + 35 = 3(x + 5)$ → $35 - 15 = 2x$ → $x = 10$. Son 10, father 40 (in 5 years: 15 and 45 = 3·15 ✔).
E.g. Rectangle with perimeter 34 and area 60: $w + L = 17$, $wL = 60$ → $w(17 - w) = 60$ → $w^2 - 17w + 60 = 0$ → $w = 5$, $L = 12$.
Keywords: "more than" → $+$; "times" → $\cdot$; "the rest" → subtraction; speed: $d = v\,t$.`),

c("m1-produit-scalaire", "Produit scalaire et angle entre vecteurs", "Dot product and angle between vectors",
"produit scalaire vecteurs orthogonaux angle entre deux vecteurs norme composantes perpendiculaire dot product scalar product angle between vectors orthogonal",
r`Pour $\vec u = \begin{pmatrix} u_1 \\ u_2 \end{pmatrix}$, $\vec v = \begin{pmatrix} v_1 \\ v_2 \end{pmatrix}$ :
- **Produit scalaire** : $\vec u \cdot \vec v = u_1 v_1 + u_2 v_2$ (un **nombre**) $= \|\vec u\|\,\|\vec v\| \cos\theta$.
- **Norme** : $\|\vec u\| = \sqrt{u_1^2 + u_2^2}$.
- **Angle** : $\cos\theta = \dfrac{\vec u \cdot \vec v}{\|\vec u\|\,\|\vec v\|}$.
  Ex. $\vec u = (3; 4)$, $\vec v = (4; -3)$ : $\vec u \cdot \vec v = 12 - 12 = 0$ → **orthogonaux** (90°).
  Ex. $\vec u = (1; 0)$, $\vec v = (1; 1)$ : $\cos\theta = \frac{1}{1\cdot\sqrt2}$ → $\theta = 45°$.
- $\vec u \perp \vec v \iff \vec u \cdot \vec v = 0$ ; signe positif → angle aigu, négatif → obtus.
- **Projection** de $\vec u$ sur $\vec v$ : $\dfrac{\vec u \cdot \vec v}{\|\vec v\|^2}\vec v$.
En physique : travail $W = \vec F \cdot \vec d$.`,
r`For $\vec u = \begin{pmatrix} u_1 \\ u_2 \end{pmatrix}$, $\vec v = \begin{pmatrix} v_1 \\ v_2 \end{pmatrix}$:
- **Dot product**: $\vec u \cdot \vec v = u_1 v_1 + u_2 v_2$ (a **number**) $= \|\vec u\|\,\|\vec v\| \cos\theta$.
- **Magnitude**: $\|\vec u\| = \sqrt{u_1^2 + u_2^2}$.
- **Angle**: $\cos\theta = \dfrac{\vec u \cdot \vec v}{\|\vec u\|\,\|\vec v\|}$.
  E.g. $\vec u = (3, 4)$, $\vec v = (4, -3)$: $\vec u \cdot \vec v = 12 - 12 = 0$ → **orthogonal** (90°).
  E.g. $\vec u = (1, 0)$, $\vec v = (1, 1)$: $\cos\theta = \frac{1}{1\cdot\sqrt2}$ → $\theta = 45°$.
- $\vec u \perp \vec v \iff \vec u \cdot \vec v = 0$; positive → acute angle, negative → obtuse.
- **Projection** of $\vec u$ onto $\vec v$: $\dfrac{\vec u \cdot \vec v}{\|\vec v\|^2}\vec v$.
In physics: work $W = \vec F \cdot \vec d$.`),

c("m1-asymptotes", "Asymptotes et comportement à l'infini des fonctions rationnelles", "Asymptotes and end behaviour of rational functions",
"asymptote verticale horizontale oblique fonction rationnelle comportement a l infini limite valeur interdite pole asymptote vertical horizontal rational function end behaviour",
r`Pour $f(x) = \dfrac{P(x)}{Q(x)}$ (simplifiée) :
- **Asymptote verticale** $x = a$ là où $Q(a) = 0$ (valeur interdite) : $f$ tend vers $\pm\infty$.
- **Asymptote horizontale** (comparer les degrés) :
  - $\deg P < \deg Q$ → $y = 0$ ;
  - $\deg P = \deg Q$ → $y = \dfrac{\text{coef. dominant de } P}{\text{coef. dominant de } Q}$ ;
  - $\deg P = \deg Q + 1$ → **asymptote oblique** (division polynomiale).
Ex. $f(x) = \dfrac{2x + 1}{x - 3}$ : AV $x = 3$, AH $y = 2$.
Ex. $g(x) = \dfrac{x^2 + 1}{x}= x + \dfrac{1}{x}$ : AV $x = 0$, asymptote oblique $y = x$.
⚠️ Si $P(a) = Q(a) = 0$, simplifier d'abord : $\dfrac{x^2 - 4}{x - 2} = x + 2$ a un **trou** en $x = 2$, pas d'asymptote.`,
r`For $f(x) = \dfrac{P(x)}{Q(x)}$ (simplified):
- **Vertical asymptote** $x = a$ where $Q(a) = 0$ (excluded value): $f$ goes to $\pm\infty$.
- **Horizontal asymptote** (compare degrees):
  - $\deg P < \deg Q$ → $y = 0$;
  - $\deg P = \deg Q$ → $y = \dfrac{\text{leading coef. of } P}{\text{leading coef. of } Q}$;
  - $\deg P = \deg Q + 1$ → **slant asymptote** (polynomial division).
E.g. $f(x) = \dfrac{2x + 1}{x - 3}$: VA $x = 3$, HA $y = 2$.
E.g. $g(x) = \dfrac{x^2 + 1}{x} = x + \dfrac{1}{x}$: VA $x = 0$, slant asymptote $y = x$.
⚠️ If $P(a) = Q(a) = 0$, simplify first: $\dfrac{x^2 - 4}{x - 2} = x + 2$ has a **hole** at $x = 2$, no asymptote.`),
];
