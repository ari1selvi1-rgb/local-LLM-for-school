// Biologie 11e-M1. Source: programme de biologie École Moser (maturité) / Collège de Genève.
import { mk } from "./k.js";
const c = mk("bi");
export const BI = [
c("bi-cellule", "La cellule : unité du vivant (procaryote / eucaryote)", "The cell: unit of life (prokaryote / eukaryote)",
"cellule theorie cellulaire procaryote eucaryote bacterie noyau cellule animale vegetale microscope cell theory prokaryote eukaryote",
`**Théorie cellulaire** : tout être vivant est fait de cellules ; la cellule est l'unité de structure et de fonction ; toute cellule provient d'une autre cellule.
- **Procaryotes** (bactéries) : **pas de noyau** (ADN circulaire libre dans le cytoplasme), pas d'organites membranaires, petites (1–10 µm), ribosomes, paroi.
- **Eucaryotes** (animaux, plantes, champignons, protistes) : **noyau** entouré d'une enveloppe, organites (mitochondries…), 10–100 µm.
**Cellule végétale** en plus de l'animale : **paroi** de cellulose, **chloroplastes**, grande **vacuole**.
Ordres de grandeur : virus ≈ 0,1 µm ; bactérie ≈ 2 µm ; globule rouge ≈ 7 µm ; ovule ≈ 0,1 mm.`,
`**Cell theory**: all living things are made of cells; the cell is the unit of structure and function; every cell comes from another cell.
- **Prokaryotes** (bacteria): **no nucleus** (circular DNA free in the cytoplasm), no membrane-bound organelles, small (1–10 µm), ribosomes, cell wall.
- **Eukaryotes** (animals, plants, fungi, protists): **nucleus** with an envelope, organelles (mitochondria…), 10–100 µm.
**Plant cells** also have: a cellulose **cell wall**, **chloroplasts**, a large **vacuole**.
Sizes: virus ≈ 0.1 µm; bacterium ≈ 2 µm; red blood cell ≈ 7 µm; egg cell ≈ 0.1 mm.`),

c("bi-organites", "Les organites de la cellule et leurs rôles", "Cell organelles and their roles",
"organites noyau mitochondrie chloroplaste ribosome reticulum endoplasmique appareil de golgi lysosome vacuole membrane plasmique organelles functions",
`| organite | rôle |
|---|---|
| **noyau** | contient l'ADN, dirige la cellule |
| **mitochondrie** | **respiration cellulaire** → ATP (« centrale énergétique ») |
| **chloroplaste** (plantes) | **photosynthèse** |
| **ribosomes** | synthèse des **protéines** |
| réticulum endoplasmique (rugueux / lisse) | fabrication et transport de protéines / lipides |
| **appareil de Golgi** | modifie, trie et emballe les protéines (vésicules) |
| lysosomes | digestion intracellulaire |
| vacuole | stockage d'eau, turgescence (plantes) |
| **membrane plasmique** | limite, contrôle les échanges |
| cytosquelette | forme, mouvement |
Mitochondries et chloroplastes ont leur propre ADN : **théorie endosymbiotique** (anciennes bactéries).`,
`| organelle | role |
|---|---|
| **nucleus** | holds the DNA, controls the cell |
| **mitochondrion** | **cellular respiration** → ATP ("powerhouse") |
| **chloroplast** (plants) | **photosynthesis** |
| **ribosomes** | make **proteins** |
| endoplasmic reticulum (rough / smooth) | makes and transports proteins / lipids |
| **Golgi apparatus** | modifies, sorts and packages proteins (vesicles) |
| lysosomes | digestion inside the cell |
| vacuole | stores water, turgor (plants) |
| **cell membrane** | boundary, controls exchanges |
| cytoskeleton | shape, movement |
Mitochondria and chloroplasts have their own DNA: **endosymbiotic theory** (former bacteria).`),

c("bi-membrane-osmose", "Membrane, diffusion et osmose", "Membrane, diffusion and osmosis",
"membrane plasmique bicouche phospholipides diffusion osmose transport actif hypotonique hypertonique isotonique plasmolyse turgescence membrane diffusion osmosis active transport",
`**Membrane** : **bicouche de phospholipides** + protéines (modèle de la mosaïque fluide) ; perméabilité **sélective**.
- **Diffusion** : les molécules vont du plus **concentré** vers le moins concentré, sans énergie (O₂, CO₂).
- **Osmose** : diffusion de l'**eau** à travers une membrane semi-perméable, vers le milieu le **plus concentré** en solutés.
  - milieu **hypotonique** (eau pure) → l'eau entre : globule rouge éclate, cellule végétale **turgescente** ;
  - milieu **hypertonique** (eau salée) → l'eau sort : **plasmolyse** ;
  - **isotonique** → pas de mouvement net (sérum physiologique 0,9 % NaCl).
- **Diffusion facilitée** : par des protéines canaux (glucose), sans énergie.
- **Transport actif** : contre le gradient, avec **ATP** (pompe Na⁺/K⁺). Endocytose / exocytose : vésicules.`,
`**Membrane**: a **phospholipid bilayer** + proteins (fluid mosaic model); **selectively** permeable.
- **Diffusion**: molecules move from **high** to low concentration, no energy needed (O₂, CO₂).
- **Osmosis**: diffusion of **water** through a semi-permeable membrane, toward the side **more concentrated** in solutes.
  - **hypotonic** medium (pure water) → water enters: red blood cell bursts, plant cell becomes **turgid**;
  - **hypertonic** medium (salt water) → water leaves: **plasmolysis**;
  - **isotonic** → no net movement (saline 0.9 % NaCl).
- **Facilitated diffusion**: through channel proteins (glucose), no energy.
- **Active transport**: against the gradient, using **ATP** (Na⁺/K⁺ pump). Endocytosis / exocytosis: vesicles.`),

c("bi-biomolecules", "Les molécules du vivant (glucides, lipides, protéines, acides nucléiques)", "Biomolecules (carbohydrates, lipids, proteins, nucleic acids)",
"biomolecules glucides sucres amidon cellulose glycogene lipides graisses proteines acides amines acides nucleiques biomolecules carbohydrates lipids proteins",
`| famille | monomère | exemples / rôle |
|---|---|---|
| **glucides** | oses (glucose) | énergie rapide (glucose), réserve (**amidon** chez les plantes, **glycogène** chez les animaux), structure (**cellulose**) |
| **lipides** | acides gras + glycérol | réserve d'énergie (graisses, 9 kcal/g), **membranes** (phospholipides), hormones (stéroïdes) |
| **protéines** | **20 acides aminés** (liaisons peptidiques) | enzymes, anticorps, transport (hémoglobine), structure (kératine, collagène), hormones (insuline) |
| **acides nucléiques** | nucléotides | **ADN** (information génétique), **ARN** (synthèse des protéines) |
La **forme 3D** d'une protéine détermine sa fonction ; chaleur ou pH extrême la **dénaturent**.
Tests : amidon → **eau iodée** (bleu-noir) ; glucose → liqueur de Fehling (rouge brique à chaud) ; protéines → biuret (violet) ; lipides → tache translucide.`,
`| family | building block | examples / role |
|---|---|---|
| **carbohydrates** | sugars (glucose) | quick energy (glucose), storage (**starch** in plants, **glycogen** in animals), structure (**cellulose**) |
| **lipids** | fatty acids + glycerol | energy store (fats, 9 kcal/g), **membranes** (phospholipids), hormones (steroids) |
| **proteins** | **20 amino acids** (peptide bonds) | enzymes, antibodies, transport (haemoglobin), structure (keratin, collagen), hormones (insulin) |
| **nucleic acids** | nucleotides | **DNA** (genetic information), **RNA** (protein synthesis) |
A protein's **3D shape** determines its function; heat or extreme pH **denature** it.
Tests: starch → **iodine** (blue-black); glucose → Benedict's/Fehling's (brick red when heated); proteins → biuret (purple); lipids → translucent spot.`),

c("bi-enzymes", "Les enzymes", "Enzymes",
"enzymes catalyseur biologique site actif substrat cle serrure specificite temperature optimale ph denaturation amylase enzymes active site",
`Les **enzymes** sont des **protéines** qui **catalysent** (accélèrent) les réactions du vivant sans être consommées, en abaissant l'énergie d'activation.
- **Spécificité** : le **substrat** se fixe sur le **site actif** (modèle **clé-serrure** / ajustement induit) → complexe enzyme-substrat → produits.
- Activité maximale à une **température optimale** (≈ 37 °C chez l'humain) et un **pH optimal** (pepsine de l'estomac ≈ pH 2, amylase salivaire ≈ pH 7) ; au-delà → **dénaturation** (forme détruite, irréversible).
- Le froid ralentit sans détruire (conservation au frigo).
- Exemples : **amylase** (amidon → maltose), pepsine (protéines), lipase (lipides), catalase (H₂O₂ → H₂O + O₂).
Noms souvent en **-ase**.`,
`**Enzymes** are **proteins** that **catalyse** (speed up) reactions in living things without being used up, by lowering the activation energy.
- **Specificity**: the **substrate** binds to the **active site** (**lock-and-key** / induced-fit model) → enzyme–substrate complex → products.
- Maximum activity at an **optimum temperature** (≈ 37 °C in humans) and **optimum pH** (stomach pepsin ≈ pH 2, salivary amylase ≈ pH 7); beyond that → **denaturation** (shape destroyed, irreversible).
- Cold slows them without destroying them (fridge storage).
- Examples: **amylase** (starch → maltose), pepsin (proteins), lipase (lipids), catalase (H₂O₂ → H₂O + O₂).
Names usually end in **-ase**.`),

c("bi-adn", "L'ADN : structure, gènes, chromosomes", "DNA: structure, genes, chromosomes",
"adn structure double helice nucleotides bases azotees a t c g complementarite gene chromosome genome caryotype replication dna double helix genes chromosomes",
`**ADN** = acide désoxyribonucléique : **double hélice** (Watson, Crick, Franklin, 1953) de deux brins de **nucléotides** (sucre désoxyribose + phosphate + base).
**4 bases** : adénine, thymine, cytosine, guanine, appariées par **complémentarité** : **A–T**, **C–G**. Ex. brin ATTGC → brin complémentaire **TAACG**.
- **Gène** : segment d'ADN qui code une protéine ; les versions d'un gène = **allèles**.
- **Chromosome** : ADN enroulé autour de protéines (histones). L'humain : **46 chromosomes = 23 paires** (22 paires d'autosomes + XX ou XY). **Caryotype** = photo classée des chromosomes.
- **Réplication** (avant la division) : semi-conservative, chaque brin sert de modèle (ADN polymérase).
- **Génome** humain ≈ 3 milliards de paires de bases, ≈ 20 000 gènes.`,
`**DNA** = deoxyribonucleic acid: a **double helix** (Watson, Crick, Franklin, 1953) of two strands of **nucleotides** (deoxyribose sugar + phosphate + base).
**4 bases**: adenine, thymine, cytosine, guanine, paired by **complementarity**: **A–T**, **C–G**. E.g. strand ATTGC → complementary strand **TAACG**.
- **Gene**: a DNA segment coding for a protein; versions of a gene = **alleles**.
- **Chromosome**: DNA wound around proteins (histones). Humans: **46 chromosomes = 23 pairs** (22 autosome pairs + XX or XY). **Karyotype** = sorted picture of the chromosomes.
- **Replication** (before division): semi-conservative, each strand serves as a template (DNA polymerase).
- Human **genome** ≈ 3 billion base pairs, ≈ 20,000 genes.`),

c("bi-synthese-proteines", "Synthèse des protéines : transcription et traduction", "Protein synthesis: transcription and translation",
"synthese des proteines transcription traduction arn messager arnm codon code genetique ribosome acide amine arnt mutation protein synthesis transcription translation codon",
`**ADN → ARN → protéine** (« dogme central »).
1. **Transcription** (dans le noyau) : un gène est copié en **ARN messager** ; dans l'ARN, **U** (uracile) remplace T. Ex. ADN modèle TAC GGA → ARNm **AUG CCU**.
2. **Traduction** (ribosomes, cytoplasme) : l'ARNm est lu par **codons** (3 bases) ; chaque codon = 1 acide aminé, apporté par un **ARNt**. **AUG** = départ (méthionine) ; **UAA, UAG, UGA** = stop.
**Code génétique** : 64 codons pour 20 acides aminés → **redondant** (plusieurs codons pour un même acide aminé) et **universel**.
**Mutations** : changement de la séquence (substitution, insertion, délétion). Une délétion décale la lecture (très grave) ; une substitution peut être silencieuse. Ex. drépanocytose : une seule substitution dans le gène de l'hémoglobine.`,
`**DNA → RNA → protein** ("central dogma").
1. **Transcription** (in the nucleus): a gene is copied into **messenger RNA**; in RNA, **U** (uracil) replaces T. E.g. template DNA TAC GGA → mRNA **AUG CCU**.
2. **Translation** (ribosomes, cytoplasm): the mRNA is read in **codons** (3 bases); each codon = 1 amino acid, brought by a **tRNA**. **AUG** = start (methionine); **UAA, UAG, UGA** = stop.
**Genetic code**: 64 codons for 20 amino acids → **redundant** (several codons per amino acid) and **universal**.
**Mutations**: changes in the sequence (substitution, insertion, deletion). A deletion shifts the reading frame (very serious); a substitution can be silent. E.g. sickle-cell anaemia: one substitution in the haemoglobin gene.`),

c("bi-mitose", "La mitose et le cycle cellulaire", "Mitosis and the cell cycle",
"mitose cycle cellulaire interphase prophase metaphase anaphase telophase cytocinese division cellulaire chromatides cancer mitosis cell cycle",
`**Mitose** : division d'une cellule en **2 cellules filles identiques** (même nombre de chromosomes, 2n → 2n). Sert à la **croissance**, à la **réparation** et à la reproduction asexuée.
**Cycle cellulaire** : **interphase** (croissance + **réplication de l'ADN** : chaque chromosome a 2 chromatides) → mitose → cytocinèse.
Phases (**P-M-A-T**) :
1. **Prophase** : chromosomes se condensent, fuseau se forme, l'enveloppe du noyau disparaît.
2. **Métaphase** : chromosomes alignés sur la **plaque équatoriale**.
3. **Anaphase** : les **chromatides sœurs** se séparent vers les pôles.
4. **Télophase** : 2 noyaux se reforment ; puis **cytocinèse** (division du cytoplasme).
**Cancer** : divisions incontrôlées dues à des mutations des gènes qui contrôlent le cycle.`,
`**Mitosis**: one cell divides into **2 identical daughter cells** (same chromosome number, 2n → 2n). Used for **growth**, **repair** and asexual reproduction.
**Cell cycle**: **interphase** (growth + **DNA replication**: each chromosome now has 2 chromatids) → mitosis → cytokinesis.
Phases (**P-M-A-T**):
1. **Prophase**: chromosomes condense, spindle forms, nuclear envelope breaks down.
2. **Metaphase**: chromosomes line up on the **equator**.
3. **Anaphase**: **sister chromatids** separate to the poles.
4. **Telophase**: 2 nuclei re-form; then **cytokinesis** (cytoplasm divides).
**Cancer**: uncontrolled division caused by mutations in genes that control the cycle.`),

c("bi-meiose", "La méiose et la fécondation", "Meiosis and fertilisation",
"meiose gametes haploide diploide n 2n brassage genetique crossing over fecondation zygote spermatozoide ovule meiosis gametes haploid diploid",
`**Méiose** : 2 divisions successives qui produisent **4 cellules haploïdes (n)**, toutes **différentes** : les **gamètes** (spermatozoïdes, ovules). Humain : 2n = 46 → n = **23**.
- **Méiose I** (réductionnelle) : les chromosomes **homologues** se séparent ; **crossing-over** (échange de morceaux entre homologues) = **brassage intrachromosomique**.
- Répartition au hasard des homologues = **brassage interchromosomique** (2²³ ≈ 8 millions de combinaisons).
- **Méiose II** : comme une mitose, les chromatides se séparent.
**Fécondation** : spermatozoïde (n) + ovule (n) → **zygote (2n)** → mitoses → embryon.
Méiose + fécondation → **diversité génétique**. Erreur de séparation → trisomie (ex. trisomie 21 : 47 chromosomes).
Mitose vs méiose : 2 cellules identiques 2n vs 4 cellules différentes n.`,
`**Meiosis**: 2 successive divisions producing **4 haploid cells (n)**, all **different**: the **gametes** (sperm, eggs). Humans: 2n = 46 → n = **23**.
- **Meiosis I** (reduction): **homologous** chromosomes separate; **crossing over** (exchange of pieces between homologues) shuffles genes within chromosomes.
- Random sorting of homologues = **independent assortment** (2²³ ≈ 8 million combinations).
- **Meiosis II**: like mitosis, chromatids separate.
**Fertilisation**: sperm (n) + egg (n) → **zygote (2n)** → mitosis → embryo.
Meiosis + fertilisation → **genetic diversity**. A separation error → trisomy (e.g. Down syndrome: 47 chromosomes).
Mitosis vs meiosis: 2 identical 2n cells vs 4 different n cells.`),

c("bi-mendel", "Génétique de Mendel (monohybridisme, échiquier)", "Mendelian genetics (monohybrid cross, Punnett square)",
"mendel genetique heredite allele dominant recessif homozygote heterozygote genotype phenotype echiquier de punnett croisement 3:1 mendel genetics punnett square dominant recessive",
`- **Génotype** : les allèles (ex. Aa) ; **phénotype** : le caractère visible.
- **Dominant** (majuscule A) s'exprime dès qu'il est présent ; **récessif** (a) seulement chez **aa**.
- **Homozygote** AA ou aa ; **hétérozygote** Aa.
**Échiquier** (croisement Aa × Aa) :
| | A | a |
|---|---|---|
| **A** | AA | Aa |
| **a** | Aa | aa |
→ génotypes 1 AA : 2 Aa : 1 aa ; phénotypes **3 dominants : 1 récessif** (75 % / 25 %).
**Lois de Mendel** : 1) uniformité de la F1 (AA × aa → 100 % Aa) ; 2) ségrégation des allèles dans les gamètes ; 3) assortiment indépendant (dihybridisme 9:3:3:1).
**Croisement-test** : individu dominant × aa → s'il donne des aa, il était Aa.
**Codominance** : les deux s'expriment (groupe sanguin AB).`,
`- **Genotype**: the alleles (e.g. Aa); **phenotype**: the visible trait.
- **Dominant** (capital A) shows whenever present; **recessive** (a) only in **aa**.
- **Homozygous** AA or aa; **heterozygous** Aa.
**Punnett square** (cross Aa × Aa):
| | A | a |
|---|---|---|
| **A** | AA | Aa |
| **a** | Aa | aa |
→ genotypes 1 AA : 2 Aa : 1 aa; phenotypes **3 dominant : 1 recessive** (75 % / 25 %).
**Mendel's laws**: 1) uniform F1 (AA × aa → 100 % Aa); 2) segregation of alleles into gametes; 3) independent assortment (dihybrid 9:3:3:1).
**Test cross**: dominant individual × aa → if any aa offspring appear, it was Aa.
**Codominance**: both alleles show (blood group AB).`),

c("bi-heredite-humaine", "Hérédité humaine : groupes sanguins, liée au sexe, arbres", "Human inheritance: blood groups, sex-linked traits, pedigrees",
"heredite humaine groupes sanguins abo rhesus lie au sexe chromosome x daltonisme hemophilie arbre genealogique pedigree human inheritance blood groups sex linked",
`- **Sexe** : XX femme, XY homme ; le père transmet X ou Y → 50 % / 50 %.
- **Groupes sanguins ABO** : allèles Iᴬ et Iᴮ **codominants**, i récessif. A = IᴬIᴬ ou Iᴬi ; B = IᴮIᴮ ou Iᴮi ; **AB** = IᴬIᴮ ; **O** = ii. Ex. parents Iᴬi × Iᴮi → enfants A, B, AB ou O (25 % chacun).
- **Rhésus** : Rh+ dominant sur Rh−.
- **Hérédité liée à l'X** (récessive) : **daltonisme**, **hémophilie**. Les hommes (un seul X) sont plus touchés ; une mère porteuse XᴴXʰ transmet l'allèle à 50 % de ses fils.
- **Arbre généalogique** : deux parents sains avec un enfant malade → maladie **récessive** (parents hétérozygotes). Maladie récessive autosomique : mucoviscidose ; dominante : chorée de Huntington.`,
`- **Sex**: XX female, XY male; the father passes on X or Y → 50 % / 50 %.
- **ABO blood groups**: alleles Iᴬ and Iᴮ **codominant**, i recessive. A = IᴬIᴬ or Iᴬi; B = IᴮIᴮ or Iᴮi; **AB** = IᴬIᴮ; **O** = ii. E.g. parents Iᴬi × Iᴮi → children A, B, AB or O (25 % each).
- **Rhesus**: Rh+ dominant over Rh−.
- **X-linked** (recessive) inheritance: **colour blindness**, **haemophilia**. Males (one X) are affected more often; a carrier mother XᴴXʰ passes the allele to 50 % of her sons.
- **Pedigree**: two healthy parents with an affected child → **recessive** condition (parents heterozygous). Autosomal recessive: cystic fibrosis; dominant: Huntington's disease.`),

c("bi-photosynthese", "La photosynthèse", "Photosynthesis",
"photosynthese chlorophylle chloroplaste lumiere co2 eau glucose oxygene 6co2 6h2o c6h12o6 phase claire cycle de calvin autotrophe photosynthesis chlorophyll",
`Les plantes (organismes **autotrophes**) fabriquent leur matière organique grâce à la **lumière**, dans les **chloroplastes** (pigment vert : **chlorophylle**).
**6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂** (énergie lumineuse → énergie chimique).
- **Phase lumineuse** (thylakoïdes) : la lumière coupe l'eau → **O₂ libéré** (l'oxygène vient de l'eau !) + ATP et NADPH.
- **Cycle de Calvin** (stroma) : le **CO₂** est fixé et réduit en glucose avec l'ATP et le NADPH.
Le glucose sert à la respiration, ou est stocké en **amidon**, ou transformé en cellulose.
Facteurs limitants : intensité lumineuse, concentration en CO₂, température.
Le CO₂ entre et l'O₂ sort par les **stomates** (feuilles). Base de presque toutes les chaînes alimentaires.`,
`Plants (**autotrophs**) make their own organic matter using **light**, in **chloroplasts** (green pigment: **chlorophyll**).
**6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂** (light energy → chemical energy).
- **Light reactions** (thylakoids): light splits water → **O₂ released** (the oxygen comes from water!) + ATP and NADPH.
- **Calvin cycle** (stroma): **CO₂** is fixed and reduced to glucose using the ATP and NADPH.
Glucose is used for respiration, stored as **starch**, or turned into cellulose.
Limiting factors: light intensity, CO₂ concentration, temperature.
CO₂ enters and O₂ leaves through **stomata** (leaves). The basis of almost every food chain.`),

c("bi-respiration-cellulaire", "Respiration cellulaire et fermentation", "Cellular respiration and fermentation",
"respiration cellulaire mitochondrie glucose atp glycolyse cycle de krebs fermentation lactique alcoolique aerobie anaerobie cellular respiration fermentation atp",
`Toutes les cellules (plantes comprises) récupèrent l'énergie du glucose sous forme d'**ATP**.
**Respiration aérobie** : **C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + énergie** (≈ 30–36 ATP par glucose).
Étapes : **glycolyse** (cytoplasme, glucose → 2 pyruvates, 2 ATP) → **cycle de Krebs** (mitochondrie, libère le CO₂) → **chaîne respiratoire** (mitochondrie, utilise l'O₂, produit la plupart de l'ATP et l'eau).
**Fermentation** (sans O₂, cytoplasme, seulement **2 ATP**) :
- **lactique** : glucose → acide lactique (muscles en effort intense, yaourt) ;
- **alcoolique** : glucose → éthanol + CO₂ (levures : pain, bière, vin).
C'est l'**inverse** global de la photosynthèse.`,
`All cells (plants included) release the energy in glucose as **ATP**.
**Aerobic respiration**: **C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + energy** (≈ 30–36 ATP per glucose).
Stages: **glycolysis** (cytoplasm, glucose → 2 pyruvate, 2 ATP) → **Krebs cycle** (mitochondria, releases CO₂) → **electron transport chain** (mitochondria, uses O₂, makes most ATP and the water).
**Fermentation** (no O₂, cytoplasm, only **2 ATP**):
- **lactic**: glucose → lactic acid (muscles in hard exercise, yoghurt);
- **alcoholic**: glucose → ethanol + CO₂ (yeast: bread, beer, wine).
Overall it is the **reverse** of photosynthesis.`),

c("bi-digestion", "La digestion", "Digestion",
"digestion appareil digestif bouche estomac intestin grele villosites absorption foie pancreas bile enzymes digestives gros intestin digestion digestive system",
`**Trajet** : bouche → œsophage → **estomac** → **intestin grêle** → gros intestin → rectum.
- **Bouche** : mastication + salive (**amylase** : amidon → maltose).
- **Estomac** : brassage, **acide chlorhydrique** (pH ≈ 2, tue les microbes) + **pepsine** (protéines).
- **Intestin grêle** (≈ 6 m) : suc **pancréatique** (amylase, protéases, lipase) + **bile** du **foie** (émulsionne les graisses) → nutriments simples : glucose, acides aminés, acides gras.
  **Absorption** dans le sang à travers les **villosités** (surface totale ≈ 30 m²).
- **Gros intestin** : réabsorption de l'eau, bactéries (microbiote), formation des selles.
La digestion **mécanique** fragmente, la digestion **chimique** (enzymes) découpe les grosses molécules.`,
`**Route**: mouth → oesophagus → **stomach** → **small intestine** → large intestine → rectum.
- **Mouth**: chewing + saliva (**amylase**: starch → maltose).
- **Stomach**: churning, **hydrochloric acid** (pH ≈ 2, kills microbes) + **pepsin** (proteins).
- **Small intestine** (≈ 6 m): **pancreatic** juice (amylase, proteases, lipase) + **bile** from the **liver** (emulsifies fats) → simple nutrients: glucose, amino acids, fatty acids.
  **Absorption** into the blood through the **villi** (total area ≈ 30 m²).
- **Large intestine**: water reabsorption, bacteria (microbiota), forms faeces.
**Mechanical** digestion breaks food up, **chemical** digestion (enzymes) cuts large molecules.`),

c("bi-circulation", "Cœur et circulation sanguine", "Heart and blood circulation",
"coeur circulation sanguine double circulation oreillette ventricule arteres veines capillaires sang globules rouges blancs plaquettes plasma heart circulation blood vessels",
`**Cœur** : 4 cavités — **oreillettes** (reçoivent) et **ventricules** (éjectent) ; valves = sens unique. Le cœur droit envoie le sang pauvre en O₂ aux poumons, le gauche (paroi plus épaisse) envoie le sang riche en O₂ au corps.
**Double circulation** :
- **pulmonaire** : ventricule droit → artère pulmonaire → poumons → veines pulmonaires → oreillette gauche ;
- **générale** : ventricule gauche → **aorte** → organes → veines caves → oreillette droite.
**Vaisseaux** : **artères** (partent du cœur, haute pression, paroi épaisse), **veines** (reviennent au cœur, valvules), **capillaires** (échanges avec les cellules).
**Sang** : plasma (55 %), **globules rouges** (hémoglobine, transport d'O₂), **globules blancs** (défense), **plaquettes** (coagulation).`,
`**Heart**: 4 chambers — **atria** (receive) and **ventricles** (pump out); valves = one-way. The right side sends O₂-poor blood to the lungs, the left side (thicker wall) sends O₂-rich blood to the body.
**Double circulation**:
- **pulmonary**: right ventricle → pulmonary artery → lungs → pulmonary veins → left atrium;
- **systemic**: left ventricle → **aorta** → organs → venae cavae → right atrium.
**Vessels**: **arteries** (away from the heart, high pressure, thick wall), **veins** (back to the heart, valves), **capillaries** (exchange with cells).
**Blood**: plasma (55 %), **red blood cells** (haemoglobin, carry O₂), **white blood cells** (defence), **platelets** (clotting).`),

c("bi-respiration-poumons", "Respiration pulmonaire et échanges gazeux", "Breathing and gas exchange",
"respiration pulmonaire poumons alveoles echanges gazeux diaphragme inspiration expiration trachee bronches ventilation breathing lungs alveoli gas exchange",
`**Voies respiratoires** : nez/bouche → pharynx → larynx → **trachée** → **bronches** → bronchioles → **alvéoles** (≈ 300 millions, ≈ 100 m²).
**Ventilation** : à l'**inspiration**, le **diaphragme** se contracte (s'abaisse) et les côtes s'écartent → le volume augmente, la pression baisse → l'air entre. Expiration : relâchement (passive au repos).
**Échanges gazeux** dans les alvéoles par **diffusion** (paroi très fine + capillaires) : O₂ de l'air → sang ; CO₂ du sang → air.
Air inspiré ≈ 21 % O₂, 0,04 % CO₂ ; air expiré ≈ 16 % O₂, 4 % CO₂.
Ne pas confondre : **respiration pulmonaire** (ventilation, échanges) et **respiration cellulaire** (mitochondries, ATP).
Le tabac abîme les cils et les alvéoles (emphysème, cancer).`,
`**Airways**: nose/mouth → pharynx → larynx → **trachea** → **bronchi** → bronchioles → **alveoli** (≈ 300 million, ≈ 100 m²).
**Ventilation**: on **inhalation** the **diaphragm** contracts (moves down) and the ribs move out → volume rises, pressure drops → air flows in. Exhalation: relaxation (passive at rest).
**Gas exchange** in the alveoli by **diffusion** (very thin wall + capillaries): O₂ from air → blood; CO₂ from blood → air.
Inhaled air ≈ 21 % O₂, 0.04 % CO₂; exhaled ≈ 16 % O₂, 4 % CO₂.
Don't confuse **breathing** (ventilation, exchange) with **cellular respiration** (mitochondria, ATP).
Smoking damages the cilia and alveoli (emphysema, cancer).`),

c("bi-systeme-nerveux", "Système nerveux, neurone et réflexe", "Nervous system, neurons and reflexes",
"systeme nerveux neurone synapse influx nerveux potentiel d action cerveau moelle epiniere reflexe arc reflexe neurotransmetteur nervous system neuron synapse reflex",
`- **Système nerveux central** : encéphale (cerveau, cervelet, tronc cérébral) + **moelle épinière** ; **périphérique** : nerfs.
- **Neurone** : corps cellulaire, **dendrites** (reçoivent), **axone** (transmet, gaine de myéline = plus rapide), terminaisons.
- **Message nerveux** : électrique le long de l'axone (**potentiel d'action**, jusqu'à ~100 m/s), **chimique** à la **synapse** (neurotransmetteurs : acétylcholine, dopamine, sérotonine). Drogues et médicaments agissent souvent sur les synapses.
- **Arc réflexe** (involontaire, rapide) : récepteur → neurone sensitif → **moelle épinière** → neurone moteur → muscle (ex. réflexe rotulien, retirer la main d'une plaque chaude).
- Mouvement **volontaire** : commandé par le cortex moteur.
Cerveau gauche contrôle le côté droit du corps et inversement.`,
`- **Central nervous system**: brain (cerebrum, cerebellum, brainstem) + **spinal cord**; **peripheral**: nerves.
- **Neuron**: cell body, **dendrites** (receive), **axon** (transmits; myelin sheath = faster), terminals.
- **Nerve signal**: electrical along the axon (**action potential**, up to ~100 m/s), **chemical** at the **synapse** (neurotransmitters: acetylcholine, dopamine, serotonin). Drugs and medicines often act at synapses.
- **Reflex arc** (involuntary, fast): receptor → sensory neuron → **spinal cord** → motor neuron → muscle (e.g. knee-jerk, pulling your hand off a hot plate).
- **Voluntary** movement: controlled by the motor cortex.
The left brain controls the right side of the body and vice versa.`),

c("bi-hormones", "Hormones et régulation (glycémie)", "Hormones and regulation (blood sugar)",
"hormones systeme endocrinien glandes glycemie insuline glucagon pancreas diabete homeostasie retroaction thyroide adrenaline hormones blood sugar insulin diabetes homeostasis",
`**Hormones** : messagers chimiques produits par des **glandes endocrines**, transportés par le **sang** vers des cellules cibles (récepteurs). Plus lentes mais plus durables que les nerfs.
**Homéostasie** : maintien du milieu intérieur constant par **rétroaction négative**.
**Glycémie** (≈ 1 g/L de glucose dans le sang), régulée par le **pancréas** :
- trop haute (après un repas) → **insuline** → les cellules absorbent le glucose, le foie le stocke en **glycogène** → glycémie ↓ ;
- trop basse (jeûne, effort) → **glucagon** → le foie libère du glucose → glycémie ↑.
**Diabète** : type 1 (pas d'insuline, auto-immun → injections) ; type 2 (cellules résistantes à l'insuline, lié au mode de vie).
Autres : **adrénaline** (surrénales, stress), thyroxine (thyroïde, métabolisme), œstrogènes/testostérone (puberté), ADH (eau, reins).`,
`**Hormones**: chemical messengers made by **endocrine glands**, carried in the **blood** to target cells (receptors). Slower but longer-lasting than nerves.
**Homeostasis**: keeping the internal environment constant through **negative feedback**.
**Blood sugar** (≈ 1 g/L glucose), regulated by the **pancreas**:
- too high (after a meal) → **insulin** → cells take up glucose, the liver stores it as **glycogen** → sugar ↓;
- too low (fasting, exercise) → **glucagon** → the liver releases glucose → sugar ↑.
**Diabetes**: type 1 (no insulin, autoimmune → injections); type 2 (cells resistant to insulin, linked to lifestyle).
Others: **adrenaline** (adrenal glands, stress), thyroxine (thyroid, metabolism), oestrogen/testosterone (puberty), ADH (water, kidneys).`),

c("bi-immunite", "Le système immunitaire", "The immune system",
"systeme immunitaire immunite innee adaptative globules blancs phagocytose lymphocytes b t anticorps antigene vaccination memoire immunitaire inflammation immune system antibodies vaccine",
`**Barrières** : peau, muqueuses, mucus, acidité de l'estomac.
**Immunité innée** (rapide, non spécifique) : **inflammation** (rougeur, chaleur, gonflement, douleur) ; **phagocytose** par les macrophages/granulocytes.
**Immunité adaptative** (spécifique, plus lente la 1re fois) :
- **Lymphocytes B** → plasmocytes → **anticorps** qui se fixent sur un **antigène** précis et neutralisent le microbe ;
- **Lymphocytes T** : T4 (auxiliaires, coordonnent ; cible du VIH) et **T8 cytotoxiques** (détruisent les cellules infectées).
- **Mémoire immunitaire** : 2e contact → réponse plus rapide et plus forte.
**Vaccination** : on présente un antigène inoffensif → mémoire sans maladie (prévention). **Sérothérapie** : on injecte des anticorps (traitement immédiat).
Les **antibiotiques** tuent les **bactéries**, pas les virus. Allergie = réaction excessive à un antigène inoffensif.`,
`**Barriers**: skin, mucous membranes, mucus, stomach acid.
**Innate immunity** (fast, non-specific): **inflammation** (redness, heat, swelling, pain); **phagocytosis** by macrophages/granulocytes.
**Adaptive immunity** (specific, slower the first time):
- **B lymphocytes** → plasma cells → **antibodies** that bind a specific **antigen** and neutralise the microbe;
- **T lymphocytes**: helper T4 (coordinate; HIV's target) and **cytotoxic T8** (kill infected cells).
- **Immune memory**: a second contact → faster, stronger response.
**Vaccination**: a harmless antigen is presented → memory without the disease (prevention). **Serum therapy**: ready-made antibodies are injected (immediate treatment).
**Antibiotics** kill **bacteria**, not viruses. An allergy is an over-reaction to a harmless antigen.`),

c("bi-reproduction-humaine", "Reproduction humaine et puberté", "Human reproduction and puberty",
"reproduction humaine appareil genital cycle menstruel ovulation regles puberte testicules ovaires fecondation grossesse contraception human reproduction menstrual cycle puberty",
`**Appareil masculin** : **testicules** (spermatozoïdes + testostérone), canaux déférents, prostate, pénis. **Féminin** : **ovaires** (ovules + œstrogènes/progestérone), trompes, **utérus**, vagin.
**Puberté** : déclenchée par l'hypophyse (FSH, LH) → caractères sexuels secondaires.
**Cycle menstruel** (≈ 28 jours) : règles (j1–5) → maturation d'un follicule → **ovulation** (≈ j14) → l'endomètre s'épaissit ; sans fécondation, chute de la progestérone → nouvelles règles.
**Fécondation** dans la **trompe** → zygote → nidation dans l'utérus (~j7) → embryon, puis fœtus (dès 3 mois) ; placenta = échanges mère-fœtus ; grossesse ≈ 9 mois.
**Contraception** : préservatif (protège aussi des **IST**), pilule (hormones bloquent l'ovulation), stérilet.`,
`**Male system**: **testes** (sperm + testosterone), sperm ducts, prostate, penis. **Female**: **ovaries** (eggs + oestrogen/progesterone), oviducts, **uterus**, vagina.
**Puberty**: triggered by the pituitary (FSH, LH) → secondary sexual characteristics.
**Menstrual cycle** (≈ 28 days): period (days 1–5) → a follicle matures → **ovulation** (≈ day 14) → the uterine lining thickens; without fertilisation, progesterone drops → next period.
**Fertilisation** in the **oviduct** → zygote → implants in the uterus (~day 7) → embryo, then foetus (from 3 months); placenta = mother–foetus exchange; pregnancy ≈ 9 months.
**Contraception**: condom (also protects against **STIs**), pill (hormones block ovulation), IUD.`),

c("bi-evolution", "L'évolution (Darwin, sélection naturelle)", "Evolution (Darwin, natural selection)",
"evolution darwin selection naturelle lamarck adaptation variation mutation speciation fossiles ancetre commun preuves de l evolution evolution natural selection",
`**Sélection naturelle** (Darwin, *L'Origine des espèces*, 1859) :
1. Les individus d'une population **varient** (mutations, brassage génétique) ;
2. Ces variations sont en partie **héréditaires** ;
3. Il naît plus d'individus que le milieu ne peut en nourrir → compétition ;
4. Ceux qui ont des caractères **avantageux** dans ce milieu survivent et se reproduisent plus → ces caractères deviennent **plus fréquents**.
Ex. bactéries résistantes aux antibiotiques ; phalène du bouleau (forme sombre favorisée par la pollution).
⚠️ Lamarck (« l'usage crée l'organe », hérédité des caractères acquis) est **réfuté** : la girafe n'allonge pas son cou en s'étirant.
**Preuves** : fossiles, organes **homologues** (membre des vertébrés), embryologie, ADN (parenté), observation directe.
**Spéciation** : isolement de populations → différences → espèces qui ne peuvent plus se reproduire entre elles. Humains et chimpanzés partagent un **ancêtre commun** (on ne descend pas du chimpanzé).`,
`**Natural selection** (Darwin, *On the Origin of Species*, 1859):
1. Individuals in a population **vary** (mutations, genetic shuffling);
2. Some of this variation is **inherited**;
3. More individuals are born than the environment can support → competition;
4. Those with traits **advantageous** in that environment survive and reproduce more → those traits become **more common**.
E.g. antibiotic-resistant bacteria; the peppered moth (dark form favoured by pollution).
⚠️ Lamarck ("use creates the organ", inheritance of acquired traits) is **refuted**: giraffes don't lengthen their necks by stretching.
**Evidence**: fossils, **homologous** organs (vertebrate limb), embryology, DNA (relatedness), direct observation.
**Speciation**: populations isolated → differences build up → species that can no longer interbreed. Humans and chimpanzees share a **common ancestor** (we don't descend from chimps).`),

c("bi-classification", "Classification du vivant", "Classification of living things",
"classification du vivant taxonomie regne embranchement classe ordre famille genre espece nomenclature binominale linne vertebres invertebres domaines classification taxonomy species",
`**Nomenclature binominale** (Linné) : *Genre espèce* en italique : *Homo sapiens*, *Canis lupus*.
**Rangs** : domaine → règne → embranchement → classe → ordre → famille → **genre** → **espèce** (« *Dans Ronde Église Choisit Ordre Formel Grand Évêque* »).
**Espèce** : individus capables de se reproduire entre eux et d'avoir une descendance **fertile** (cheval × âne → mulet stérile).
**3 domaines** : **Bactéries**, **Archées** (procaryotes), **Eucaryotes** (animaux, plantes, champignons, protistes).
Classification **phylogénétique** actuelle : on groupe selon les **caractères partagés hérités d'un ancêtre commun** (arbres, cladogrammes) — ex. les oiseaux sont des dinosaures.
Vertébrés : poissons, amphibiens, reptiles, oiseaux, mammifères. Les champignons ne sont **pas** des plantes (pas de photosynthèse).`,
`**Binomial naming** (Linnaeus): *Genus species* in italics: *Homo sapiens*, *Canis lupus*.
**Ranks**: domain → kingdom → phylum → class → order → family → **genus** → **species** ("*Dear King Philip Came Over For Good Soup*").
**Species**: individuals that can interbreed and produce **fertile** offspring (horse × donkey → sterile mule).
**3 domains**: **Bacteria**, **Archaea** (prokaryotes), **Eukarya** (animals, plants, fungi, protists).
Modern **phylogenetic** classification groups by **shared traits inherited from a common ancestor** (trees, cladograms) — e.g. birds are dinosaurs.
Vertebrates: fish, amphibians, reptiles, birds, mammals. Fungi are **not** plants (no photosynthesis).`),

c("bi-ecosystemes", "Écosystèmes, chaînes alimentaires et cycles", "Ecosystems, food chains and cycles",
"ecosysteme ecologie chaine alimentaire reseau trophique producteurs consommateurs decomposeurs pyramide biocenose biotope cycle du carbone biodiversite ecosystem food chain carbon cycle",
`**Écosystème** = **biotope** (milieu physique : sol, eau, climat) + **biocénose** (êtres vivants) + leurs relations.
**Chaîne alimentaire** (« est mangé par ») : **producteurs** (plantes, autotrophes) → consommateurs primaires (herbivores) → secondaires (carnivores) → … ; les **décomposeurs** (bactéries, champignons) recyclent la matière morte en minéraux. Plusieurs chaînes = **réseau trophique**.
**Pyramide** : seulement ≈ **10 %** de l'énergie passe d'un niveau au suivant (le reste : respiration, chaleur, déchets) → peu de niveaux, peu de grands prédateurs.
**Cycle du carbone** : photosynthèse (fixe le CO₂) ↔ respiration, décomposition, **combustion** des énergies fossiles (libèrent le CO₂ → effet de serre renforcé).
Relations : prédation, compétition, **symbiose** (lichen), parasitisme.
**Biodiversité** menacée par : destruction des habitats, pollution, espèces invasives, surexploitation, changement climatique.`,
`**Ecosystem** = **habitat** (physical environment: soil, water, climate) + **community** (living things) + their interactions.
**Food chain** ("is eaten by"): **producers** (plants, autotrophs) → primary consumers (herbivores) → secondary (carnivores) → …; **decomposers** (bacteria, fungi) recycle dead matter into minerals. Linked chains = **food web**.
**Pyramid**: only ≈ **10 %** of the energy passes from one level to the next (rest: respiration, heat, waste) → few levels, few top predators.
**Carbon cycle**: photosynthesis (fixes CO₂) ↔ respiration, decomposition, **burning** fossil fuels (release CO₂ → enhanced greenhouse effect).
Relationships: predation, competition, **symbiosis** (lichen), parasitism.
**Biodiversity** is threatened by habitat loss, pollution, invasive species, over-exploitation, climate change.`),

c("bi-microbes", "Bactéries, virus et antibiotiques", "Bacteria, viruses and antibiotics",
"bacteries virus microbes champignons antibiotiques resistance pathogenes infection reproduction virale vaccin hygiene bacteria virus antibiotics microbes",
`- **Bactéries** : cellules **procaryotes** vivantes (≈ 1–5 µm), se divisent toutes les 20 min dans de bonnes conditions. La plupart sont **utiles** (intestin, yaourt, décomposition) ; certaines sont **pathogènes** (angine à streptocoque, salmonellose, tuberculose).
- **Virus** : **pas des cellules** (≈ 20–300 nm) : matériel génétique (ADN ou ARN) dans une capside ; ne se reproduisent **qu'à l'intérieur d'une cellule hôte** qu'ils détournent (grippe, COVID-19, VIH, rougeole).
- **Antibiotiques** (Fleming, pénicilline, 1928) : agissent **sur les bactéries seulement**, **inutiles contre les virus**. Mauvais usage → sélection de **bactéries résistantes**.
- Prévention : hygiène (lavage des mains), **vaccins**, asepsie ; antiviraux pour quelques virus.`,
`- **Bacteria**: living **prokaryotic** cells (≈ 1–5 µm), divide every 20 min in good conditions. Most are **useful** (gut, yoghurt, decomposition); some are **pathogens** (strep throat, salmonella, tuberculosis).
- **Viruses**: **not cells** (≈ 20–300 nm): genetic material (DNA or RNA) in a protein coat; they reproduce **only inside a host cell** they hijack (flu, COVID-19, HIV, measles).
- **Antibiotics** (Fleming, penicillin, 1928): act **on bacteria only**, **useless against viruses**. Misuse → selection of **resistant bacteria**.
- Prevention: hygiene (hand washing), **vaccines**, asepsis; antivirals for a few viruses.`),
];
