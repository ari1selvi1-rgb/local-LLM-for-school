// v0.5.1: step-by-step METHODS and worked examples for the main maths and physics cards.
// Before, a card had only its rule: asking again ("comment on fait ?") hit a dead end ("J'ai déjà montré tout…").
// Each method is added to its card's "more" sections (shown for "how" questions and follow-ups).
// `practice` = calculations the app's own engines solve with every step ("checked by the app"), shown when the
// student asks again after everything was shown: always a new worked example, never a dead end.
const r = String.raw;

export const METHODS = {
  "ma-identites": {
    more: [
      { title: { fr: "Méthode : factoriser avec une identité remarquable", en: "Method: factorising with a special product" },
        fr: r`On lit les identités **à l'envers** : on part de la somme et on retrouve le produit.

**Étape 1 — Compter les termes.**
- **3 termes** (dont deux carrés) → penser à $(a+b)^2 = a^2 + 2ab + b^2$ ou $(a-b)^2 = a^2 - 2ab + b^2$.
- **2 termes séparés par un « moins »**, deux carrés → $a^2 - b^2 = (a-b)(a+b)$.

**Étape 2 — Trouver $a$ et $b$** : ce sont les racines des deux carrés. Ex. $4x^2 = (2x)^2$ donc $a = 2x$ ; $9 = 3^2$ donc $b = 3$.

**Étape 3 — Contrôler le terme du milieu** (3 termes) : il doit valoir $2ab$. Son signe dit si c'est $(a+b)^2$ ou $(a-b)^2$. Si le terme du milieu n'est pas $2ab$, ce n'est pas une identité remarquable.

**Étape 4 — Vérifier en redéveloppant** : on doit retrouver l'expression de départ.

**Exemples**
1. $x^2 + 6x + 9$ : $a = x$, $b = 3$, $2ab = 6x$ ✓ → $(x+3)^2$
2. $4x^2 - 12x + 9$ : $a = 2x$, $b = 3$, $2ab = 12x$, signe moins → $(2x-3)^2$
3. $4x^2 - 9$ : $a = 2x$, $b = 3$ → $(2x-3)(2x+3)$
4. $25 - x^2$ : $a = 5$, $b = x$ → $(5-x)(5+x)$

⚠️ **Erreurs fréquentes** : $a^2 + b^2$ (une **somme** de carrés) ne se factorise pas ; oublier de vérifier le double produit ; écrire $(2x-3)^2$ alors que le terme du milieu est $+12x$.
👉 Écris par ex. « factorise 4x^2-12x+9 » : l'app le fait avec toutes les étapes.`,
        en: r`Read the identities **backwards**: start from the sum and find the product.

**Step 1 — Count the terms.**
- **3 terms** (two of them squares) → think of $(a+b)^2 = a^2 + 2ab + b^2$ or $(a-b)^2 = a^2 - 2ab + b^2$.
- **2 terms with a minus between them**, both squares → $a^2 - b^2 = (a-b)(a+b)$.

**Step 2 — Find $a$ and $b$**: the square roots of the two squares. E.g. $4x^2 = (2x)^2$ so $a = 2x$; $9 = 3^2$ so $b = 3$.

**Step 3 — Check the middle term** (3 terms): it must be $2ab$. Its sign tells you $(a+b)^2$ or $(a-b)^2$. If the middle term is not $2ab$, it is not a special product.

**Step 4 — Check by expanding**: you must get the starting expression back.

**Examples**
1. $x^2 + 6x + 9$: $a = x$, $b = 3$, $2ab = 6x$ ✓ → $(x+3)^2$
2. $4x^2 - 12x + 9$: $a = 2x$, $b = 3$, $2ab = 12x$, minus sign → $(2x-3)^2$
3. $4x^2 - 9$: $a = 2x$, $b = 3$ → $(2x-3)(2x+3)$
4. $25 - x^2$: $a = 5$, $b = x$ → $(5-x)(5+x)$

⚠️ **Common mistakes**: $a^2 + b^2$ (a **sum** of squares) does not factorise; forgetting to check the middle term; writing $(2x-3)^2$ when the middle term is $+12x$.
👉 Type e.g. "factorise 4x^2-12x+9": the app does it with every step.` },
      { title: { fr: "Méthode : développer avec une identité remarquable", en: "Method: expanding with a special product" },
        fr: r`**Étape 1** — Reconnais la forme : $(a+b)^2$, $(a-b)^2$ ou $(a+b)(a-b)$.
**Étape 2** — Écris qui est $a$ et qui est $b$. Ex. $(2x-1)^2$ : $a = 2x$, $b = 1$.
**Étape 3** — Remplace dans la formule : $(2x)^2 - 2 \cdot 2x \cdot 1 + 1^2$.
**Étape 4** — Calcule chaque terme : $4x^2 - 4x + 1$. Attention : $(2x)^2 = 4x^2$, pas $2x^2$.

**Exemples** : $(x+3)^2 = x^2 + 6x + 9$ · $(3x+2)(3x-2) = 9x^2 - 4$ · $(5-3)^2 = 25 - 30 + 9 = 4$

⚠️ **Erreur fréquente** : $(a+b)^2 \neq a^2 + b^2$ — le double produit $2ab$ manque.`,
        en: r`**Step 1** — Recognise the form: $(a+b)^2$, $(a-b)^2$ or $(a+b)(a-b)$.
**Step 2** — Write down $a$ and $b$. E.g. $(2x-1)^2$: $a = 2x$, $b = 1$.
**Step 3** — Substitute into the formula: $(2x)^2 - 2 \cdot 2x \cdot 1 + 1^2$.
**Step 4** — Work out each term: $4x^2 - 4x + 1$. Careful: $(2x)^2 = 4x^2$, not $2x^2$.

**Examples**: $(x+3)^2 = x^2 + 6x + 9$ · $(3x+2)(3x-2) = 9x^2 - 4$ · $(5-3)^2 = 25 - 30 + 9 = 4$

⚠️ **Common mistake**: $(a+b)^2 \neq a^2 + b^2$ — the middle term $2ab$ is missing.` },
    ],
    practice: ["factorise x^2+6x+9", "factorise 4x^2-12x+9", "factorise 4x^2-9", "factorise 25-x^2", "développe (2x-1)^2", "développe (x+3)^2"],
  },
  "ma-developper-factoriser": {
    more: [
      { title: { fr: "Méthode : factoriser, dans quel ordre ?", en: "Method: factorising, in which order?" },
        fr: r`**Étape 1 — Facteur commun ?** Cherche ce qui est dans **tous** les termes (nombre et lettre). $6x^2 + 9x$ : $3x$ partout → $3x(2x + 3)$.
**Étape 2 — Identité remarquable ?** Deux carrés et $2ab$ → $(a \pm b)^2$ ; différence de deux carrés → $(a-b)(a+b)$.
**Étape 3 — Trinôme $x^2 + bx + c$ ?** Cherche deux nombres de **somme** $b$ et de **produit** $c$. $x^2 + 5x + 6$ : $2 + 3 = 5$, $2 \cdot 3 = 6$ → $(x+2)(x+3)$.
**Étape 4 — Vérifie** en redéveloppant.

⚠️ **Erreurs fréquentes** : oublier un terme dans le facteur commun ($6x^2 + 9x \neq 3x(2x + 9)$) ; changer un signe en sortant un $-$.`,
        en: r`**Step 1 — Common factor?** Look for what is in **every** term (number and letter). $6x^2 + 9x$: $3x$ everywhere → $3x(2x + 3)$.
**Step 2 — Special product?** Two squares and $2ab$ → $(a \pm b)^2$; difference of two squares → $(a-b)(a+b)$.
**Step 3 — Trinomial $x^2 + bx + c$?** Find two numbers with **sum** $b$ and **product** $c$. $x^2 + 5x + 6$: $2 + 3 = 5$, $2 \cdot 3 = 6$ → $(x+2)(x+3)$.
**Step 4 — Check** by expanding again.

⚠️ **Common mistakes**: forgetting a term in the common factor ($6x^2 + 9x \neq 3x(2x + 9)$); changing a sign when taking out a $-$.` },
    ],
    practice: ["factorise 6x^2+9x", "factorise x^2+5x+6", "développe (x+2)(x-5)", "factorise 4x^2-9"],
  },
  "ma-equation1": {
    more: [
      { title: { fr: "Exemple résolu pas à pas", en: "Worked example, step by step" },
        fr: r`Résoudre $5x - 7 = 3x + 9$.
1. **Les $x$ à gauche** : on enlève $3x$ des deux côtés → $2x - 7 = 9$.
2. **Les nombres à droite** : on ajoute $7$ des deux côtés → $2x = 16$.
3. **Isoler $x$** : on divise les deux côtés par $2$ → $x = 8$.
4. **Vérifier** : $5 \cdot 8 - 7 = 33$ et $3 \cdot 8 + 9 = 33$ ✓

⚠️ **Erreurs fréquentes** : changer de côté sans changer le signe ; diviser un seul terme au lieu de tout le membre.`,
        en: r`Solve $5x - 7 = 3x + 9$.
1. **$x$ terms to the left**: subtract $3x$ on both sides → $2x - 7 = 9$.
2. **Numbers to the right**: add $7$ on both sides → $2x = 16$.
3. **Get $x$ alone**: divide both sides by $2$ → $x = 8$.
4. **Check**: $5 \cdot 8 - 7 = 33$ and $3 \cdot 8 + 9 = 33$ ✓

⚠️ **Common mistakes**: moving a term without changing its sign; dividing only one term instead of the whole side.` },
    ],
    practice: ["5x-7=3x+9", "2x+3=11"],
  },
  "ma-equation2": {
    more: [
      { title: { fr: "Méthode pas à pas (avec exemple)", en: "Method step by step (with example)" },
        fr: r`Résoudre $x^2 - 5x + 6 = 0$.
1. **Tout d'un côté**, $= 0$ de l'autre (c'est déjà le cas).
2. **Essaie de factoriser** : deux nombres de somme $-5$ et de produit $6$ : $-2$ et $-3$ → $(x-2)(x-3) = 0$.
3. **Produit nul** : $x - 2 = 0$ ou $x - 3 = 0$ → $x = 2$ ou $x = 3$.
4. **Sinon, le discriminant** : $\Delta = b^2 - 4ac = 25 - 24 = 1$, $x = \frac{-b \pm \sqrt{\Delta}}{2a} = \frac{5 \pm 1}{2}$.
5. **Vérifie** : $2^2 - 5 \cdot 2 + 6 = 0$ ✓

⚠️ **Erreur fréquente** : diviser par $x$ (on perd la solution $x = 0$) ; oublier le $\pm$.`,
        en: r`Solve $x^2 - 5x + 6 = 0$.
1. **Everything on one side**, $= 0$ on the other (already the case).
2. **Try to factorise**: two numbers with sum $-5$ and product $6$: $-2$ and $-3$ → $(x-2)(x-3) = 0$.
3. **Zero product**: $x - 2 = 0$ or $x - 3 = 0$ → $x = 2$ or $x = 3$.
4. **Otherwise, the discriminant**: $\Delta = b^2 - 4ac = 25 - 24 = 1$, $x = \frac{-b \pm \sqrt{\Delta}}{2a} = \frac{5 \pm 1}{2}$.
5. **Check**: $2^2 - 5 \cdot 2 + 6 = 0$ ✓

⚠️ **Common mistake**: dividing by $x$ (you lose the solution $x = 0$); forgetting the $\pm$.` },
    ],
    practice: ["x^2-5x+6=0", "2x^2+3x-2=0"],
  },
  "ma-fractions": {
    more: [
      { title: { fr: "Méthode pas à pas (avec exemple)", en: "Method step by step (with example)" },
        fr: r`**Additionner** $\frac{3}{4} + \frac{1}{6}$ :
1. **Même dénominateur** : le plus petit multiple commun de 4 et 6 est 12.
2. **Transformer** : $\frac{3}{4} = \frac{9}{12}$ (×3 en haut et en bas), $\frac{1}{6} = \frac{2}{12}$ (×2).
3. **Additionner les numérateurs** : $\frac{9 + 2}{12} = \frac{11}{12}$.
4. **Simplifier** si possible (ici non).

**Multiplier** : numérateur × numérateur, dénominateur × dénominateur : $\frac{2}{3} \cdot \frac{9}{4} = \frac{18}{12} = \frac{3}{2}$.
**Diviser** : multiplier par l'inverse : $\frac{2}{3} : \frac{4}{5} = \frac{2}{3} \cdot \frac{5}{4} = \frac{5}{6}$.

⚠️ **Erreur fréquente** : $\frac{3}{4} + \frac{1}{6} \neq \frac{4}{10}$ (on n'additionne pas les dénominateurs).`,
        en: r`**Add** $\frac{3}{4} + \frac{1}{6}$:
1. **Same denominator**: the lowest common multiple of 4 and 6 is 12.
2. **Convert**: $\frac{3}{4} = \frac{9}{12}$ (×3 top and bottom), $\frac{1}{6} = \frac{2}{12}$ (×2).
3. **Add the numerators**: $\frac{9 + 2}{12} = \frac{11}{12}$.
4. **Simplify** if possible (not here).

**Multiply**: top × top, bottom × bottom: $\frac{2}{3} \cdot \frac{9}{4} = \frac{18}{12} = \frac{3}{2}$.
**Divide**: multiply by the reciprocal: $\frac{2}{3} : \frac{4}{5} = \frac{2}{3} \cdot \frac{5}{4} = \frac{5}{6}$.

⚠️ **Common mistake**: $\frac{3}{4} + \frac{1}{6} \neq \frac{4}{10}$ (you never add the denominators).` },
    ],
    practice: ["3/4+1/6", "2/3*9/4"],
  },
  "ma-systemes": {
    more: [
      { title: { fr: "Exemple résolu (substitution)", en: "Worked example (substitution)" },
        fr: r`$x + y = 10$ et $x - y = 2$.
1. **Isoler une inconnue** dans une équation : $x = 10 - y$.
2. **Remplacer** dans l'autre : $(10 - y) - y = 2$ → $10 - 2y = 2$.
3. **Résoudre** : $-2y = -8$ → $y = 4$.
4. **Revenir** à la première : $x = 10 - 4 = 6$.
5. **Vérifier** dans les deux : $6 + 4 = 10$ ✓, $6 - 4 = 2$ ✓

⚠️ **Erreur fréquente** : oublier de calculer la 2e inconnue, ou ne vérifier que dans une équation.`,
        en: r`$x + y = 10$ and $x - y = 2$.
1. **Isolate one unknown** in one equation: $x = 10 - y$.
2. **Substitute** into the other: $(10 - y) - y = 2$ → $10 - 2y = 2$.
3. **Solve**: $-2y = -8$ → $y = 4$.
4. **Go back** to the first: $x = 10 - 4 = 6$.
5. **Check** in both: $6 + 4 = 10$ ✓, $6 - 4 = 2$ ✓

⚠️ **Common mistake**: forgetting to find the second unknown, or checking in only one equation.` },
    ],
    practice: ["x+y=10 et x-y=2"],
  },
  "ma-pythagore": {
    more: [
      { title: { fr: "Méthode pas à pas (avec exemple)", en: "Method step by step (with example)" },
        fr: r`Triangle rectangle, côtés de l'angle droit 6 cm et 8 cm. Hypoténuse ?
1. **Repère l'hypoténuse** : le côté en face de l'angle droit (le plus long).
2. **Écris la relation** : $c^2 = a^2 + b^2$.
3. **Remplace** : $c^2 = 6^2 + 8^2 = 36 + 64 = 100$.
4. **Racine** : $c = \sqrt{100} = 10$ cm.
5. **Contrôle** : l'hypoténuse est bien le plus long côté ✓

Pour un **côté de l'angle droit** : $a^2 = c^2 - b^2$ (on soustrait !). Ex. $c = 13$, $b = 5$ : $a^2 = 169 - 25 = 144$, $a = 12$.
⚠️ **Erreur fréquente** : additionner au lieu de soustraire quand on cherche un petit côté ; oublier la racine.`,
        en: r`Right triangle, legs 6 cm and 8 cm. Hypotenuse?
1. **Find the hypotenuse**: the side opposite the right angle (the longest).
2. **Write the relation**: $c^2 = a^2 + b^2$.
3. **Substitute**: $c^2 = 6^2 + 8^2 = 36 + 64 = 100$.
4. **Square root**: $c = \sqrt{100} = 10$ cm.
5. **Check**: the hypotenuse is the longest side ✓

For a **leg**: $a^2 = c^2 - b^2$ (subtract!). E.g. $c = 13$, $b = 5$: $a^2 = 169 - 25 = 144$, $a = 12$.
⚠️ **Common mistake**: adding instead of subtracting when looking for a leg; forgetting the square root.` },
    ],
  },
  "ma-puissances": {
    more: [
      { title: { fr: "Exemples résolus", en: "Worked examples" },
        fr: r`1. $2^3 \cdot 2^4$ : même base → on **additionne** les exposants : $2^{7} = 128$.
2. $\frac{5^6}{5^4}$ : on **soustrait** : $5^{2} = 25$.
3. $(3x^2)^2$ : chaque facteur au carré : $9x^4$ (et pas $3x^4$).
4. $10^{-3} = \frac{1}{1000} = 0{,}001$.
⚠️ **Erreurs fréquentes** : $2^3 \cdot 2^4 \neq 4^7$ ; $(-2)^2 = 4$ mais $-2^2 = -4$.`,
        en: r`1. $2^3 \cdot 2^4$: same base → **add** the exponents: $2^{7} = 128$.
2. $\frac{5^6}{5^4}$: **subtract**: $5^{2} = 25$.
3. $(3x^2)^2$: square each factor: $9x^4$ (not $3x^4$).
4. $10^{-3} = \frac{1}{1000} = 0.001$.
⚠️ **Common mistakes**: $2^3 \cdot 2^4 \neq 4^7$; $(-2)^2 = 4$ but $-2^2 = -4$.` },
    ],
    practice: ["2^3*2^4", "(3x^2)^2"],
  },
  "ph-poids-masse": {
    more: [
      { title: { fr: "Méthode pas à pas (avec exemple)", en: "Method step by step (with example)" },
        fr: r`Poids d'une masse de 50 kg sur Terre ?
1. **Données** : $m = 50$ kg ; sur Terre $g = 9{,}81$ N/kg.
2. **Formule** : $P = m \cdot g$ (le poids est une **force**, en newtons).
3. **Calcul** : $P = 50 \cdot 9{,}81 \approx 491$ N.
4. **Contrôle** : sur la Lune ($g = 1{,}62$ N/kg) le poids serait environ 6 fois plus petit : $\approx 81$ N, mais la **masse** reste 50 kg.

⚠️ **Erreurs fréquentes** : dire « je pèse 50 kg » en physique (c'est la masse) ; oublier l'unité N.
👉 Écris par ex. « poids de 60 kg sur la Lune » : l'app le calcule avec les étapes.`,
        en: r`Weight of a 50 kg mass on Earth?
1. **Data**: $m = 50$ kg; on Earth $g = 9.81$ N/kg.
2. **Formula**: $P = m \cdot g$ (weight is a **force**, in newtons).
3. **Calculation**: $P = 50 \cdot 9.81 \approx 491$ N.
4. **Check**: on the Moon ($g = 1.62$ N/kg) the weight would be about 6 times smaller: $\approx 81$ N, but the **mass** is still 50 kg.

⚠️ **Common mistakes**: saying "I weigh 50 kg" in physics (that's the mass); forgetting the unit N.
👉 Type e.g. "weight of 60 kg on the Moon": the app works it out step by step.` },
    ],
    practice: ["Calcule le poids d'une masse de 50 kg sur Terre", "Quel est le poids d'une masse de 60 kg sur la Lune ?"],
  },
  "ph-mru": {
    more: [
      { title: { fr: "Méthode pas à pas (avec exemple)", en: "Method step by step (with example)" },
        fr: r`Un train roule à 120 km/h pendant 2 h. Distance ?
1. **Données** : $v = 120$ km/h, $t = 2$ h.
2. **Formule** : $d = v \cdot t$ (vitesse constante). Pour $t$ : $t = \frac{d}{v}$ ; pour $v$ : $v = \frac{d}{t}$.
3. **Unités cohérentes** : km/h avec des heures (ou m/s avec des secondes). $1$ m/s $= 3{,}6$ km/h.
4. **Calcul** : $d = 120 \cdot 2 = 240$ km.
5. **Contrôle** : 1 h → 120 km, donc 2 h → 240 km ✓

⚠️ **Erreur fréquente** : mélanger km/h et secondes.`,
        en: r`A train travels at 120 km/h for 2 h. Distance?
1. **Data**: $v = 120$ km/h, $t = 2$ h.
2. **Formula**: $d = v \cdot t$ (constant speed). For $t$: $t = \frac{d}{v}$; for $v$: $v = \frac{d}{t}$.
3. **Consistent units**: km/h with hours (or m/s with seconds). $1$ m/s $= 3.6$ km/h.
4. **Calculation**: $d = 120 \cdot 2 = 240$ km.
5. **Check**: 1 h → 120 km, so 2 h → 240 km ✓

⚠️ **Common mistake**: mixing km/h and seconds.` },
    ],
    practice: ["Un train roule à 120 km/h pendant 2 h. Quelle distance parcourt-il ?", "Combien de temps faut-il pour parcourir 300 m à 15 m/s ?"],
  },
  "ph-mrua": {
    more: [
      { title: { fr: "Méthode pas à pas (avec exemple)", en: "Method step by step (with example)" },
        fr: r`Une voiture part de l'arrêt, $a = 2$ m/s² pendant 5 s.
1. **Données** : $v_0 = 0$, $a = 2$ m/s², $t = 5$ s.
2. **Vitesse** : $v = v_0 + a \cdot t = 0 + 2 \cdot 5 = 10$ m/s.
3. **Distance** : $d = v_0 t + \frac{1}{2} a t^2 = \frac{1}{2} \cdot 2 \cdot 25 = 25$ m.
4. **Contrôle** : vitesse moyenne $= \frac{0 + 10}{2} = 5$ m/s, et $5 \cdot 5 = 25$ m ✓

⚠️ **Erreur fréquente** : oublier le $\frac{1}{2}$ ou le carré sur $t$.`,
        en: r`A car starts from rest, $a = 2$ m/s² for 5 s.
1. **Data**: $v_0 = 0$, $a = 2$ m/s², $t = 5$ s.
2. **Speed**: $v = v_0 + a \cdot t = 0 + 2 \cdot 5 = 10$ m/s.
3. **Distance**: $d = v_0 t + \frac{1}{2} a t^2 = \frac{1}{2} \cdot 2 \cdot 25 = 25$ m.
4. **Check**: average speed $= \frac{0 + 10}{2} = 5$ m/s, and $5 \cdot 5 = 25$ m ✓

⚠️ **Common mistake**: forgetting the $\frac{1}{2}$ or the square on $t$.` },
    ],
    practice: ["Une voiture part de l'arrêt et accélère à 2 m/s² pendant 5 s. Quelle est sa vitesse ?"],
  },
  "ph-masse-volumique": {
    more: [
      { title: { fr: "Méthode pas à pas (avec exemple)", en: "Method step by step (with example)" },
        fr: r`Un objet de 540 g a un volume de 200 cm³. Masse volumique ?
1. **Données** : $m = 540$ g, $V = 200$ cm³.
2. **Formule** : $\rho = \frac{m}{V}$ ; donc $m = \rho \cdot V$ et $V = \frac{m}{\rho}$.
3. **Calcul** : $\rho = \frac{540}{200} = 2{,}7$ g/cm³ $= 2700$ kg/m³ (c'est l'aluminium).
4. **Contrôle** : plus que l'eau (1 g/cm³), donc l'objet coule ✓

⚠️ **Erreur fréquente** : 1 g/cm³ $= 1000$ kg/m³ (pas 1 kg/m³).`,
        en: r`An object of 540 g has a volume of 200 cm³. Density?
1. **Data**: $m = 540$ g, $V = 200$ cm³.
2. **Formula**: $\rho = \frac{m}{V}$; so $m = \rho \cdot V$ and $V = \frac{m}{\rho}$.
3. **Calculation**: $\rho = \frac{540}{200} = 2.7$ g/cm³ $= 2700$ kg/m³ (aluminium).
4. **Check**: more than water (1 g/cm³), so it sinks ✓

⚠️ **Common mistake**: 1 g/cm³ $= 1000$ kg/m³ (not 1 kg/m³).` },
    ],
    practice: ["Quelle est la masse volumique d'un objet de 540 g et de volume 200 cm3 ?"],
  },
  "ph-lois-newton": {
    more: [
      { title: { fr: "Méthode pas à pas (avec exemple)", en: "Method step by step (with example)" },
        fr: r`Quelle force pour donner $a = 3$ m/s² à une masse de 10 kg ?
1. **Fais le bilan des forces** (dessin, flèches).
2. **2e loi** : $\Sigma F = m \cdot a$.
3. **Calcul** : $F = 10 \cdot 3 = 30$ N.
4. **Contrôle** : deux fois plus de masse → deux fois plus de force pour la même accélération ✓

1re loi : si $\Sigma F = 0$, l'objet reste immobile ou garde sa vitesse. 3e loi : A pousse B → B pousse A avec la même force, en sens inverse.
⚠️ **Erreur fréquente** : croire qu'il faut une force pour **garder** une vitesse constante (sans frottement, non).`,
        en: r`What force gives $a = 3$ m/s² to a 10 kg mass?
1. **List the forces** (drawing, arrows).
2. **2nd law**: $\Sigma F = m \cdot a$.
3. **Calculation**: $F = 10 \cdot 3 = 30$ N.
4. **Check**: twice the mass → twice the force for the same acceleration ✓

1st law: if $\Sigma F = 0$, the object stays at rest or keeps its speed. 3rd law: A pushes B → B pushes A with the same force, opposite direction.
⚠️ **Common mistake**: thinking a force is needed to **keep** a constant speed (without friction, it isn't).` },
    ],
    practice: ["Quelle force faut-il pour donner une accélération de 3 m/s² à une masse de 10 kg ?"],
  },
};

/** Add the methods to the cards (as extra "more" sections, marked how: true). */
export function withMethods(cards) {
  for (const card of cards) {
    const m = METHODS[card.id];
    if (!m) continue;
    const extra = (m.more || []).map((x) => ({ fr: `**${x.title.fr}**\n\n${x.fr}`, en: `**${x.title.en}**\n\n${x.en}`, how: true }));
    card.more = [...(card.more || []), ...extra];
    if (m.practice) card.practice = m.practice;
  }
  return cards;
}
