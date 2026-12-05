# Oficis generats, jutjats · la jutgessa del 05/12/2026

30 oficis amb nota (lots 1, 2 i 3: #424, #448, #452) · jutjats per la sessió del guardià amb `rubrica-ofici.md`, sense API ni cost; només el model (rols, transaccions, centre) i la classe, sense salut ni autor.

| roles | intangibles | reciprocitat | especificitat | global |
|---|---|---|---|---|
| 4.17 | 3.60 | 3.83 | 4.00 | 3.77 |

Global: 23 oficis amb 4 i 7 amb 3. Cap amb 2 o menys: cap no torna a `pendents`.

## Els pitjors (global 3)

- **49.39 Transporte de grupos y traslados** (3): Mezcla transporte escolar y discrecional sin decidir; la escuela es cliente que paga, no solo quien recomienda.
- **46.11 Agente comercial de productos agrarios** (3): Roles de apoyo genéricos (oficina, agricultor que recomienda) y sin la lonja ni la referencia de precios del mercado.
- **46.12 Agente comercial de productos químicos y metales** (3): Sirve para cualquier representante comercial; no se ven los metales ni los combustibles (cotización, homologación).
- **56.40 Cooperativa de reparto de comida** (3): Supone una cooperativa de reparto de barrio y deja fuera el caso común (plataforma o central de reservas) y quién fija la comisión.
- **77.39 Alquiler de material para eventos** (3): Lo reduce a alquiler para eventos; el cliente principal de la clase (obra, industria, oficinas) no aparece.
- **93.29 Empresa de ocio y experiencias** (3): Podría ser cualquier empresa de experiencias; no se ve qué ocio ofrece (parque, sala de juegos, actividades).
- **85.52 Escuela de música y artes** (3): Las relaciones con el público de las audiciones están al revés: el alumnado da la actuación, no la agenda.

## El que es repeteix

- **El rol que recomana és genèric.** En 11 dels 30, «… que recomienda» dona «recomendación de confianza» i rep «experiencias / planes compartidos»: valdria per a qualsevol negoci. Al prompt de l'ofici: què recomana en concret i què guanya qui recomana en aquest ofici.
- **Classes àmplies reduïdes al focus.** 77.39 (lloguer de maquinària), 49.39, 56.40 i 93.29 s'escriuen per al cas d'Events Penedès o del barri i deixen fora el cas comú de la classe. No és dolent per al client del focus, però l'ofici hauria de dir a quin cas s'ajusta (`diu`).
- **Algunes transaccions van al revés** (85.52, 93.12, 79.12): qui dona i qui rep no quadra.
- **Les dotze àrees:** cap dels 30 té `arees_falten`; no hi ha cap àrea a revisar.
