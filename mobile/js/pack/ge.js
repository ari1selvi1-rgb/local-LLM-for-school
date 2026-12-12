// Géographie 11e-M1. Source: programme de géographie École Moser (maturité) / Collège de Genève.
import { mk } from "./k.js";
const c = mk("ge");
export const GE = [
c("ge-coordonnees", "Latitude, longitude et fuseaux horaires", "Latitude, longitude and time zones",
"coordonnees geographiques latitude longitude equateur meridien de greenwich parallele fuseaux horaires decalage horaire tropiques cercle polaire latitude longitude time zones",
`- **Latitude** : angle nord/sud par rapport à l'**équateur** (0° à 90° N ou S) ; lignes = **parallèles**.
- **Longitude** : angle est/ouest par rapport au **méridien de Greenwich** (0° à 180° E ou O) ; lignes = **méridiens**.
- Genève ≈ **46,2° N, 6,1° E**.
- Parallèles remarquables : tropique du Cancer (23,4° N), du Capricorne (23,4° S), cercles polaires (66,6°) — dus à l'**inclinaison de l'axe terrestre** (23,4°), cause des **saisons**.
- **Fuseaux horaires** : la Terre tourne de 360° en 24 h → **15° = 1 heure**. Vers l'**est** on avance l'heure. Suisse : UTC+1 (UTC+2 en été).
  Ex. 12 h à Genève (UTC+1) → 6 h à New York (UTC−5) → 20 h à Tokyo (UTC+9).
- Ligne de changement de date ≈ 180°.`,
`- **Latitude**: angle north/south of the **equator** (0° to 90° N or S); lines = **parallels**.
- **Longitude**: angle east/west of the **Greenwich meridian** (0° to 180° E or W); lines = **meridians**.
- Geneva ≈ **46.2° N, 6.1° E**.
- Key parallels: Tropic of Cancer (23.4° N), Capricorn (23.4° S), polar circles (66.6°) — due to the **tilt of Earth's axis** (23.4°), which causes the **seasons**.
- **Time zones**: Earth turns 360° in 24 h → **15° = 1 hour**. Going **east**, clocks go forward. Switzerland: UTC+1 (UTC+2 in summer).
  E.g. 12:00 in Geneva (UTC+1) → 06:00 in New York (UTC−5) → 20:00 in Tokyo (UTC+9).
- International Date Line ≈ 180°.`),

c("ge-cartes-echelle", "Cartes, échelle et courbes de niveau", "Maps, scale and contour lines",
"carte echelle 1:25000 calcul de distance courbes de niveau equidistance carte topographique projection legende orientation map scale contour lines topographic",
`**Échelle** 1 : 25 000 → 1 cm sur la carte = 25 000 cm = **250 m** en réalité.
Ex. 6 cm sur une carte au 1 : 50 000 → 6 · 50 000 = 300 000 cm = **3 km**.
Grande échelle (1 : 10 000) = petite zone détaillée ; petite échelle (1 : 1 000 000) = grande zone, peu de détails.
**Courbes de niveau** : relient les points de même altitude ; **équidistance** (ex. 20 m). Courbes **serrées = pente raide** ; espacées = pente douce. Pente (%) = dénivelé / distance horizontale × 100.
**Projections** : impossible de mettre une sphère à plat sans déformer (Mercator agrandit les hautes latitudes : le Groenland paraît aussi grand que l'Afrique, qui est 14 fois plus grande).
Éléments d'une carte : **titre, légende, échelle, orientation (nord), source, date**. Cartes suisses : swisstopo.`,
`**Scale** 1 : 25,000 → 1 cm on the map = 25,000 cm = **250 m** in reality.
E.g. 6 cm on a 1 : 50,000 map → 6 · 50,000 = 300,000 cm = **3 km**.
Large scale (1 : 10,000) = small detailed area; small scale (1 : 1,000,000) = large area, little detail.
**Contour lines** join points at the same altitude; **contour interval** (e.g. 20 m). **Close lines = steep slope**; far apart = gentle. Gradient (%) = height difference / horizontal distance × 100.
**Projections**: a sphere can't be flattened without distortion (Mercator enlarges high latitudes: Greenland looks as big as Africa, which is 14 times larger).
Map essentials: **title, legend, scale, orientation (north), source, date**. Swiss maps: swisstopo.`),

c("ge-tectonique", "Structure de la Terre et tectonique des plaques", "Earth's structure and plate tectonics",
"structure interne de la terre croute manteau noyau lithosphere tectonique des plaques wegener derive des continents subduction dorsale collision faille plate tectonics earth structure",
`**Structure** : **croûte** (continentale ≈ 35 km, océanique ≈ 7 km) → **manteau** (jusqu'à 2900 km) → **noyau** externe liquide et interne solide (fer, nickel). **Lithosphère** rigide (croûte + haut du manteau) découpée en **plaques** qui glissent sur l'**asthénosphère**.
**Wegener** (1912) : dérive des continents (Pangée) — preuves : formes des côtes, fossiles, roches.
**Limites de plaques** (quelques cm/an, comme les ongles) :
- **divergentes** : écartement, **dorsales** océaniques, rifts (Islande, Atlantique) ;
- **convergentes** : **subduction** (plaque océanique sous une autre : volcans explosifs, fosses, séismes — Andes, Japon) ou **collision** de continents → **chaînes de montagnes** (Himalaya, **Alpes**) ;
- **transformantes** : coulissage (faille de San Andreas).
Moteur : courants de **convection** dans le manteau.`,
`**Structure**: **crust** (continental ≈ 35 km, oceanic ≈ 7 km) → **mantle** (to 2900 km) → liquid outer and solid inner **core** (iron, nickel). The rigid **lithosphere** (crust + upper mantle) is broken into **plates** that slide over the **asthenosphere**.
**Wegener** (1912): continental drift (Pangaea) — evidence: coastline shapes, fossils, rocks.
**Plate boundaries** (a few cm/year, like fingernails):
- **divergent**: plates separate, ocean **ridges**, rifts (Iceland, Atlantic);
- **convergent**: **subduction** (oceanic plate under another: explosive volcanoes, trenches, earthquakes — Andes, Japan) or continental **collision** → **mountain ranges** (Himalayas, **Alps**);
- **transform**: sideways sliding (San Andreas Fault).
Driver: **convection** currents in the mantle.`),

c("ge-volcans-seismes", "Volcans, séismes et risques naturels", "Volcanoes, earthquakes and natural hazards",
"volcans seismes tremblement de terre volcan effusif explosif magnitude richter epicentre foyer tsunami risque alea vulnerabilite prevention volcanoes earthquakes natural hazards risk",
`- **Volcans** : surtout aux limites de plaques (**ceinture de feu** du Pacifique) et aux points chauds (Hawaï). **Effusif** : lave fluide (Hawaï, Islande) ; **explosif** : lave visqueuse, nuées ardentes (Vésuve 79, Pinatubo).
- **Séismes** : rupture brutale le long d'une **faille** ; **foyer** (en profondeur) et **épicentre** (en surface). **Magnitude** (énergie, échelle de Richter/moment : +1 = ≈ 32 × plus d'énergie) ≠ **intensité** (dégâts observés). Peuvent provoquer des **tsunamis** (2004, 2011).
- La Suisse a une sismicité modérée (Bâle 1356, Valais).
**Risque = aléa × vulnérabilité** (enjeux humains). Un même séisme tue beaucoup plus dans un pays pauvre (constructions, secours).
Prévention : normes parasismiques, cartes des dangers, alerte, éducation. Autres risques en Suisse : crues, avalanches, glissements de terrain, laves torrentielles.`,
`- **Volcanoes**: mostly at plate boundaries (Pacific **Ring of Fire**) and hotspots (Hawaii). **Effusive**: runny lava (Hawaii, Iceland); **explosive**: sticky lava, pyroclastic flows (Vesuvius 79 CE, Pinatubo).
- **Earthquakes**: sudden slip along a **fault**; **focus** (underground) and **epicentre** (surface). **Magnitude** (energy; +1 = ≈ 32 × more energy) ≠ **intensity** (observed damage). Can trigger **tsunamis** (2004, 2011).
- Switzerland has moderate seismic activity (Basel 1356, Valais).
**Risk = hazard × vulnerability** (people and assets exposed). The same quake kills far more in a poor country (buildings, rescue).
Prevention: earthquake-proof building codes, hazard maps, warnings, education. Other Swiss hazards: floods, avalanches, landslides, debris flows.`),

c("ge-alpes-glaciers", "Les Alpes, les glaciers et le relief suisse", "The Alps, glaciers and Swiss landforms",
"alpes formation orogenese glaciers glaciation erosion glaciaire vallee en u moraine plateau jura relief suisse retrait des glaciers alps glaciers landforms",
`- **Formation des Alpes** : collision des plaques **africaine (Adria)** et **européenne** depuis ≈ 100 Ma (surtout −35 Ma) → plissements, nappes de charriage ; elles montent encore d'environ 1 mm/an.
- **3 grandes régions** suisses : **Jura** (≈ 10 % ; calcaire plissé), **Plateau** (≈ 30 % ; molasse, la majorité de la population et des villes), **Alpes** (≈ 60 %).
- **Glaciations** (dernière maximale ≈ −20 000) : les glaciers recouvraient le Plateau. **Érosion glaciaire** → **vallées en U**, lacs (Léman, Zurich), **moraines**, blocs erratiques ; l'érosion par les rivières forme des **vallées en V**.
- **Glaciers aujourd'hui** : le plus grand est l'**Aletsch** (≈ 23 km) ; **recul rapide** (les glaciers suisses ont perdu plus de la moitié de leur volume depuis 1850 ; record en 2022–2023) à cause du **réchauffement climatique**.
- Point culminant : **pointe Dufour** (4634 m, Mont Rose) ; point le plus bas : lac Majeur (193 m).`,
`- **Alps formation**: collision of the **African (Adria)** and **European** plates since ≈ 100 Ma (mainly 35 Ma ago) → folds and nappes; they still rise about 1 mm/year.
- **3 Swiss regions**: **Jura** (≈ 10 %; folded limestone), **Plateau** (≈ 30 %; molasse, most people and cities), **Alps** (≈ 60 %).
- **Ice ages** (last maximum ≈ 20,000 years ago): glaciers covered the Plateau. **Glacial erosion** → **U-shaped valleys**, lakes (Geneva, Zurich), **moraines**, erratic boulders; rivers carve **V-shaped valleys**.
- **Glaciers today**: largest is the **Aletsch** (≈ 23 km); **rapid retreat** (Swiss glaciers have lost over half their volume since 1850; record losses 2022–2023) due to **global warming**.
- Highest point: **Dufourspitze** (4634 m, Monte Rosa); lowest: Lake Maggiore (193 m).`),

c("ge-climat", "Temps, climat et zones climatiques", "Weather, climate and climate zones",
"climat meteo temps difference zones climatiques tropical aride tempere continental polaire montagnard koppen facteurs du climat latitude altitude ocean climate weather climate zones",
`- **Temps (météo)** : état de l'atmosphère à un moment et un lieu donnés. **Climat** : moyenne du temps sur **≥ 30 ans**.
- **Facteurs** : **latitude** (énergie solaire reçue), **altitude** (≈ **−0,6 °C par 100 m**), distance à la mer (océanique doux vs continental contrasté), courants marins (Gulf Stream), relief (effet de **foehn**, versants), circulation atmosphérique.
- **Grandes zones** : **équatoriale** (chaud et humide toute l'année), **tropicale** (saison sèche/humide), **aride** (déserts, vers 30° : Sahara), **tempérée** (océanique, méditerranéen, continental), **polaire**, + **montagnard**.
- **Genève** : climat tempéré de transition (océanique/continental), ≈ 10–11 °C de moyenne annuelle, ≈ 1000 mm de pluie ; **bise** (vent froid du nord-est).
- Climat **méditerranéen** : étés chauds et secs, hivers doux et humides (Tessin partiellement).`,
`- **Weather**: state of the atmosphere at a given time and place. **Climate**: average weather over **≥ 30 years**.
- **Factors**: **latitude** (solar energy received), **altitude** (≈ **−0.6 °C per 100 m**), distance from the sea (mild oceanic vs contrasting continental), ocean currents (Gulf Stream), relief (**foehn** wind, slopes), atmospheric circulation.
- **Main zones**: **equatorial** (hot and wet all year), **tropical** (wet/dry seasons), **arid** (deserts, around 30°: Sahara), **temperate** (oceanic, Mediterranean, continental), **polar**, + **mountain**.
- **Geneva**: transitional temperate climate (oceanic/continental), ≈ 10–11 °C annual mean, ≈ 1000 mm of rain; the **bise** (cold north-east wind).
- **Mediterranean** climate: hot dry summers, mild wet winters (partly Ticino).`),

c("ge-climogramme", "Lire et commenter un climogramme", "Reading a climate graph (climograph)",
"climogramme diagramme ombrothermique temperatures precipitations mois sec p < 2t amplitude thermique lecture climogramme climate graph climograph",
`**Climogramme** : **barres** = précipitations mensuelles (mm, axe de droite), **courbe** = températures moyennes (°C, axe de gauche), sur 12 mois.
**Méthode** :
1. Identifier lieu, hémisphère (été en juillet au nord, en janvier au sud), altitude.
2. **Températures** : moyenne annuelle, mois le plus chaud et le plus froid, **amplitude thermique** (max − min) : faible (< 10 °C) = influence océanique ou équatoriale ; forte (> 20 °C) = continental.
3. **Précipitations** : total annuel, répartition, **mois secs** (Gaussen : **P < 2T**, avec P en mm et T en °C, souvent dessinés avec P = 2T sur l'échelle).
4. **Conclure** sur le type de climat et ses conséquences (végétation, agriculture).
Ex. T toujours > 25 °C, P > 150 mm chaque mois → **équatorial**. Étés secs et chauds, hivers doux pluvieux → **méditerranéen**.`,
`**Climograph**: **bars** = monthly precipitation (mm, right axis), **line** = mean temperature (°C, left axis), over 12 months.
**Method**:
1. Identify place, hemisphere (summer in July in the north, January in the south), altitude.
2. **Temperature**: annual mean, warmest and coldest month, **annual range** (max − min): small (< 10 °C) = oceanic or equatorial; large (> 20 °C) = continental.
3. **Precipitation**: annual total, distribution, **dry months** (Gaussen: **P < 2T**, P in mm and T in °C; graphs often use the P = 2T scale).
4. **Conclude** on the climate type and its effects (vegetation, farming).
E.g. T always > 25 °C, P > 150 mm every month → **equatorial**. Hot dry summers, mild rainy winters → **Mediterranean**.`),

c("ge-changement-climatique", "Effet de serre et changement climatique", "Greenhouse effect and climate change",
"changement climatique rechauffement climatique effet de serre co2 methane giec ipcc accord de paris 1.5 degres consequences fonte des glaces montee des eaux attenuation adaptation climate change global warming greenhouse effect",
`- **Effet de serre naturel** : certains gaz (vapeur d'eau, **CO₂**, **méthane** CH₄, N₂O) retiennent une partie du rayonnement infrarouge de la Terre → température moyenne ≈ +15 °C au lieu de −18 °C. Indispensable à la vie.
- **Effet de serre renforcé** : depuis la révolution industrielle, CO₂ de ≈ 280 ppm à **> 420 ppm** (combustion du charbon, pétrole, gaz ; déforestation) ; méthane (élevage, rizières).
- Réchauffement global ≈ **+1,2 °C** depuis 1850 (Suisse : ≈ **+2,5 °C** sur la même période, les Alpes réagissent plus fort). Rapports du **GIEC**.
- **Conséquences** : fonte des glaciers et du pergélisol, montée du niveau des mers, vagues de chaleur, sécheresses, pluies extrêmes, migrations, biodiversité menacée.
- **Réponses** : **atténuation** (réduire les émissions : renouvelables, isolation, transports) et **adaptation** (protections contre les crues, cultures). **Accord de Paris** (2015) : limiter le réchauffement « bien en dessous de 2 °C », viser 1,5 °C ; Suisse : objectif **zéro émission nette en 2050**.`,
`- **Natural greenhouse effect**: some gases (water vapour, **CO₂**, **methane** CH₄, N₂O) trap part of Earth's infrared radiation → mean temperature ≈ +15 °C instead of −18 °C. Essential for life.
- **Enhanced greenhouse effect**: since the Industrial Revolution CO₂ rose from ≈ 280 ppm to **> 420 ppm** (burning coal, oil, gas; deforestation); methane (livestock, rice paddies).
- Global warming ≈ **+1.2 °C** since 1850 (Switzerland: ≈ **+2.5 °C** over the same period; the Alps react more strongly). **IPCC** reports.
- **Consequences**: melting glaciers and permafrost, sea-level rise, heatwaves, droughts, extreme rain, migration, threatened biodiversity.
- **Responses**: **mitigation** (cut emissions: renewables, insulation, transport) and **adaptation** (flood defences, crops). **Paris Agreement** (2015): keep warming "well below 2 °C", aim for 1.5 °C; Switzerland: **net zero by 2050**.`),

c("ge-eau", "Le cycle de l'eau, le Rhône et le Léman", "The water cycle, the Rhône and Lake Geneva",
"cycle de l eau evaporation condensation precipitations ruissellement infiltration bassin versant rhone leman lac chateau d eau de l europe ressource en eau water cycle rhone lake geneva",
`**Cycle de l'eau** : **évaporation** (océans, lacs) + transpiration des plantes → **condensation** (nuages) → **précipitations** → **ruissellement** (rivières) et **infiltration** (nappes phréatiques) → retour à la mer. 97 % de l'eau terrestre est salée ; l'eau douce est surtout dans les glaces.
**Bassin versant** : territoire dont les eaux s'écoulent vers un même cours d'eau.
**Suisse = « château d'eau de l'Europe »** : sources du **Rhin** (→ mer du Nord), du **Rhône** (→ Méditerranée), de l'Inn (→ Danube, mer Noire) et du Tessin (→ Pô, Adriatique) ; ≈ 6 % des réserves d'eau douce d'Europe ; hydroélectricité (≈ 55–60 % de l'électricité suisse).
**Le Rhône** naît au glacier du Rhône (Valais), traverse le **Léman** (plus grand lac d'Europe occidentale, ≈ 580 km², partagé avec la France) et ressort à **Genève**, où il reçoit l'**Arve**.`,
`**Water cycle**: **evaporation** (oceans, lakes) + plant transpiration → **condensation** (clouds) → **precipitation** → **runoff** (rivers) and **infiltration** (groundwater) → back to the sea. 97 % of Earth's water is salty; fresh water is mostly ice.
**Drainage basin**: the area whose water flows into the same river.
**Switzerland = "water tower of Europe"**: sources of the **Rhine** (→ North Sea), **Rhône** (→ Mediterranean), Inn (→ Danube, Black Sea) and Ticino (→ Po, Adriatic); ≈ 6 % of Europe's fresh water; hydropower (≈ 55–60 % of Swiss electricity).
**The Rhône** rises at the Rhône Glacier (Valais), flows through **Lake Geneva** (largest lake in Western Europe, ≈ 580 km², shared with France) and leaves it at **Geneva**, where the **Arve** joins it.`),

c("ge-population", "Population mondiale et transition démographique", "World population and the demographic transition",
"population mondiale demographie natalite mortalite accroissement naturel transition demographique pyramide des ages fecondite vieillissement densite world population demographic transition population pyramid",
`- Population mondiale : ≈ **8 milliards** (2022) ; ≈ 1 milliard en 1800. Pays les plus peuplés : **Inde**, Chine (≈ 1,4 milliard chacun).
- **Taux de natalité / mortalité** (‰) ; **accroissement naturel** = natalité − mortalité ; **fécondité** = enfants par femme (seuil de renouvellement ≈ **2,1**). Suisse ≈ 1,4.
- **Transition démographique** : 1) natalité et mortalité **hautes** ; 2) la mortalité **baisse** (médecine, hygiène, alimentation) → **explosion démographique** ; 3) la natalité baisse à son tour (éducation des filles, urbanisation, contraception) ; 4) les deux sont **basses**, population stable ou vieillissante. L'Europe l'a terminée ; une partie de l'Afrique est en phase 2–3.
- **Pyramide des âges** : base large = population jeune (pays en développement) ; forme de « champignon » / urne = **vieillissement** (Europe, Japon, Suisse) → enjeux de retraites (AVS).
- **Densité** = habitants / km² (Suisse ≈ 220 ; Genève ≈ 2000).`,
`- World population: ≈ **8 billion** (2022); ≈ 1 billion in 1800. Most populous: **India**, China (≈ 1.4 billion each).
- **Birth / death rates** (‰); **natural increase** = births − deaths; **fertility** = children per woman (replacement level ≈ **2.1**). Switzerland ≈ 1.4.
- **Demographic transition**: 1) **high** birth and death rates; 2) death rate **falls** (medicine, hygiene, food) → **population boom**; 3) birth rate falls too (girls' education, urbanisation, contraception); 4) both **low**, population stable or ageing. Europe has completed it; parts of Africa are in stages 2–3.
- **Population pyramid**: wide base = young population (developing countries); "mushroom" / urn shape = **ageing** (Europe, Japan, Switzerland) → pension issues (AVS).
- **Density** = people / km² (Switzerland ≈ 220; Geneva ≈ 2000).`),

c("ge-migrations", "Les migrations", "Migration",
"migrations migrants immigration emigration refugies facteurs push pull attraction repulsion exode rural frontaliers suisse etrangers asile migration refugees push pull factors",
`- **Migration** : déplacement durable de population (≥ 1 an). Émigration (départ) / immigration (arrivée). ≈ 280 millions de migrants internationaux (≈ 3,5 % de l'humanité).
- **Facteurs** : **répulsifs** (*push* : pauvreté, chômage, guerre, persécutions, catastrophes, climat) et **attractifs** (*pull* : emploi, salaires, sécurité, famille, études).
- Types : économiques, **réfugiés** (Convention de Genève de **1951** : personne persécutée), déplacés internes, migrations climatiques, **exode rural** (campagne → ville).
- **Suisse** : pays d'émigration jusqu'à la fin du XIXe s., puis d'**immigration** (Italiens, Espagnols, Portugais, ex-Yougoslaves, Allemands, Français) ; ≈ **25–27 %** d'étrangers. Genève ≈ 40 % d'étrangers et de nombreux **frontaliers** (France voisine).
- Conséquences : envois d'argent (remises), « fuite des cerveaux », main-d'œuvre, diversité culturelle, débats politiques.`,
`- **Migration**: lasting movement of people (≥ 1 year). Emigration (leaving) / immigration (arriving). ≈ 280 million international migrants (≈ 3.5 % of humanity).
- **Factors**: **push** (poverty, unemployment, war, persecution, disasters, climate) and **pull** (jobs, wages, safety, family, studies).
- Types: economic, **refugees** (1951 **Geneva** Convention: a persecuted person), internally displaced, climate migration, **rural exodus** (countryside → city).
- **Switzerland**: a country of emigration until the late 19th c., then of **immigration** (Italians, Spaniards, Portuguese, ex-Yugoslavs, Germans, French); ≈ **25–27 %** foreign nationals. Geneva ≈ 40 % foreigners and many **cross-border commuters** (neighbouring France).
- Consequences: remittances, brain drain, labour force, cultural diversity, political debate.`),

c("ge-urbanisation", "Urbanisation et villes", "Urbanisation and cities",
"urbanisation ville agglomeration metropole megapole bidonville etalement urbain periurbanisation centre peripherie mobilite grand geneve leman express urbanization cities urban sprawl",
`- Plus de **55 %** de l'humanité vit en ville (≈ 30 % en 1950 ; ≈ 68 % prévus en 2050). Suisse : ≈ 75 % urbaine.
- **Mégapoles** (> 10 millions) : Tokyo, Delhi, Shanghai, São Paulo, Lagos…
- Dans les pays en développement : croissance rapide, **bidonvilles** (≈ 1 milliard d'habitants), manque d'infrastructures. Dans les pays riches : **étalement urbain**, **périurbanisation** (vivre en périphérie, travailler au centre) → pendularité, embouteillages, perte de terres agricoles.
- Organisation : **centre** (CBD : affaires, commerces), banlieues, périurbain ; ségrégation socio-spatiale, **gentrification**.
- **Grand Genève** : agglomération **transfrontalière** (≈ 1 million d'habitants, cantons de Genève et Vaud + Ain et Haute-Savoie) ; **Léman Express** (2019) ; pénurie de logements à Genève, beaucoup de frontaliers.
- **Ville durable** : densification, transports publics, mobilité douce, espaces verts.`,
`- Over **55 %** of humanity lives in cities (≈ 30 % in 1950; ≈ 68 % expected by 2050). Switzerland: ≈ 75 % urban.
- **Megacities** (> 10 million): Tokyo, Delhi, Shanghai, São Paulo, Lagos…
- In developing countries: rapid growth, **slums** (≈ 1 billion people), lack of infrastructure. In rich countries: **urban sprawl**, **peri-urbanisation** (live on the edge, work in the centre) → commuting, traffic jams, loss of farmland.
- Structure: **centre** (CBD: business, shops), suburbs, peri-urban ring; socio-spatial segregation, **gentrification**.
- **Greater Geneva**: a **cross-border** urban area (≈ 1 million people, cantons of Geneva and Vaud + Ain and Haute-Savoie); **Léman Express** (2019); housing shortage in Geneva, many cross-border commuters.
- **Sustainable city**: densification, public transport, walking/cycling, green spaces.`),

c("ge-mondialisation", "La mondialisation", "Globalisation",
"mondialisation globalisation echanges commerciaux conteneurs firmes multinationales delocalisation division internationale du travail omc flux internet inegalites globalization multinational companies trade",
`**Mondialisation** : mise en relation croissante des économies et des sociétés du monde par des **flux** (marchandises, capitaux, personnes, informations).
- **Facteurs** : baisse des coûts de transport (**conteneur**, porte-conteneurs), révolution numérique (Internet), libéralisation du commerce (**OMC**, siège à **Genève**), fin de la guerre froide.
- **Acteurs** : États, **firmes multinationales/transnationales** (Nestlé à Vevey, Novartis et Roche à Bâle), organisations internationales, ONG.
- **Division internationale du travail** : conception dans les pays riches, **délocalisation** de la production vers des pays à bas salaires (Asie) ; ex. un smartphone assemblé en Chine avec des pièces de 30 pays.
- **Pôles** : la **Triade** (Amérique du Nord, Europe, Asie de l'Est) + émergents (Chine, Inde, Brésil).
- **Effets** : croissance, recul de l'extrême pauvreté, mais **inégalités**, régions « en marge », pollution des transports, uniformisation culturelle, dépendances (pénuries COVID-19). Altermondialisme, relocalisation.`,
`**Globalisation**: the growing interconnection of the world's economies and societies through **flows** (goods, capital, people, information).
- **Drivers**: cheaper transport (**shipping container**, container ships), digital revolution (Internet), trade liberalisation (**WTO**, based in **Geneva**), end of the Cold War.
- **Actors**: states, **multinational/transnational companies** (Nestlé in Vevey, Novartis and Roche in Basel), international organisations, NGOs.
- **International division of labour**: design in rich countries, **offshoring** of production to low-wage countries (Asia); e.g. a smartphone assembled in China with parts from 30 countries.
- **Centres**: the **Triad** (North America, Europe, East Asia) + emerging economies (China, India, Brazil).
- **Effects**: growth, less extreme poverty, but **inequality**, regions left behind, transport pollution, cultural uniformity, dependencies (COVID-19 shortages). Alter-globalisation, reshoring.`),

c("ge-developpement", "Développement et inégalités (IDH)", "Development and inequality (HDI)",
"developpement inegalites pib par habitant idh indice de developpement humain nord sud pays emergents pma pauvrete esperance de vie development inequality gdp hdi",
`- **PIB par habitant** : richesse produite par personne (en $ PPA). Ne dit rien de la répartition ni de la qualité de vie.
- **IDH** (Indice de développement humain, PNUD, entre 0 et 1) combine **santé** (espérance de vie), **éducation** (années de scolarisation) et **niveau de vie** (revenu par habitant). La **Suisse** est parmi les premiers (≈ 0,96) ; les plus bas sont en Afrique subsaharienne (Niger, Tchad, Somalie…).
- Catégories : pays développés, **émergents** (Chine, Inde, Brésil, Afrique du Sud), **PMA** (pays les moins avancés).
- Limite « **Nord/Sud** » trop simple aujourd'hui : fortes inégalités **à l'intérieur** des pays (coefficient de Gini).
- Facteurs : histoire (colonisation), institutions, éducation, santé, conflits, climat, accès à la mer, ressources.
- **Objectifs de développement durable** (ONU, 2030) : 17 ODD (pauvreté, faim, éducation, égalité, climat…).`,
`- **GDP per capita**: wealth produced per person (in $ PPP). Says nothing about distribution or quality of life.
- **HDI** (Human Development Index, UNDP, from 0 to 1) combines **health** (life expectancy), **education** (years of schooling) and **living standard** (income per head). **Switzerland** ranks among the top (≈ 0.96); the lowest are in sub-Saharan Africa (Niger, Chad, Somalia…).
- Categories: developed countries, **emerging** (China, India, Brazil, South Africa), **LDCs** (least developed countries).
- The "**North/South**" divide is too simple today: big inequality **within** countries (Gini coefficient).
- Factors: history (colonisation), institutions, education, health, conflict, climate, sea access, resources.
- **Sustainable Development Goals** (UN, 2030): 17 SDGs (poverty, hunger, education, equality, climate…).`),

c("ge-suisse", "La Suisse : régions, langues, cantons", "Switzerland: regions, languages, cantons",
"geographie de la suisse 26 cantons langues nationales allemand francais italien romanche population 9 millions berne villes principales federalisme suisse romande switzerland geography cantons languages",
`- ≈ **41 285 km²**, ≈ **9 millions** d'habitants ; **26 cantons** ; capitale fédérale (« ville fédérale ») **Berne**. Plus grandes villes : **Zurich**, **Genève**, Bâle, Lausanne, Berne.
- **4 langues nationales** : **allemand** (≈ 62 %, souvent dialectes suisses alémaniques), **français** (≈ 23 %, Suisse romande), **italien** (≈ 8 %, Tessin, sud des Grisons), **romanche** (≈ 0,5 %, Grisons). Cantons **bilingues** : Fribourg, Valais, Berne ; trilingue : Grisons.
- **Régions** : Jura, Plateau, Alpes (voir relief).
- Économie : services (≈ 75 % des emplois : banque, assurances, tourisme, organisations internationales), industrie de pointe (pharma, machines, **horlogerie**), agriculture (≈ 2–3 % des emplois, subventionnée).
- **Fédéralisme** : Confédération, cantons, communes (≈ 2100) ; **démocratie directe**.
- Pays enclavé : frontières avec France, Allemagne, Autriche, Liechtenstein, Italie.`,
`- ≈ **41,285 km²**, ≈ **9 million** people; **26 cantons**; federal city **Bern**. Largest cities: **Zurich**, **Geneva**, Basel, Lausanne, Bern.
- **4 national languages**: **German** (≈ 62 %, often Swiss German dialects), **French** (≈ 23 %, Romandy), **Italian** (≈ 8 %, Ticino, southern Graubünden), **Romansh** (≈ 0.5 %, Graubünden). **Bilingual** cantons: Fribourg, Valais, Bern; trilingual: Graubünden.
- **Regions**: Jura, Plateau, Alps (see landforms).
- Economy: services (≈ 75 % of jobs: banking, insurance, tourism, international organisations), high-tech industry (pharma, machinery, **watchmaking**), farming (≈ 2–3 % of jobs, subsidised).
- **Federalism**: Confederation, cantons, communes (≈ 2100); **direct democracy**.
- Landlocked: borders with France, Germany, Austria, Liechtenstein, Italy.`),

c("ge-energie-ressources", "Énergie et ressources", "Energy and resources",
"energie ressources energies renouvelables non renouvelables fossiles petrole charbon gaz nucleaire hydraulique solaire eolien transition energetique strategie energetique 2050 suisse energy resources renewable",
`- **Non renouvelables** : **fossiles** (pétrole, gaz, charbon : ≈ 80 % de l'énergie mondiale, émettent du CO₂) et **uranium** (nucléaire : peu de CO₂ mais déchets radioactifs, risque d'accident — Tchernobyl 1986, Fukushima 2011).
- **Renouvelables** : **hydraulique**, **solaire**, **éolien**, biomasse, géothermie. Intermittence (solaire, vent) → besoin de stockage (barrages à pompage-turbinage).
- **Suisse** : électricité ≈ **55–60 % hydraulique**, ≈ 30 % nucléaire, le reste solaire et autres ; mais énergie totale encore ≈ 50 % fossile (chauffage, transports, importés). **Stratégie énergétique 2050** : pas de nouvelles centrales nucléaires (votation 2017), efficacité, renouvelables.
- Ressources aussi : eau, sols, **métaux rares** (lithium, cobalt pour les batteries), forêts.
- Enjeux géopolitiques : dépendance aux importations (gaz russe, 2022), pays producteurs (OPEP).`,
`- **Non-renewable**: **fossil fuels** (oil, gas, coal: ≈ 80 % of world energy, emit CO₂) and **uranium** (nuclear: little CO₂ but radioactive waste, accident risk — Chernobyl 1986, Fukushima 2011).
- **Renewable**: **hydro**, **solar**, **wind**, biomass, geothermal. Intermittent (sun, wind) → need for storage (pumped-storage dams).
- **Switzerland**: electricity ≈ **55–60 % hydro**, ≈ 30 % nuclear, the rest solar and others; but total energy still ≈ 50 % fossil (heating, transport, imported). **Energy Strategy 2050**: no new nuclear plants (2017 vote), efficiency, renewables.
- Other resources: water, soil, **critical metals** (lithium, cobalt for batteries), forests.
- Geopolitics: import dependence (Russian gas, 2022), producer countries (OPEC).`),

c("ge-developpement-durable", "Le développement durable", "Sustainable development",
"developpement durable rapport brundtland trois piliers environnement social economique empreinte ecologique biodiversite agriculture alimentation consommation responsable sustainable development ecological footprint",
`**Définition** (rapport **Brundtland**, 1987) : « un développement qui répond aux besoins du présent sans compromettre la capacité des **générations futures** à répondre aux leurs ».
**3 piliers** : **environnemental** (vivable), **social** (équitable), **économique** (viable) — + gouvernance.
- **Empreinte écologique** : surface nécessaire pour produire ce qu'on consomme et absorber nos déchets/CO₂. Si tout le monde vivait comme en Suisse, il faudrait ≈ **3 planètes**.
- **Alimentation et agriculture** : agriculture intensive (rendements, mais pesticides, sols, eau) vs biologique / agroécologie ; gaspillage alimentaire (≈ ⅓ de la nourriture) ; viande = forte empreinte.
- Exemples d'actions : transports publics, énergies renouvelables, recyclage, économie circulaire, produits locaux et de saison, réduction des déchets.
- Échelles : ONU (ODD 2030, Agenda 21), États, cantons, communes, citoyens.`,
`**Definition** (**Brundtland** report, 1987): "development that meets the needs of the present without compromising the ability of **future generations** to meet their own needs".
**3 pillars**: **environmental** (liveable), **social** (fair), **economic** (viable) — + governance.
- **Ecological footprint**: the area needed to produce what we consume and absorb our waste/CO₂. If everyone lived like the Swiss we would need ≈ **3 planets**.
- **Food and farming**: intensive farming (high yields, but pesticides, soil, water) vs organic / agroecology; food waste (≈ ⅓ of food); meat = large footprint.
- Example actions: public transport, renewables, recycling, circular economy, local and seasonal products, less waste.
- Levels: UN (SDGs 2030, Agenda 21), states, cantons, communes, citizens.`),
];
