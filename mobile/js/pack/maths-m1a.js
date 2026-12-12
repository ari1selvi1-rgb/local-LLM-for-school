// Maths M1 niveau avancé (MA2), part 1: sets, logic, algebra. Source: Plan d'études du Collège de Genève / École Moser, MA1-MA2 11e-M1.
import { mk } from "./k.js";
const c = mk("ma"), r = String.raw;
export const MATHS_M1A = [
c("m1-ensembles", "Ensembles de nombres et opérations sur les ensembles", "Number sets and set operations",
"ensembles ensemble nombres naturels entiers relatifs rationnels reels irrationnels n z q r appartient inclusion union intersection difference complementaire sets set union intersection subset element",
r`**Ensembles de nombres :** $\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R}$
- $\mathbb{N} = \{0; 1; 2; \dots\}$ naturels ; $\mathbb{Z}$ entiers relatifs ; $\mathbb{Q}$ rationnels (fractions $\frac{p}{q}$) ; $\mathbb{R}$ réels.
- Irrationnels : réels qui ne sont pas des fractions, ex. $\sqrt{2}$, $\pi$.

**Symboles :** $3 \in \mathbb{N}$ (appartient), $A \subset B$ (inclus), $\emptyset$ (ensemble vide).
**Opérations :**
- $A \cup B$ (union) : dans A **ou** dans B.
- $A \cap B$ (intersection) : dans A **et** dans B.
- $A \setminus B$ (différence) : dans A mais pas dans B.
Ex. $A = \{1;2;3\}$, $B = \{2;3;4\}$ : $A \cup B = \{1;2;3;4\}$, $A \cap B = \{2;3\}$, $A \setminus B = \{1\}$.`,
r`**Number sets:** $\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R}$
- $\mathbb{N} = \{0, 1, 2, \dots\}$ natural numbers; $\mathbb{Z}$ integers; $\mathbb{Q}$ rationals (fractions $\frac{p}{q}$); $\mathbb{R}$ real numbers.
- Irrational numbers: reals that are not fractions, e.g. $\sqrt{2}$, $\pi$.

**Symbols:** $3 \in \mathbb{N}$ (is an element of), $A \subset B$ (subset), $\emptyset$ (empty set).
**Operations:**
- $A \cup B$ (union): in A **or** in B.
- $A \cap B$ (intersection): in A **and** in B.
- $A \setminus B$ (difference): in A but not in B.
E.g. $A = \{1,2,3\}$, $B = \{2,3,4\}$: $A \cup B = \{1,2,3,4\}$, $A \cap B = \{2,3\}$, $A \setminus B = \{1\}$.`),

c("m1-intervalles", "Intervalles", "Intervals",
"intervalle intervalles ouvert ferme borne crochet infini interval intervals open closed bracket infinity notation",
r`Un intervalle est un « morceau » de $\mathbb{R}$. Notation suisse/française (crochet tourné vers l'extérieur = borne exclue) :
- $[a ; b]$ : $a \leq x \leq b$ (fermé)
- $]a ; b[$ : $a < x < b$ (ouvert)
- $[a ; b[$ : $a \leq x < b$
- $]-\infty ; b]$ : $x \leq b$ ; $]a ; +\infty[$ : $x > a$
L'infini est toujours exclu : $]-\infty$ et $+\infty[$.
Ex. $-2 < x \leq 5 \iff x \in \,]-2 ; 5]$.
Union : $x < 1$ ou $x \geq 3$ $\iff x \in \,]-\infty ; 1[ \,\cup\, [3 ; +\infty[$.`,
r`An interval is a "piece" of $\mathbb{R}$. Swiss/French notation (bracket facing outwards = end excluded); in English books you also see round brackets:
- $[a ; b]$: $a \leq x \leq b$ (closed)
- $]a ; b[$ = $(a, b)$: $a < x < b$ (open)
- $[a ; b[$ = $[a, b)$: $a \leq x < b$
- $]-\infty ; b]$: $x \leq b$; $]a ; +\infty[$: $x > a$
Infinity is always excluded.
E.g. $-2 < x \leq 5 \iff x \in \,]-2 ; 5]$.
Union: $x < 1$ or $x \geq 3$ $\iff x \in \,]-\infty ; 1[ \,\cup\, [3 ; +\infty[$.`),

c("m1-logique", "Logique : propositions, implication, équivalence", "Logic: statements, implication, equivalence",
"logique proposition implication equivalence reciproque contraposee negation quantificateur pour tout il existe et ou non logic statement implies converse contrapositive negation quantifier for all there exists",
r`- **Proposition** : phrase vraie ou fausse. Connecteurs : non ($\neg$), et ($\wedge$), ou ($\vee$, ou inclusif).
- **Implication** $P \Rightarrow Q$ : « si P alors Q ». Fausse seulement si P vraie et Q fausse.
- **Réciproque** : $Q \Rightarrow P$ (pas forcément vraie !). **Contraposée** : $\neg Q \Rightarrow \neg P$ (toujours équivalente à l'implication).
- **Équivalence** $P \iff Q$ : l'implication et sa réciproque sont vraies.
- **Quantificateurs** : $\forall$ « pour tout », $\exists$ « il existe ».
- **Négation** : non($\forall x$, P) = $\exists x$ tel que non P ; non(P et Q) = (non P) ou (non Q).
Ex. « Si $x = 2$, alors $x^2 = 4$ » est vraie ; la réciproque est fausse ($x = -2$).`,
r`- **Statement**: a sentence that is true or false. Connectives: not ($\neg$), and ($\wedge$), or ($\vee$, inclusive or).
- **Implication** $P \Rightarrow Q$: "if P then Q". False only when P is true and Q is false.
- **Converse**: $Q \Rightarrow P$ (not necessarily true!). **Contrapositive**: $\neg Q \Rightarrow \neg P$ (always equivalent to the implication).
- **Equivalence** $P \iff Q$: the implication and its converse are both true.
- **Quantifiers**: $\forall$ "for all", $\exists$ "there exists".
- **Negation**: not($\forall x$, P) = $\exists x$ such that not P; not(P and Q) = (not P) or (not Q).
E.g. "If $x = 2$ then $x^2 = 4$" is true; its converse is false ($x = -2$).`),

c("m1-demonstration", "Types de démonstration", "Types of proof",
"demonstration preuve prouver absurde contre-exemple directe contraposee hypothese conclusion proof prove contradiction counterexample direct hypothesis conclusion racine 2 irrationnel",
r`Toujours séparer **hypothèse** (ce qu'on sait) et **conclusion** (ce qu'on veut montrer).
- **Directe** : on enchaîne des implications de l'hypothèse à la conclusion.
- **Par contraposée** : pour montrer $P \Rightarrow Q$, on montre $\neg Q \Rightarrow \neg P$.
- **Par l'absurde** : on suppose le contraire de la conclusion et on arrive à une contradiction. Ex. : $\sqrt{2}$ est irrationnel (si $\sqrt{2} = \frac{p}{q}$ irréductible, alors $p^2 = 2q^2$, donc $p$ pair, puis $q$ pair : contradiction).
- **Contre-exemple** : un seul exemple suffit pour montrer qu'une affirmation « pour tout » est **fausse**. Ex. « $n^2 + n + 41$ est toujours premier » : faux pour $n = 40$ ($41^2$).
⚠️ Des exemples ne **prouvent** jamais un « pour tout ».`,
r`Always separate the **hypothesis** (what you know) from the **conclusion** (what you want to show).
- **Direct proof**: chain implications from the hypothesis to the conclusion.
- **By contrapositive**: to show $P \Rightarrow Q$, show $\neg Q \Rightarrow \neg P$.
- **By contradiction**: assume the opposite of the conclusion and reach a contradiction. E.g. $\sqrt{2}$ is irrational (if $\sqrt{2} = \frac{p}{q}$ in lowest terms, then $p^2 = 2q^2$, so $p$ is even, then $q$ is even: contradiction).
- **Counterexample**: one example is enough to show a "for all" statement is **false**. E.g. "$n^2 + n + 41$ is always prime": false for $n = 40$ ($41^2$).
⚠️ Examples never **prove** a "for all" statement.`),

c("m1-polynomes", "Polynômes : vocabulaire et opérations", "Polynomials: vocabulary and operations",
"polynome polynomes degre coefficient terme dominant monome additionner multiplier polynomial polynomials degree coefficient leading term monomial",
r`Un **polynôme** en $x$ : $P(x) = a_n x^n + \dots + a_1 x + a_0$ avec $a_n \neq 0$.
- **Degré** = plus grand exposant $n$ ; $a_n$ = coefficient dominant ; $a_0$ = terme constant.
- Addition : on additionne les termes de même degré. $(3x^2 - x + 4) + (x^2 + 5x) = 4x^2 + 4x + 4$.
- Multiplication : chaque terme par chaque terme ; $\deg(P \cdot Q) = \deg P + \deg Q$.
$(x + 2)(x^2 - 3x + 1) = x^3 - 3x^2 + x + 2x^2 - 6x + 2 = x^3 - x^2 - 5x + 2$.
- Deux polynômes sont égaux si **tous** leurs coefficients sont égaux (identification).`,
r`A **polynomial** in $x$: $P(x) = a_n x^n + \dots + a_1 x + a_0$ with $a_n \neq 0$.
- **Degree** = highest exponent $n$; $a_n$ = leading coefficient; $a_0$ = constant term.
- Addition: add terms of the same degree. $(3x^2 - x + 4) + (x^2 + 5x) = 4x^2 + 4x + 4$.
- Multiplication: each term by each term; $\deg(P \cdot Q) = \deg P + \deg Q$.
$(x + 2)(x^2 - 3x + 1) = x^3 - 3x^2 + x + 2x^2 - 6x + 2 = x^3 - x^2 - 5x + 2$.
- Two polynomials are equal when **all** their coefficients are equal (comparing coefficients).`),

c("m1-division-polynomes", "Division euclidienne des polynômes", "Polynomial long division",
"division polynomes polynomiale euclidienne reste quotient diviser long division polynomial remainder quotient divide",
r`Pour $P$ et $D \neq 0$ : $P(x) = D(x) \cdot Q(x) + R(x)$ avec $\deg R < \deg D$.
**Méthode** (comme la division écrite) : diviser le terme dominant, multiplier, soustraire, recommencer.
Ex. $(2x^3 - 3x^2 + 4x - 5) : (x - 2)$
1. $2x^3 : x = 2x^2$ ; $2x^2(x-2) = 2x^3 - 4x^2$ ; reste $x^2 + 4x - 5$
2. $x^2 : x = x$ ; $x(x-2) = x^2 - 2x$ ; reste $6x - 5$
3. $6x : x = 6$ ; $6(x-2) = 6x - 12$ ; reste $7$
Donc $Q = 2x^2 + x + 6$, $R = 7$ : $2x^3 - 3x^2 + 4x - 5 = (x-2)(2x^2 + x + 6) + 7$.
Si $R = 0$, $D$ **divise** $P$ (c'est une factorisation).`,
r`For $P$ and $D \neq 0$: $P(x) = D(x) \cdot Q(x) + R(x)$ with $\deg R < \deg D$.
**Method** (like long division of numbers): divide the leading term, multiply, subtract, repeat.
E.g. $(2x^3 - 3x^2 + 4x - 5) \div (x - 2)$
1. $2x^3 \div x = 2x^2$; $2x^2(x-2) = 2x^3 - 4x^2$; remainder $x^2 + 4x - 5$
2. $x^2 \div x = x$; $x(x-2) = x^2 - 2x$; remainder $6x - 5$
3. $6x \div x = 6$; $6(x-2) = 6x - 12$; remainder $7$
So $Q = 2x^2 + x + 6$, $R = 7$: $2x^3 - 3x^2 + 4x - 5 = (x-2)(2x^2 + x + 6) + 7$.
If $R = 0$, $D$ **divides** $P$ (that is a factorisation).`),

c("m1-theoreme-reste", "Théorème du reste, racine évidente et schéma de Horner", "Remainder theorem, obvious root and Horner's scheme",
"theoreme du reste racine evidente horner facteur x-a p(a) remainder theorem factor theorem root synthetic division",
r`- **Théorème du reste** : le reste de la division de $P(x)$ par $(x - a)$ vaut $P(a)$.
- **Conséquence** : $P(a) = 0 \iff (x - a)$ divise $P(x)$ ($a$ est une racine).
- **Racine évidente** : pour un polynôme à coefficients entiers, une racine entière divise le terme constant. On teste $\pm 1, \pm 2, \dots$
Ex. $P(x) = x^3 - 6x^2 + 11x - 6$ : $P(1) = 0$, donc $P(x) = (x - 1)(x^2 - 5x + 6) = (x-1)(x-2)(x-3)$.
**Horner** (division rapide par $x - 1$) : coefficients $1, -6, 11, -6$ → on descend 1, puis $1\cdot1 - 6 = -5$, $-5 \cdot 1 + 11 = 6$, $6 \cdot 1 - 6 = 0$ (reste) → quotient $x^2 - 5x + 6$.`,
r`- **Remainder theorem**: the remainder of $P(x) \div (x - a)$ is $P(a)$.
- **Factor theorem**: $P(a) = 0 \iff (x - a)$ divides $P(x)$ ($a$ is a root).
- **Obvious root**: for integer coefficients, an integer root divides the constant term. Test $\pm 1, \pm 2, \dots$
E.g. $P(x) = x^3 - 6x^2 + 11x - 6$: $P(1) = 0$, so $P(x) = (x - 1)(x^2 - 5x + 6) = (x-1)(x-2)(x-3)$.
**Horner** (fast division by $x - 1$): coefficients $1, -6, 11, -6$ → bring down 1, then $1\cdot1 - 6 = -5$, $-5 \cdot 1 + 11 = 6$, $6 \cdot 1 - 6 = 0$ (remainder) → quotient $x^2 - 5x + 6$.`),

c("m1-factorisation-methodes", "Factoriser : les méthodes dans l'ordre", "Factorising: the methods in order",
"factoriser factorisation methodes mise en evidence groupement trinome factorise factorising factorization methods common factor grouping",
r`Dans l'ordre :
1. **Mise en évidence** du facteur commun : $6x^3 - 9x^2 = 3x^2(2x - 3)$.
2. **Identités** : $a^2 - b^2 = (a-b)(a+b)$ ; $a^2 \pm 2ab + b^2 = (a \pm b)^2$ ; $a^3 \pm b^3$.
3. **Trinôme** $x^2 + sx + p$ : deux nombres de somme $s$ et produit $p$ : $x^2 + 5x + 6 = (x+2)(x+3)$. Sinon $\Delta$ : $ax^2 + bx + c = a(x - x_1)(x - x_2)$.
4. **Groupement** : $x^3 + 2x^2 - 9x - 18 = x^2(x+2) - 9(x+2) = (x+2)(x-3)(x+3)$.
5. **Racine évidente** + division par $(x - a)$ pour le degré 3 ou plus.
Toujours **continuer** tant qu'un facteur se factorise encore. Contrôle : redévelopper.
👉 Écris par ex. « factorise 2x^2 - 7x + 3 » : l'app le fait avec les étapes.`,
r`In this order:
1. **Common factor**: $6x^3 - 9x^2 = 3x^2(2x - 3)$.
2. **Identities**: $a^2 - b^2 = (a-b)(a+b)$; $a^2 \pm 2ab + b^2 = (a \pm b)^2$; $a^3 \pm b^3$.
3. **Quadratic** $x^2 + sx + p$: two numbers with sum $s$ and product $p$: $x^2 + 5x + 6 = (x+2)(x+3)$. Otherwise use $\Delta$: $ax^2 + bx + c = a(x - x_1)(x - x_2)$.
4. **Grouping**: $x^3 + 2x^2 - 9x - 18 = x^2(x+2) - 9(x+2) = (x+2)(x-3)(x+3)$.
5. **Obvious root** + division by $(x - a)$ for degree 3 or more.
Always **keep going** while a factor can still be factorised. Check: expand again.
👉 Type e.g. "factorise 2x^2 - 7x + 3": the app does it step by step.`),

c("m1-identites-cube", "Identités du 3e degré (cubes)", "Cube identities",
"identites cube cubes troisieme degre somme difference de cubes a3 b3 cube identities sum difference of cubes",
r`- $(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$
- $(a-b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$
- $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$
- $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$
Ex. $(x+2)^3 = x^3 + 6x^2 + 12x + 8$ ; $x^3 - 27 = (x - 3)(x^2 + 3x + 9)$ ; $8x^3 + 1 = (2x + 1)(4x^2 - 2x + 1)$.
⚠️ $a^2 + ab + b^2$ et $a^2 - ab + b^2$ ne se factorisent pas dans $\mathbb{R}$ (pour $a,b$ réels non nuls, $\Delta < 0$).`,
r`- $(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$
- $(a-b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$
- $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$
- $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$
E.g. $(x+2)^3 = x^3 + 6x^2 + 12x + 8$; $x^3 - 27 = (x - 3)(x^2 + 3x + 9)$; $8x^3 + 1 = (2x + 1)(4x^2 - 2x + 1)$.
⚠️ $a^2 + ab + b^2$ and $a^2 - ab + b^2$ do not factorise over $\mathbb{R}$ (negative discriminant).`),

c("m1-fractions-rationnelles", "Fractions rationnelles : simplifier, calculer", "Rational expressions: simplify and calculate",
"fractions rationnelles fraction rationnelle simplifier valeurs interdites domaine denominateur commun rational expressions algebraic fractions simplify excluded values common denominator",
r`Une fraction rationnelle est un quotient de polynômes $\frac{P(x)}{Q(x)}$.
1. **Valeurs interdites** : les $x$ qui annulent $Q$ (à donner en premier !).
2. **Simplifier** : factoriser numérateur et dénominateur, puis barrer les **facteurs** communs (jamais des termes !).
$\frac{x^2 - 9}{x^2 + 3x} = \frac{(x-3)(x+3)}{x(x+3)} = \frac{x-3}{x}$, pour $x \neq 0$ et $x \neq -3$.
3. **Additionner** : dénominateur commun (le PPCM des dénominateurs factorisés).
$\frac{1}{x} + \frac{2}{x+1} = \frac{(x+1) + 2x}{x(x+1)} = \frac{3x + 1}{x(x+1)}$.
4. **Multiplier/diviser** : comme les fractions ; diviser = multiplier par l'inverse.
⚠️ $\frac{x + 3}{x} \neq 3$ : on ne simplifie pas une somme.`,
r`A rational expression is a quotient of polynomials $\frac{P(x)}{Q(x)}$.
1. **Excluded values**: the $x$ that make $Q = 0$ (state them first!).
2. **Simplify**: factorise top and bottom, then cancel common **factors** (never terms!).
$\frac{x^2 - 9}{x^2 + 3x} = \frac{(x-3)(x+3)}{x(x+3)} = \frac{x-3}{x}$, for $x \neq 0$ and $x \neq -3$.
3. **Add**: common denominator (LCM of the factorised denominators).
$\frac{1}{x} + \frac{2}{x+1} = \frac{(x+1) + 2x}{x(x+1)} = \frac{3x + 1}{x(x+1)}$.
4. **Multiply/divide**: like fractions; dividing = multiplying by the reciprocal.
⚠️ $\frac{x + 3}{x} \neq 3$: you cannot cancel inside a sum.`),

c("m1-equations-rationnelles", "Équations avec fractions rationnelles", "Equations with rational expressions",
"equation rationnelle fractionnaire inconnue au denominateur valeurs interdites rational equation fractional equation unknown in denominator",
r`1. Chercher les **valeurs interdites** (dénominateurs nuls).
2. Tout mettre au même dénominateur (ou multiplier par le dénominateur commun).
3. Résoudre l'équation polynomiale obtenue.
4. **Rejeter** les solutions interdites.
Ex. $\frac{x}{x-1} = \frac{2}{x-1} + 3$, interdit : $x = 1$.
On multiplie par $(x - 1)$ : $x = 2 + 3(x-1) \Rightarrow x = 3x - 1 \Rightarrow x = \frac{1}{2}$. Autorisé → $S = \{\frac{1}{2}\}$.
Ex. $\frac{x^2}{x-2} = \frac{4}{x-2}$ → $x^2 = 4$ → $x = \pm 2$, mais $2$ est interdit → $S = \{-2\}$.`,
r`1. Find the **excluded values** (zero denominators).
2. Put everything over one denominator (or multiply by the common denominator).
3. Solve the polynomial equation you get.
4. **Reject** excluded solutions.
E.g. $\frac{x}{x-1} = \frac{2}{x-1} + 3$, excluded: $x = 1$.
Multiply by $(x - 1)$: $x = 2 + 3(x-1) \Rightarrow x = 3x - 1 \Rightarrow x = \frac{1}{2}$. Allowed → $S = \{\frac{1}{2}\}$.
E.g. $\frac{x^2}{x-2} = \frac{4}{x-2}$ → $x^2 = 4$ → $x = \pm 2$, but $2$ is excluded → $S = \{-2\}$.`),

c("m1-equations-degre-sup", "Équations de degré 3 ou plus, équations bicarrées", "Equations of degree 3 or more, biquadratic equations",
"equation degre 3 troisieme degre superieur bicarree x4 changement de variable produit nul cubic equation quartic biquadratic substitution",
r`**Idée** : tout mettre d'un côté, **factoriser**, puis produit nul.
- $x^3 - 4x = 0 \Rightarrow x(x-2)(x+2) = 0 \Rightarrow S = \{-2; 0; 2\}$.
- ⚠️ Ne jamais diviser par $x$ : on perdrait la solution $x = 0$.
- Avec une racine évidente : $x^3 - 6x^2 + 11x - 6 = 0$, $x = 1$ est racine, division par $(x-1)$ → $(x-1)(x-2)(x-3) = 0$.
**Bicarrée** $ax^4 + bx^2 + c = 0$ : on pose $t = x^2 \geq 0$.
$x^4 - 5x^2 + 4 = 0 \Rightarrow t^2 - 5t + 4 = 0 \Rightarrow t = 1$ ou $t = 4 \Rightarrow x = \pm 1$ ou $x = \pm 2$.
Une valeur $t < 0$ ne donne aucune solution réelle.`,
r`**Idea**: move everything to one side, **factorise**, then use the zero-product rule.
- $x^3 - 4x = 0 \Rightarrow x(x-2)(x+2) = 0 \Rightarrow S = \{-2, 0, 2\}$.
- ⚠️ Never divide by $x$: you would lose the solution $x = 0$.
- With an obvious root: $x^3 - 6x^2 + 11x - 6 = 0$, $x = 1$ is a root, divide by $(x-1)$ → $(x-1)(x-2)(x-3) = 0$.
**Biquadratic** $ax^4 + bx^2 + c = 0$: set $t = x^2 \geq 0$.
$x^4 - 5x^2 + 4 = 0 \Rightarrow t^2 - 5t + 4 = 0 \Rightarrow t = 1$ or $t = 4 \Rightarrow x = \pm 1$ or $x = \pm 2$.
A value $t < 0$ gives no real solution.`),

c("m1-discriminant", "Trinôme du 2e degré : discriminant, somme et produit des racines", "Quadratics: discriminant, sum and product of roots",
"discriminant delta trinome second degre racines somme produit viete nombre de solutions quadratic discriminant roots sum product vieta number of solutions",
r`$ax^2 + bx + c = 0$ ($a \neq 0$), $\Delta = b^2 - 4ac$ :
- $\Delta > 0$ : deux racines $x_{1,2} = \dfrac{-b \pm \sqrt{\Delta}}{2a}$
- $\Delta = 0$ : une racine double $x = -\dfrac{b}{2a}$
- $\Delta < 0$ : aucune racine réelle
**Factorisation** : $ax^2 + bx + c = a(x - x_1)(x - x_2)$ (si $\Delta \geq 0$).
**Relations de Viète** : $x_1 + x_2 = -\dfrac{b}{a}$ et $x_1 \cdot x_2 = \dfrac{c}{a}$.
Ex. $2x^2 - 7x + 3 = 0$ : $\Delta = 49 - 24 = 25$, $x = \frac{7 \pm 5}{4}$ → $x_1 = \frac{1}{2}$, $x_2 = 3$ (somme $\frac{7}{2}$, produit $\frac{3}{2}$ ✓).
👉 Écris l'équation : l'app la résout avec les étapes.`,
r`$ax^2 + bx + c = 0$ ($a \neq 0$), $\Delta = b^2 - 4ac$:
- $\Delta > 0$: two roots $x_{1,2} = \dfrac{-b \pm \sqrt{\Delta}}{2a}$
- $\Delta = 0$: one double root $x = -\dfrac{b}{2a}$
- $\Delta < 0$: no real root
**Factorisation**: $ax^2 + bx + c = a(x - x_1)(x - x_2)$ (if $\Delta \geq 0$).
**Vieta's formulas**: $x_1 + x_2 = -\dfrac{b}{a}$ and $x_1 \cdot x_2 = \dfrac{c}{a}$.
E.g. $2x^2 - 7x + 3 = 0$: $\Delta = 49 - 24 = 25$, $x = \frac{7 \pm 5}{4}$ → $x_1 = \frac{1}{2}$, $x_2 = 3$ (sum $\frac{7}{2}$, product $\frac{3}{2}$ ✓).
👉 Type the equation: the app solves it step by step.`),

c("m1-forme-canonique", "Forme canonique et sommet (compléter le carré)", "Vertex form (completing the square)",
"forme canonique completer le carre sommet parabole forme developpee factorisee vertex form completing the square vertex parabola",
r`Trois formes d'une fonction du 2e degré :
- développée $f(x) = ax^2 + bx + c$
- **canonique** $f(x) = a(x - \alpha)^2 + \beta$ → sommet $S(\alpha ; \beta)$
- factorisée $f(x) = a(x - x_1)(x - x_2)$ → zéros
Formules : $\alpha = -\dfrac{b}{2a}$, $\beta = f(\alpha) = -\dfrac{\Delta}{4a}$.
**Compléter le carré** : $x^2 - 6x + 5 = (x - 3)^2 - 9 + 5 = (x-3)^2 - 4$ → sommet $(3 ; -4)$.
Avec $a \neq 1$ : $2x^2 + 8x + 1 = 2(x^2 + 4x) + 1 = 2[(x+2)^2 - 4] + 1 = 2(x+2)^2 - 7$ → sommet $(-2 ; -7)$.
Si $a > 0$ : parabole ouverte vers le haut, $\beta$ est le **minimum** ; si $a < 0$ : maximum.`,
r`Three forms of a quadratic function:
- standard $f(x) = ax^2 + bx + c$
- **vertex form** $f(x) = a(x - \alpha)^2 + \beta$ → vertex $S(\alpha ; \beta)$
- factorised $f(x) = a(x - x_1)(x - x_2)$ → zeros
Formulas: $\alpha = -\dfrac{b}{2a}$, $\beta = f(\alpha) = -\dfrac{\Delta}{4a}$.
**Completing the square**: $x^2 - 6x + 5 = (x - 3)^2 - 9 + 5 = (x-3)^2 - 4$ → vertex $(3 ; -4)$.
With $a \neq 1$: $2x^2 + 8x + 1 = 2(x^2 + 4x) + 1 = 2[(x+2)^2 - 4] + 1 = 2(x+2)^2 - 7$ → vertex $(-2 ; -7)$.
If $a > 0$: the parabola opens upwards and $\beta$ is the **minimum**; if $a < 0$: maximum.`),

c("m1-tableau-signes", "Tableau des signes", "Sign table (sign chart)",
"tableau des signes tableau de signes signe produit quotient facteur sign table sign chart sign of a product quotient",
r`Pour connaître le signe d'un **produit** ou d'un **quotient** de facteurs du 1er degré :
1. Factoriser complètement.
2. Trouver le zéro de chaque facteur ($ax + b = 0 \Rightarrow x = -\frac{b}{a}$) et les placer dans l'ordre.
3. Signe de $ax + b$ : signe de $a$ **à droite** du zéro, signe contraire à gauche.
4. Dernière ligne : règle des signes (produit). Au zéro d'un dénominateur : **double barre** (interdit).
Ex. $f(x) = \dfrac{(x-1)(x+2)}{x-3}$ :

| $x$ | | $-2$ | | $1$ | | $3$ | |
|---|---|---|---|---|---|---|---|
| $x+2$ | − | 0 | + | | + | | + |
| $x-1$ | − | | − | 0 | + | | + |
| $x-3$ | − | | − | | − | ‖ | + |
| $f(x)$ | − | 0 | + | 0 | − | ‖ | + |`,
r`To find the sign of a **product** or **quotient** of linear factors:
1. Factorise completely.
2. Find the zero of each factor ($ax + b = 0 \Rightarrow x = -\frac{b}{a}$) and put them in order.
3. Sign of $ax + b$: the sign of $a$ **to the right** of its zero, the opposite sign to the left.
4. Last row: multiply the signs. At a zero of the denominator: **double bar** (not allowed).
E.g. $f(x) = \dfrac{(x-1)(x+2)}{x-3}$:

| $x$ | | $-2$ | | $1$ | | $3$ | |
|---|---|---|---|---|---|---|---|
| $x+2$ | − | 0 | + | | + | | + |
| $x-1$ | − | | − | 0 | + | | + |
| $x-3$ | − | | − | | − | ‖ | + |
| $f(x)$ | − | 0 | + | 0 | − | ‖ | + |`),

c("m1-inequations", "Inéquations du 1er et du 2e degré", "Linear and quadratic inequalities",
"inequation inequations inegalite premier second degre sens inverser trinome signe solution intervalle inequality inequalities linear quadratic reverse sign",
r`**1er degré** : comme une équation, mais si on **multiplie ou divise par un nombre négatif**, on **inverse** le sens.
$-3x + 1 \geq 7 \Rightarrow -3x \geq 6 \Rightarrow x \leq -2$, $S = \,]-\infty ; -2]$.
**2e degré** : tout d'un côté ($ax^2 + bx + c > 0$), racines avec $\Delta$, puis signe :
le trinôme a **le signe de $a$ à l'extérieur des racines**, le signe contraire entre elles.
$x^2 - 5x + 6 > 0$ : racines 2 et 3, $a = 1 > 0$ → $S = \,]-\infty ; 2[ \,\cup\, ]3 ; +\infty[$.
Si $\Delta < 0$ : signe de $a$ partout ($S = \mathbb{R}$ ou $\emptyset$).
⚠️ Ne jamais multiplier par une expression avec $x$ dont on ignore le signe : faire un tableau des signes.
👉 Écris « résous x^2 - 5x + 6 > 0 » : l'app le fait avec le tableau des signes.`,
r`**Linear**: like an equation, but if you **multiply or divide by a negative number**, **reverse** the sign.
$-3x + 1 \geq 7 \Rightarrow -3x \geq 6 \Rightarrow x \leq -2$, $S = \,]-\infty ; -2]$.
**Quadratic**: move everything to one side ($ax^2 + bx + c > 0$), find the roots with $\Delta$, then the sign:
the quadratic has **the sign of $a$ outside the roots** and the opposite sign between them.
$x^2 - 5x + 6 > 0$: roots 2 and 3, $a = 1 > 0$ → $S = \,]-\infty ; 2[ \,\cup\, ]3 ; +\infty[$.
If $\Delta < 0$: the sign of $a$ everywhere ($S = \mathbb{R}$ or $\emptyset$).
⚠️ Never multiply by an expression containing $x$ whose sign you don't know: use a sign table.
👉 Type "solve x^2 - 5x + 6 > 0": the app does it with a sign table.`),

c("m1-inequations-rationnelles", "Inéquations rationnelles (quotients)", "Rational inequalities (quotients)",
"inequation rationnelle quotient fraction inegalite valeurs interdites rational inequality quotient fraction",
r`Ex. $\dfrac{2x - 1}{x + 3} \leq 1$
1. **Ne pas** multiplier par $x + 3$ (signe inconnu !). Tout d'un côté : $\dfrac{2x - 1}{x + 3} - 1 \leq 0 \Rightarrow \dfrac{x - 4}{x + 3} \leq 0$.
2. Zéros : $x = 4$ (numérateur), $x = -3$ (interdit).
3. Tableau des signes : négatif entre $-3$ et $4$.
4. $S = \,]-3 ; 4]$ ($-3$ exclu car interdit, $4$ inclus car $\leq$).`,
r`E.g. $\dfrac{2x - 1}{x + 3} \leq 1$
1. **Do not** multiply by $x + 3$ (unknown sign!). Move everything to one side: $\dfrac{2x - 1}{x + 3} - 1 \leq 0 \Rightarrow \dfrac{x - 4}{x + 3} \leq 0$.
2. Zeros: $x = 4$ (numerator), $x = -3$ (excluded).
3. Sign table: negative between $-3$ and $4$.
4. $S = \,]-3 ; 4]$ ($-3$ excluded, $4$ included because of $\leq$).`),

c("m1-valeur-absolue", "Valeur absolue", "Absolute value",
"valeur absolue distance equation inequation absolute value modulus distance |x|",
r`$|x| = x$ si $x \geq 0$, $|x| = -x$ si $x < 0$. Donc $|x| \geq 0$, $|-5| = 5$.
**Interprétation** : $|a - b|$ = distance entre $a$ et $b$ sur la droite.
- $|x - 3| = 5 \iff x - 3 = 5$ ou $x - 3 = -5 \iff x = 8$ ou $x = -2$.
- $|x - 3| < 5 \iff -5 < x - 3 < 5 \iff x \in \,]-2 ; 8[$ (à moins de 5 de 3).
- $|x - 3| > 5 \iff x < -2$ ou $x > 8$.
- $|A| = c$ avec $c < 0$ : aucune solution.
Propriétés : $|ab| = |a||b|$, $\sqrt{x^2} = |x|$, $|a + b| \leq |a| + |b|$.
Graphe de $|x|$ : un « V » de sommet $(0;0)$.
👉 Écris « |2x - 1| = 5 » : l'app le résout.`,
r`$|x| = x$ if $x \geq 0$, $|x| = -x$ if $x < 0$. So $|x| \geq 0$, $|-5| = 5$.
**Meaning**: $|a - b|$ = distance between $a$ and $b$ on the number line.
- $|x - 3| = 5 \iff x - 3 = 5$ or $x - 3 = -5 \iff x = 8$ or $x = -2$.
- $|x - 3| < 5 \iff -5 < x - 3 < 5 \iff x \in \,]-2 ; 8[$ (less than 5 away from 3).
- $|x - 3| > 5 \iff x < -2$ or $x > 8$.
- $|A| = c$ with $c < 0$: no solution.
Properties: $|ab| = |a||b|$, $\sqrt{x^2} = |x|$, $|a + b| \leq |a| + |b|$.
Graph of $|x|$: a "V" with vertex $(0;0)$.
👉 Type "|2x - 1| = 5": the app solves it.`),

c("m1-systemes-3x3", "Systèmes linéaires à 2 et 3 inconnues (méthode de Gauss)", "Linear systems with 2 or 3 unknowns (Gaussian elimination)",
"systeme lineaire trois inconnues 3x3 2x2 gauss pivot combinaison substitution elimination system of equations three unknowns gaussian elimination",
r`**Méthode de Gauss** : on élimine les inconnues une à une pour obtenir un système « en escalier », puis on remonte.
$\begin{cases} x + y + z = 6 & (1) \\ x - y + z = 2 & (2) \\ 2x + y - z = 1 & (3) \end{cases}$
- $(2) - (1)$ : $-2y = -4 \Rightarrow y = 2$
- $(3) - 2\cdot(1)$ : $-y - 3z = -11$ → avec $y = 2$ : $z = 3$
- dans (1) : $x = 6 - 2 - 3 = 1$ → $(x;y;z) = (1;2;3)$.
**Cas possibles** : une solution ; aucune (une ligne devient $0 = 5$) ; une infinité (une ligne devient $0 = 0$).
2 inconnues : chaque équation est une droite ; la solution est leur point d'intersection (droites parallèles : aucune solution).
👉 Écris par ex. « x+y+z=6, x-y+z=2, 2x+y-z=1 » : l'app le résout.`,
r`**Gaussian elimination**: eliminate the unknowns one by one to get a "staircase" system, then back-substitute.
$\begin{cases} x + y + z = 6 & (1) \\ x - y + z = 2 & (2) \\ 2x + y - z = 1 & (3) \end{cases}$
- $(2) - (1)$: $-2y = -4 \Rightarrow y = 2$
- $(3) - 2\cdot(1)$: $-y - 3z = -11$ → with $y = 2$: $z = 3$
- in (1): $x = 6 - 2 - 3 = 1$ → $(x,y,z) = (1,2,3)$.
**Possible cases**: one solution; none (a row becomes $0 = 5$); infinitely many (a row becomes $0 = 0$).
2 unknowns: each equation is a line; the solution is where they meet (parallel lines: no solution).
👉 Type e.g. "x+y+z=6, x-y+z=2, 2x+y-z=1": the app solves it.`),

c("m1-radicaux", "Racines n-ièmes et exposants fractionnaires", "n-th roots and fractional exponents",
"racine nieme radical exposant fractionnaire rationnel rendre rationnel denominateur conjugue nth root radical fractional exponent rationalise denominator conjugate",
r`- $\sqrt[n]{a} = a^{1/n}$ et $a^{m/n} = \sqrt[n]{a^m} = (\sqrt[n]{a})^m$ (pour $a > 0$). Ex. $8^{2/3} = (\sqrt[3]{8})^2 = 4$.
- $\sqrt{ab} = \sqrt{a}\sqrt{b}$, $\sqrt{\frac{a}{b}} = \frac{\sqrt{a}}{\sqrt{b}}$ ($a, b \geq 0$), mais $\sqrt{a + b} \neq \sqrt{a} + \sqrt{b}$.
- Simplifier : $\sqrt{72} = \sqrt{36 \cdot 2} = 6\sqrt{2}$.
- **Rendre rationnel le dénominateur** : $\frac{3}{\sqrt{3}} = \frac{3\sqrt{3}}{3} = \sqrt{3}$ ; avec le **conjugué** : $\frac{1}{\sqrt{5} - 2} = \frac{\sqrt{5} + 2}{(\sqrt{5})^2 - 2^2} = \sqrt{5} + 2$.
- $\sqrt{x^2} = |x|$.`,
r`- $\sqrt[n]{a} = a^{1/n}$ and $a^{m/n} = \sqrt[n]{a^m} = (\sqrt[n]{a})^m$ (for $a > 0$). E.g. $8^{2/3} = (\sqrt[3]{8})^2 = 4$.
- $\sqrt{ab} = \sqrt{a}\sqrt{b}$, $\sqrt{\frac{a}{b}} = \frac{\sqrt{a}}{\sqrt{b}}$ ($a, b \geq 0$), but $\sqrt{a + b} \neq \sqrt{a} + \sqrt{b}$.
- Simplify: $\sqrt{72} = \sqrt{36 \cdot 2} = 6\sqrt{2}$.
- **Rationalise the denominator**: $\frac{3}{\sqrt{3}} = \frac{3\sqrt{3}}{3} = \sqrt{3}$; with the **conjugate**: $\frac{1}{\sqrt{5} - 2} = \frac{\sqrt{5} + 2}{(\sqrt{5})^2 - 2^2} = \sqrt{5} + 2$.
- $\sqrt{x^2} = |x|$.`),

c("m1-equations-irrationnelles", "Équations avec racines carrées", "Equations with square roots",
"equation irrationnelle racine carree elever au carre verifier solution etrangere radical equation square root square both sides extraneous solution",
r`Méthode : isoler la racine, **élever au carré**, résoudre, puis **vérifier** chaque solution (élever au carré peut ajouter des fausses solutions).
Ex. $\sqrt{x + 3} = x - 3$ (il faut $x + 3 \geq 0$ et $x - 3 \geq 0$)
$x + 3 = (x-3)^2 = x^2 - 6x + 9 \Rightarrow x^2 - 7x + 6 = 0 \Rightarrow x = 1$ ou $x = 6$.
Vérification : $x = 1$ : $\sqrt{4} = 2 \neq -2$ ✗ ; $x = 6$ : $\sqrt{9} = 3$ ✓. Donc $S = \{6\}$.`,
r`Method: isolate the root, **square both sides**, solve, then **check** every solution (squaring can add false solutions).
E.g. $\sqrt{x + 3} = x - 3$ (need $x + 3 \geq 0$ and $x - 3 \geq 0$)
$x + 3 = (x-3)^2 = x^2 - 6x + 9 \Rightarrow x^2 - 7x + 6 = 0 \Rightarrow x = 1$ or $x = 6$.
Check: $x = 1$: $\sqrt{4} = 2 \neq -2$ ✗; $x = 6$: $\sqrt{9} = 3$ ✓. So $S = \{6\}$.`),
];
