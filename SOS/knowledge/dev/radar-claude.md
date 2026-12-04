---
tipo: proceso
de: casa
rol: [sistemas, operaciones]
fase: sostiene
visible: pública
estado: vigente
etiquetas: [innovacio, ia, millora-continua]
---
# El radar de Claude · les novetats entren mesurades

Aprovat per l'Álvaro el 30/11/2026: una línia d'innovació que incorpori de
manera contínua el que surt de nou a Claude i a Claude Code, al servei del
codex i de la millora contínua, i que després arribi als clients. La proposta
sencera és a `/mnt/project-files/innovacion/linea-innovacion-claude.md`.

## El cicle

1. **Detectar.** Només fonts oficials d'Anthropic: les notes de versió de
   Claude Code, les de l'API i la pàgina de models (models nous, retirades,
   preus, funcions beta).
2. **Avaluar**, amb tres preguntes i en aquest ordre:
   - A quin objectiu del codex serveix? Si no es pot dir, s'arxiva.
   - Millora alguna cosa que ja fem? Es mesura al banc de proves
     (`SOS/tools/banc-ia.mjs` o `banc-mapes.mjs`) amb jutge a cegues. Sense
     mesura no s'adopta (veda 182).
   - Quant costa i qui la manté? Millor millorar una peça que n'afegir una.
3. **Decidir:** adoptar, provar més, o arxivar amb el motiu.
4. **Aplicar** sempre per una peça compartida, mai copiada: el router
   (`netlify/lib/ia-router.mjs`), una skill, un hook, el CLAUDE.md o una cua
   del guardià. Els projectes fills ho hereten amb `cervell.js --actualitza`.
5. **Ensenyar.** El que s'adopta i serveix a un client passa al kit del seu
   cervell (`SOS/cervell/`) i es converteix en lliçó de formació. Sense preus
   ni dades de clients.

## Les novetats

| Data | Novetat | Font | Serveix a | Estat | Decisió |
|---|---|---|---|---|---|
| 30/11/2026 | Fable 5.2, el model més capaç (8 / 40 $ per milió de tokens) | Taula de models d'Anthropic, 03/11/2026 | Pensar a fons: estratègia d'un client, la ronda, auditories del cervell | Provar | Al router com a carta, amb la tasca `profundo` encara a Opus 5.5. Es puja a Fable quan el banc ho demostri (sota). |
| 30/11/2026 | Cada fil del projecte pot triar model i esforç | Eines dels fils del projecte | Gastar el just: el model gran només on cal | Adoptar | Taula de models per fil al CLAUDE.md. |

## Com es prova Fable contra Opus

Des del mòbil: GitHub → Actions → «Banc de proves de la IA» → Run workflow,
amb `tasca` = `profundo` i `models_claude` = `claude-opus-5-5,claude-fable-5-2`.
L'informe surt al resum de l'execució. Si Fable treu més nota per un cost que
valgui la pena, es canvia una línia a `TASQUES.profundo` i s'apunta aquí.
El jutge és Opus: l'informe ja avisa que jutja «de la mateixa casa».

## Què podria ser rutina (encara no ho és)

- **Radar dels dilluns, 7:41**: llegeix les fonts i afegeix files aquí.
  Es programa quan aquest fitxer porti dues setmanes funcionant a mà.
- **Prova**: la nit de dimarts del guardià (cua A–C), si hi ha una fila en
  «Provar».
- **Resum mensual**: esborrany del post del blog i de la lliçó per a clients.
