# Oficis generats, jutjats · la jutgessa del 26/12/2026

120 oficis amb nota (lots 10 a 14: #474, #476, #478, #481) · jutjats per la sessió del guardià amb `rubrica-ofici.md`, sense API ni cost; només el model (rols, transaccions, centre) i la classe, sense salut ni autor. Les notes, una per ofici, a `notes.json`.

| roles | intangibles | reciprocitat | especificitat | global |
|---|---|---|---|---|
| 3.98 | 3.80 | 3.56 | 4.10 | 3.76 |

Global: 4 oficis amb 5, 84 amb 4, 31 amb 3 i **1 amb 2**, que torna a `pendents`. Puja respecte de la setmana passada (3,60), però per lots la diferència és gran:

| lot | oficis | intangibles | reciprocitat | global |
|---|---|---|---|---|
| 10 · majoristes i botigues (19/12) | 30 | 3.70 | 3.53 | 3.70 |
| 11 · botigues, entitats i tallers (21/12) | 30 | 3.30 | **2.77** | **3.23** |
| 12 · serveis personals, ensenyament, creació i patrimoni | 20 | 4.05 | 3.95 | 4.00 |
| 13 · joc, esport, salut, residències, arquitectura | 20 | 4.15 | 3.95 | 4.05 |
| 14 · laboratoris, disseny, peritatge, veterinària, lloguers | 20 | 4.10 | 4.00 | 4.10 |

## Torna a `pendents`

- **47.76 Floristería, vivero o tienda de mascotas** (global 2; especificitat i reciprocitat 2): barreja tres negocis que no comparteixen client ni norma (la flor, el viver i l'animal de companyia), la veterinària recomana pinso als clients de la floristeria i la funerària torna «colaboración y normativa de animales clara». S'ha tret de `oficis-generats.json` i és la primera de `pendents`: el lot següent la torna a escriure, triant **un** dels tres oficis (el més comú, la floristeria) i dient els altres dos a «falta».

## Els millors (global 5)

- **75.00 Clínica veterinaria de barrio**: «comunicación honesta sin tratamiento posible / confianza al final de la vida».
- **77.31 Parque de alquiler de maquinaria agrícola**: la vendimiadora, la cooperativa que cobra a la liquidació de la collita i l'ajuda per a maquinària compartida, a canvi de les hectàrees justificades.
- **87.20 Comunitat terapèutica**: l'exresident que acompanya i rep sentit per a la seva pròpia recuperació.
- **92.00 Administración de loterías**: les penyes, el joc responsable i el senyal de joc que es descontrola.

## El que es repeteix

- **Paraules d'àrea encaixades per fer el ple.** Al lot 11, 25 de 30 oficis porten «producción de…» on no es produeix res («producción de looks», «producción de demos», «producción y relevo del oficio», «producción de mociones»), 16 de 30 tornen «visibilidad y difusión…» a qui recomana, i n'hi ha que acaben en «normativa … clara», «stock al día» o «web con colaboración y consejo». És el que fa caure la reciprocitat a 2,77: el retorn no té sentit per a qui dona. La causa és la línia del prompt de les dotze àrees («cada una ha de tocarla un rol o un intercambio»): l'ofici hi arriba encaixant la paraula, no el rol. Als lots 12–14 gairebé no passa (1–3 de 60). Proposta per a la cua D (peça a part, a `banc-mapes.mjs`): que el prompt digui que l'àrea la toca **qui fa** la cosa, i que una àrea que no hi és vagi a «falta», mai encaixada en un retorn; i que `originalitat` compti com a plantilla els retorns que només enganxen paraules d'àrea («producción de», «visibilidad y difusión», «normativa … clara»).
- **Una transacció copiada entre germans.** 95.10 i 95.32 acaben igual: «datos de averías por modelo / web con colaboración y consejo». El detector de plantilla no la veu perquè surt en menys de 5 oficis.
- **El butlletí del majorista.** Al lot 10, 15 de 30 porten «boletín de…» (preus, novetats, normativa): és la nova transacció de plantilla de la comunicació, en lloc de «comunicación en redes».
- **El que demanava la jutgessa del 19/12 sí que hi és.** Els majoristes del lot 10 ja diuen exclusiva de zona, crèdit, devolucions, mermes, rappel, dipòsit i assegurança d'impagament (46.62, 46.72, 46.73, 46.82, 47.61). I quan paga l'administració es diu a canvi de què (concert, concessió, contracte de zona, ajuda per maquinària).
- **Classes calaix**, encara: 46.86 i 46.89 (global 3) i 70.10, l'oficina central, on el qui recomana no és d'una seu.
- **Les dotze àrees:** cap dels 120 té `arees_falten`. Però al lot 11 el ple és sovint de paraula, no de rol: vegeu el primer punt.
