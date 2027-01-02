# Oficis generats, jutjats · la jutgessa del 02/01/2027

100 oficis amb nota (lots 15 a 18: #484, #488 i #491, aquest encara obert) · jutjats per la sessió del guardià amb `rubrica-ofici.md`, sense API ni cost; només el model (rols, transaccions, centre) i la classe, sense salut ni autor. Les notes, una per ofici, a `notes.json`.

| roles | intangibles | reciprocitat | especificitat | global |
|---|---|---|---|---|
| 4.06 | 4.00 | 3.86 | 4.21 | 3.97 |

Global: 8 oficis amb 5, 81 amb 4, 11 amb 3 i cap amb 2. És la mitjana més alta de les cinc jutgesses (3,77 · 3,90 · 3,60 · 3,76) i **cap ofici torna a `pendents`**.

| lot | oficis | intangibles | reciprocitat | global |
|---|---|---|---|---|
| 15 · floristeria, lloguers, ETT, seguretat, neteja, oficines i obra civil (28/12) | 20 | 3.60 | 3.60 | **3.60** |
| 16 · conreus i construcció especialitzada (30/12) | 30 | 4.07 | 3.97 | 4.07 |
| 17 · ramaderia, bosc, pesca i escorxadors (30/12) | 30 | 4.07 | 3.97 | 4.03 |
| 18 · indústria alimentària (01/01) | 20 | 4.20 | 3.80 | 4.10 |

## La 47.76, tornada a escriure

La jutgessa del 26/12 la va tornar a `pendents` perquè barrejava floristeria, viver i animals. El lot 15 l'ha feta com a **floristeria de barri** sola, amb el tanatori que encarrega corones, l'organitzadora de casaments que cobra comissió i la xarxa d'enviament entre floristeries: global 4. El viver i els animals no hi són.

## Els millors (global 5)

- **01.12 Explotació arrossera**: el parc natural paga per inundar a l'hivern per als ocells, i la comunitat de regants vota el repartiment en sequera.
- **01.23 Hort de cítrics**: el comerç compra a l'arbre i el corredor taxa l'hort amb una exclusiva de paraula.
- **01.42 Boví de carn en extensiu** i **01.45 Ramat amb pastor**: pastures comunals, la muntanya neta que frena incendis i el pasturatge de tallafocs pagat per l'administració forestal.
- **43.24 Ascensors**: l'administrador de finques porta les comunitats descontentes amb el seu mantenidor; el tècnic parla serè amb el veí atrapat.
- **10.51 Formatgeria de llet crua**, **10.62 Obrador sense gluten** i **10.85 Cuina central de menjadors**: la listèria, la recol·lectora neta de blat i el que torna a la safata de cada plat.

## El que es repeteix

- **La licitació, dues vegades.** A l'obra civil del lot 15 (42.11, 42.13, 42.21) l'ajuntament dona el contracte i, en una altra transacció, la licitació o l'anunci, que tornen «oferta ajustada al plec» o «termini realista»: és la mateixa relació partida en dues per fer número. I els veïns afectats per l'obra tornen «paciència» (42.13, 42.21).
- **Qui dona la norma, mal triat.** La policia dona «l'autorització del Ministeri» a la seguretat privada (80.09), l'associació de paradistes dona la llicència de la parada (10.73) i l'administració agrària dona el permís ambiental a la sucrera (10.81). El rol existeix, però no és qui fa aquell intercanvi.
- **«Normativa complerta» com a retorn.** 12 dels 100 oficis tornen a l'administració «normativa … complerta» (quadern, torns, dates de tala). No és fals, però és la nova transacció de plantilla de l'àrea legal, com ho va ser el butlletí al lot 10; el detector no la veu perquè cada cop porta un complement diferent.
- **El relat a l'etiqueta, al lot 18.** 19 de 20 oficis porten «relat de … a l'etiqueta / al lineal / a les xarxes», i quan torna «visibilitat» sovint la dona qui la rep (10.31, 10.86). No treu cap ofici de lloc, però és el que fa que la reciprocitat del lot 18 (3,80) quedi per sota de les altres notes.
- **Dos oficis en un**, encara: 43.34 (pintura i vidrieria) i, en menor grau, 01.44 (la granja de camells és el passeig turístic, no la cria). Classes calaix: 82.40 i 81.10.
- **El que va demanar la jutgessa del 26/12 sí que hi és.** Al lot 11 l'àrea s'encaixava amb paraules («producción de looks»); als lots 15–18 gairebé no passa: l'àrea la toca qui la fa (el tècnic que recomana, l'integrador, la junta de pastures). Als lots 16 i 17, 53 de 60 tenen un rol que recomana propi de l'ofici.
- **Les dotze àrees:** cap dels 100 té `arees_falten`, i tots fan salut 100.

## Per a la cua D (peça a part, a `banc-mapes.mjs`)

Que `lot-compacte.mjs` avisi quan un ofici té dues transaccions entre els mateixos dos rols i en el mateix sentit (la licitació repetida), i que la plantilla compti «normativa … complerta» com a retorn de plantilla encara que porti complement.
