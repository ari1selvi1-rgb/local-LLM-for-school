// Informatique (discipline obligatoire de maturité depuis 2022). Source: plan d'études Informatique Collège de Genève / École Moser.
import { mk } from "./k.js";
const c = mk("in");
export const IN = [
c("in-algorithme", "Qu'est-ce qu'un algorithme ?", "What is an algorithm?",
"algorithme definition pseudo code instructions sequence condition boucle variable entree sortie organigramme algorithm pseudocode flowchart",
`Un **algorithme** est une suite **finie** d'instructions **précises** qui résout un problème (recette, itinéraire, tri).
Briques de base :
- **variables** (stocker une valeur) et **affectation** (x ← 5) ;
- **séquence** (instructions l'une après l'autre) ;
- **condition** (*si … alors … sinon*) ;
- **boucle** (*répéter n fois*, *tant que*).
- **entrées** (données) / **sorties** (résultat).
On l'écrit en **pseudo-code** ou en **organigramme**, puis on le **programme** dans un langage (Python…).
Qualités : **correct** (bon résultat), se **termine**, **efficace** (peu d'étapes).
Ex. maximum d'une liste : max ← 1er élément ; pour chaque élément x : si x > max alors max ← x ; afficher max.`,
`An **algorithm** is a **finite** sequence of **precise** instructions that solves a problem (recipe, route, sorting).
Building blocks:
- **variables** (store a value) and **assignment** (x ← 5);
- **sequence** (one instruction after another);
- **condition** (*if … then … else*);
- **loop** (*repeat n times*, *while*).
- **inputs** (data) / **outputs** (result).
Written as **pseudocode** or a **flowchart**, then **programmed** in a language (Python…).
Qualities: **correct**, **terminates**, **efficient** (few steps).
E.g. maximum of a list: max ← first item; for each item x: if x > max then max ← x; print max.`),

c("in-python-bases", "Python : variables, types, entrées/sorties", "Python: variables, types, input/output",
"python bases variables types int float str bool print input conversion operateurs division entiere modulo python basics variables types",
`\`\`\`python
nom = input("Ton nom ? ")      # input renvoie toujours un str
age = int(input("Ton âge ? "))  # convertir en entier
print("Bonjour", nom, "tu auras", age + 1, "ans")
\`\`\`
**Types** : \`int\` (5), \`float\` (3.14), \`str\` ("texte"), \`bool\` (True/False), \`list\` ([1, 2]).
**Opérateurs** : \`+ - * /\` ; \`//\` division entière (7 // 2 = 3) ; \`%\` reste/modulo (7 % 2 = 1) ; \`**\` puissance (2 ** 10 = 1024).
Comparaisons : \`== != < > <= >=\` ; logique : \`and or not\`.
⚠️ \`=\` affecte, \`==\` compare. \`"5" + "5"\` donne \`"55"\` (texte), \`5 + 5\` donne \`10\`.
f-strings : \`print(f"{nom} a {age} ans")\`. Commentaires avec \`#\`. L'**indentation** (4 espaces) délimite les blocs.`,
`\`\`\`python
name = input("Your name? ")     # input always returns a str
age = int(input("Your age? "))  # convert to an integer
print("Hello", name, "you will be", age + 1)
\`\`\`
**Types**: \`int\` (5), \`float\` (3.14), \`str\` ("text"), \`bool\` (True/False), \`list\` ([1, 2]).
**Operators**: \`+ - * /\`; \`//\` integer division (7 // 2 = 3); \`%\` remainder/modulo (7 % 2 = 1); \`**\` power (2 ** 10 = 1024).
Comparisons: \`== != < > <= >=\`; logic: \`and or not\`.
⚠️ \`=\` assigns, \`==\` compares. \`"5" + "5"\` gives \`"55"\` (text), \`5 + 5\` gives \`10\`.
f-strings: \`print(f"{name} is {age}")\`. Comments with \`#\`. **Indentation** (4 spaces) marks blocks.`),

c("in-python-conditions", "Python : conditions if / elif / else", "Python: if / elif / else conditions",
"python if elif else condition test booleen indentation pair impair python conditions if statement",
`\`\`\`python
note = float(input("Note ? "))
if note >= 5.5:
    print("Très bien")
elif note >= 4:
    print("Suffisant")
else:
    print("Insuffisant")
\`\`\`
- Les deux-points \`:\` et l'**indentation** sont obligatoires.
- \`elif\` = « sinon si » ; on teste dans l'ordre, seul le **premier** bloc vrai s'exécute.
- Pair ou impair : \`if n % 2 == 0:\`.
- Combiner : \`if 0 <= x <= 10 and x != 5:\`.
(Notes suisses : de 1 à 6, suffisant dès 4.)`,
`\`\`\`python
grade = float(input("Grade? "))
if grade >= 5.5:
    print("Very good")
elif grade >= 4:
    print("Pass")
else:
    print("Fail")
\`\`\`
- The colon \`:\` and **indentation** are required.
- \`elif\` = "else if"; tests run in order, only the **first** true block runs.
- Even or odd: \`if n % 2 == 0:\`.
- Combine: \`if 0 <= x <= 10 and x != 5:\`.
(Swiss grades: 1 to 6, pass from 4.)`),

c("in-python-boucles", "Python : boucles for et while", "Python: for and while loops",
"python boucle for while range repeter iteration compteur somme accumulateur break python loops for while range",
`**for** (nombre de tours connu) :
\`\`\`python
for i in range(5):        # i = 0, 1, 2, 3, 4
    print(i)
somme = 0
for k in range(1, 101):   # 1 à 100 (101 exclu)
    somme = somme + k
print(somme)              # 5050
\`\`\`
**while** (tant qu'une condition est vraie) :
\`\`\`python
n = 1
while n < 1000:
    n = n * 2
print(n)                  # 1024
\`\`\`
\`range(a, b, pas)\` : de a inclus à b **exclu**. Parcourir une liste : \`for x in liste:\`.
⚠️ **Boucle infinie** si la condition du while ne devient jamais fausse. \`break\` sort de la boucle.`,
`**for** (known number of repetitions):
\`\`\`python
for i in range(5):        # i = 0, 1, 2, 3, 4
    print(i)
total = 0
for k in range(1, 101):   # 1 to 100 (101 excluded)
    total = total + k
print(total)              # 5050
\`\`\`
**while** (as long as a condition is true):
\`\`\`python
n = 1
while n < 1000:
    n = n * 2
print(n)                  # 1024
\`\`\`
\`range(a, b, step)\`: from a included to b **excluded**. Loop over a list: \`for x in my_list:\`.
⚠️ **Infinite loop** if the while condition never becomes false. \`break\` exits the loop.`),

c("in-python-fonctions", "Python : fonctions", "Python: functions",
"python fonction def return parametres arguments appel portee variable locale fonction python functions def return parameters",
`\`\`\`python
def aire_rectangle(longueur, largeur):
    """Renvoie l'aire d'un rectangle."""
    return longueur * largeur

print(aire_rectangle(3, 4))   # 12
\`\`\`
- \`def\` définit, les **paramètres** sont entre parenthèses ; on **appelle** la fonction avec des **arguments**.
- \`return\` **renvoie** une valeur (et termine la fonction) ; \`print\` ne fait qu'afficher.
- Les variables créées dans la fonction sont **locales**.
- Avantages : éviter de répéter du code, découper un problème, tester séparément.
Ex. \`def est_pair(n): return n % 2 == 0\`.`,
`\`\`\`python
def rectangle_area(length, width):
    """Return the area of a rectangle."""
    return length * width

print(rectangle_area(3, 4))   # 12
\`\`\`
- \`def\` defines it, **parameters** go in brackets; you **call** the function with **arguments**.
- \`return\` **sends back** a value (and ends the function); \`print\` only displays.
- Variables created inside are **local**.
- Benefits: no repeated code, split a problem up, test pieces separately.
E.g. \`def is_even(n): return n % 2 == 0\`.`),

c("in-python-listes", "Python : listes et chaînes de caractères", "Python: lists and strings",
"python liste list append len index slicing chaine de caracteres str methodes upper split parcours python lists strings indexing",
`\`\`\`python
notes = [4.5, 5, 6, 3.5]
notes.append(5.5)          # ajouter à la fin
print(len(notes))          # 5
print(notes[0], notes[-1]) # 4.5 5.5 (index 0 = premier, -1 = dernier)
print(notes[1:3])          # [5, 6] (tranche, 3 exclu)
print(sum(notes) / len(notes))  # moyenne
print(max(notes), sorted(notes))
\`\`\`
**Chaînes** (str) : se parcourent comme des listes mais sont **non modifiables** : \`mot = "Genève"\`, \`mot[0]\` → "G", \`len(mot)\` → 6, \`mot.upper()\`, \`"a,b".split(",")\` → ["a", "b"], \`"x" in mot\`.
Compter les voyelles : \`sum(1 for ch in mot if ch in "aeiouy")\`.
⚠️ Les index commencent à **0** ; \`liste[len(liste)]\` → IndexError.`,
`\`\`\`python
grades = [4.5, 5, 6, 3.5]
grades.append(5.5)          # add at the end
print(len(grades))          # 5
print(grades[0], grades[-1]) # 4.5 5.5 (index 0 = first, -1 = last)
print(grades[1:3])          # [5, 6] (slice, 3 excluded)
print(sum(grades) / len(grades))  # average
print(max(grades), sorted(grades))
\`\`\`
**Strings** (str): indexed like lists but **immutable**: \`word = "Geneva"\`, \`word[0]\` → "G", \`len(word)\` → 6, \`word.upper()\`, \`"a,b".split(",")\` → ["a", "b"], \`"x" in word\`.
Count vowels: \`sum(1 for ch in word if ch in "aeiouy")\`.
⚠️ Indexes start at **0**; \`my_list[len(my_list)]\` → IndexError.`),

c("in-binaire", "Le binaire et l'hexadécimal", "Binary and hexadecimal",
"binaire base 2 conversion decimal binaire hexadecimal base 16 bit octet byte puissances de 2 binary hexadecimal conversion bits bytes",
`L'ordinateur stocke tout en **bits** (0/1). **1 octet (byte) = 8 bits** → 2⁸ = 256 valeurs (0–255).
**Binaire → décimal** : chaque position vaut une puissance de 2 : 1011₂ = 8 + 0 + 2 + 1 = **11**.
**Décimal → binaire** : divisions successives par 2, lire les restes **de bas en haut** : 13 → 6 r1 → 3 r0 → 1 r1 → 0 r1 → **1101₂**.
**Hexadécimal** (base 16 : 0–9, A=10 … F=15) : 1 chiffre hexa = 4 bits : 1111 1010₂ = **FA₁₆** = 250. Couleurs web : #FF0000 = rouge.
Addition binaire : 1 + 1 = 10 (je pose 0, je retiens 1).
Unités : 1 ko = 1000 octets (1 Kio = 1024) ; Mo, Go, To.
Python : \`bin(13)\` → '0b1101', \`int("1101", 2)\` → 13, \`hex(250)\` → '0xfa'.`,
`Computers store everything in **bits** (0/1). **1 byte = 8 bits** → 2⁸ = 256 values (0–255).
**Binary → decimal**: each place is a power of 2: 1011₂ = 8 + 0 + 2 + 1 = **11**.
**Decimal → binary**: divide by 2 repeatedly, read the remainders **bottom to top**: 13 → 6 r1 → 3 r0 → 1 r1 → 0 r1 → **1101₂**.
**Hexadecimal** (base 16: 0–9, A=10 … F=15): 1 hex digit = 4 bits: 1111 1010₂ = **FA₁₆** = 250. Web colours: #FF0000 = red.
Binary addition: 1 + 1 = 10 (write 0, carry 1).
Units: 1 kB = 1000 bytes (1 KiB = 1024); MB, GB, TB.
Python: \`bin(13)\` → '0b1101', \`int("1101", 2)\` → 13, \`hex(250)\` → '0xfa'.`),

c("in-codage-information", "Codage de l'information : texte, images, son", "Encoding information: text, images, sound",
"codage information ascii unicode utf 8 image pixel rgb resolution son echantillonnage compression jpeg mp3 encoding information text images ascii unicode pixels",
`- **Texte** : chaque caractère a un numéro. **ASCII** (7 bits, 128 caractères : 'A' = 65) ; **Unicode / UTF-8** : tous les alphabets et les emojis (1 à 4 octets par caractère).
- **Images matricielles** : grille de **pixels** ; chaque pixel en **RVB** (rouge, vert, bleu), 1 octet par couleur → 24 bits/pixel (≈ 16,7 millions de couleurs). Taille brute = largeur × hauteur × 3 octets : 1920 × 1080 × 3 ≈ **6,2 Mo**. Images **vectorielles** : formes décrites mathématiquement (SVG), agrandissables sans perte.
- **Son** : **échantillonnage** (ex. 44 100 mesures par seconde, 16 bits) → numérisation.
- **Compression** : **sans perte** (ZIP, PNG) ou **avec perte** (JPEG, MP3, MP4 : on supprime ce que l'œil/l'oreille perçoit peu).`,
`- **Text**: each character has a number. **ASCII** (7 bits, 128 characters: 'A' = 65); **Unicode / UTF-8**: all alphabets and emojis (1 to 4 bytes per character).
- **Raster images**: a grid of **pixels**; each pixel in **RGB** (red, green, blue), 1 byte per colour → 24 bits/pixel (≈ 16.7 million colours). Raw size = width × height × 3 bytes: 1920 × 1080 × 3 ≈ **6.2 MB**. **Vector** images: shapes described mathematically (SVG), scalable without loss.
- **Sound**: **sampling** (e.g. 44,100 measurements per second, 16 bits) → digitisation.
- **Compression**: **lossless** (ZIP, PNG) or **lossy** (JPEG, MP3, MP4: removes what the eye/ear barely notices).`),

c("in-tri-recherche", "Algorithmes de tri et de recherche, complexité", "Sorting and searching algorithms, complexity",
"tri par selection tri par insertion tri a bulles recherche sequentielle recherche dichotomique binaire complexite o(n) o(log n) sorting searching binary search complexity",
`**Recherche** :
- **séquentielle** : on regarde les éléments un par un → jusqu'à **n** comparaisons, **O(n)**.
- **dichotomique** (liste **triée**) : on compare avec le milieu et on garde la bonne moitié → **O(log n)** : 1 million d'éléments → ≈ **20** comparaisons.
**Tris** :
- **sélection** : chercher le minimum, le mettre en premier, recommencer sur le reste ;
- **insertion** : insérer chaque élément à sa place dans la partie déjà triée (comme des cartes en main) ;
- **à bulles** : échanger les voisins mal placés, répéter.
Ces trois tris sont en **O(n²)** ; les tris rapides (fusion, quicksort ; \`sorted()\` en Python) sont en **O(n log n)**.
**Complexité** = comment le nombre d'opérations grandit avec la taille n des données.`,
`**Searching**:
- **linear**: check items one by one → up to **n** comparisons, **O(n)**.
- **binary** (**sorted** list): compare with the middle and keep the right half → **O(log n)**: 1 million items → ≈ **20** comparisons.
**Sorting**:
- **selection**: find the minimum, put it first, repeat on the rest;
- **insertion**: insert each item in its place in the sorted part (like cards in your hand);
- **bubble**: swap neighbours in the wrong order, repeat.
These three are **O(n²)**; fast sorts (merge sort, quicksort; Python's \`sorted()\`) are **O(n log n)**.
**Complexity** = how the number of operations grows with the data size n.`),

c("in-ordinateur", "Architecture d'un ordinateur", "Computer architecture",
"architecture ordinateur processeur cpu memoire vive ram stockage ssd disque dur von neumann systeme d exploitation logiciel materiel peripheriques computer architecture cpu ram",
`**Modèle de von Neumann** : **processeur (CPU)** + **mémoire** + entrées/sorties, reliés par des **bus** ; programme et données dans la même mémoire.
- **CPU** : unité de calcul (ALU) + unité de contrôle ; exécute des milliards d'instructions par seconde (fréquence en GHz, plusieurs **cœurs**).
- **RAM** (mémoire vive) : rapide, **volatile** (effacée à l'extinction), contient les programmes en cours.
- **Stockage** : SSD / disque dur, **permanent**, plus lent, plus grand.
- **Périphériques** : clavier, écran, réseau, GPU (calcul graphique, IA).
- **Logiciel** : **système d'exploitation** (Windows, macOS, Linux, iOS, Android) gère matériel, fichiers, processus ; applications par-dessus.
- Langage machine (binaire) ← compilateur/interpréteur ← langage de haut niveau (Python).`,
`**Von Neumann model**: **processor (CPU)** + **memory** + input/output, linked by **buses**; program and data share the same memory.
- **CPU**: arithmetic logic unit (ALU) + control unit; runs billions of instructions per second (clock in GHz, several **cores**).
- **RAM**: fast, **volatile** (wiped at power-off), holds running programs.
- **Storage**: SSD / hard disk, **permanent**, slower, bigger.
- **Peripherals**: keyboard, screen, network, GPU (graphics, AI).
- **Software**: the **operating system** (Windows, macOS, Linux, iOS, Android) manages hardware, files, processes; apps run on top.
- Machine code (binary) ← compiler/interpreter ← high-level language (Python).`),

c("in-reseaux-internet", "Réseaux et Internet", "Networks and the Internet",
"reseau internet adresse ip routeur paquets tcp ip dns http https web serveur client wifi protocole networks internet ip address dns http",
`- **Internet** = réseau mondial de réseaux ; le **Web** n'est qu'un service d'Internet (pages via HTTP), comme l'e-mail.
- Chaque appareil a une **adresse IP** (IPv4 : 192.168.1.10 ; IPv6 plus longue).
- Les données sont découpées en **paquets** acheminés par des **routeurs** ; **TCP/IP** garantit qu'ils arrivent tous et dans l'ordre.
- **DNS** : « annuaire » qui traduit un nom (www.ge.ch) en adresse IP.
- **Client/serveur** : le navigateur (client) demande, le serveur répond. **HTTP**, et **HTTPS** = chiffré (cadenas).
- Supports : câble cuivre, **fibre optique**, Wi-Fi, 4G/5G. Débit en Mbit/s.
- **Cloud** : données/calcul sur des serveurs distants (datacenters).`,
`- The **Internet** = a worldwide network of networks; the **Web** is just one Internet service (pages over HTTP), like email.
- Each device has an **IP address** (IPv4: 192.168.1.10; IPv6 is longer).
- Data is cut into **packets** carried by **routers**; **TCP/IP** makes sure they all arrive in order.
- **DNS**: a "phone book" that turns a name (www.ge.ch) into an IP address.
- **Client/server**: the browser (client) asks, the server answers. **HTTP**, and **HTTPS** = encrypted (padlock).
- Media: copper cable, **fibre optics**, Wi-Fi, 4G/5G. Speed in Mbit/s.
- **Cloud**: data/computing on remote servers (data centres).`),

c("in-securite-donnees", "Sécurité informatique et protection des données", "Cybersecurity and data protection",
"securite informatique mot de passe phishing hameconnage chiffrement cryptographie cesar virus malware double authentification protection des donnees lpd rgpd vie privee cybersecurity encryption phishing privacy",
`- **Mots de passe** : longs (≥ 12 caractères, phrase de passe), **uniques** par site, gestionnaire de mots de passe ; activer la **double authentification (2FA)**.
- **Hameçonnage (phishing)** : faux e-mails/SMS imitant une banque ou l'école pour voler des identifiants → vérifier l'expéditeur et l'adresse du lien, ne jamais donner son mot de passe.
- **Logiciels malveillants** : virus, chevaux de Troie, **rançongiciels** → mises à jour, sauvegardes.
- **Chiffrement** : rendre un message illisible sans la **clé**. Ex. historique : **code de César** (décalage de 3 : A → D, « BONJOUR » → « ERQMRXU ») ; aujourd'hui chiffrement **symétrique** (AES) et **asymétrique** (clé publique/privée, HTTPS).
- **Données personnelles** : Suisse **nLPD** (2023), UE **RGPD** ; réfléchir avant de publier (photos, localisation), « Internet n'oublie pas ».`,
`- **Passwords**: long (≥ 12 characters, passphrase), **unique** per site, a password manager; turn on **two-factor authentication (2FA)**.
- **Phishing**: fake emails/texts imitating a bank or school to steal logins → check the sender and link address, never give your password.
- **Malware**: viruses, trojans, **ransomware** → updates, backups.
- **Encryption**: makes a message unreadable without the **key**. Historical example: **Caesar cipher** (shift of 3: A → D, "HELLO" → "KHOOR"); today **symmetric** (AES) and **asymmetric** (public/private key, HTTPS) encryption.
- **Personal data**: Switzerland's **nFADP** (2023), EU **GDPR**; think before posting (photos, location), "the Internet never forgets".`),

c("in-ia", "Intelligence artificielle et apprentissage automatique", "Artificial intelligence and machine learning",
"intelligence artificielle ia apprentissage automatique machine learning reseau de neurones donnees d entrainement chatgpt modele de langage biais hallucination artificial intelligence machine learning neural network",
`- **IA** : programmes qui accomplissent des tâches demandant d'habitude l'intelligence humaine (reconnaître des images, traduire, jouer, écrire).
- **Apprentissage automatique** : au lieu de programmer des règles, on **entraîne** un modèle sur beaucoup d'**exemples** (données) ; il ajuste ses paramètres pour réduire ses erreurs. Supervisé (exemples étiquetés : « chat » / « chien ») ou non supervisé.
- **Réseaux de neurones** (apprentissage profond) : couches de « neurones » artificiels ; **modèles de langage** (comme celui de cette app) prédisent le **mot suivant** à partir d'énormes quantités de textes.
- **Limites** : **hallucinations** (réponses fausses mais convaincantes), **biais** des données, pas de vraie compréhension, consommation d'énergie, questions de droits d'auteur et de vie privée.
- Bon usage à l'école : vérifier les faits dans les fiches/le cours, citer, ne pas rendre un texte généré comme le sien.`,
`- **AI**: programs that do tasks usually needing human intelligence (recognising images, translating, playing games, writing).
- **Machine learning**: instead of writing rules, a model is **trained** on many **examples** (data); it tunes its parameters to reduce errors. Supervised (labelled examples: "cat" / "dog") or unsupervised.
- **Neural networks** (deep learning): layers of artificial "neurons"; **language models** (like the one in this app) predict the **next word** from huge amounts of text.
- **Limits**: **hallucinations** (wrong but convincing answers), **biased** data, no real understanding, energy use, copyright and privacy questions.
- Good school use: check facts against your notes/course, cite, don't hand in generated text as your own.`),
];
