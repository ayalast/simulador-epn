# Estado del Proyecto — Simulador EPN 2026-B

Actualizado: **2026-12-18** (reorganización del workspace, limpieza del repositorio y documentación para continuidad en otra PC o con otro agente de IA).

## Resumen ejecutivo

La aplicación está operativa y sincronizada en GitHub (`https://github.com/ayalast/simulador-epn`) con despliegue automático a Cloudflare Pages (`https://simulador-epn.pages.dev`) en cada push a `main`.

- **Base funcional más reciente:** commit `ed8498f` (*2do intento curado Pareto 80/20 con 17 físicas conceptuales y química fidedigna*).
- **Reorganización (2026-12-18):**
  - Se removieron de Git 56 archivos obsoletos/basura de sesión (34 capturas PNG en raíz, `tmp_epnstudy/`, `scripts/__pycache__/`, copia desactualizada `scripts/guia-bank-fql-19ago.js`, `examen.bat`, `examen.cmd`, `test.py`, `items_to_review.json` y `Simulador_EPN_Unificado.html`).
  - `scripts/smoke-guia-69p.mjs` dejó de depender de `C:\simulador-epn` (ahora usa ruta relativa portátil con `import.meta.url`).
  - `package.json` ahora incluye `smoke:dia2`, `smoke:guia69` y `smoke:all` (y `predeploy` ejecuta las 6 pruebas).
  - En la PC principal todo el material local útil se reunió en `material-local/` y los temporales/intermedios quedaron en `_por_borrar/` (ambas carpetas ignoradas por Git).

## Módulos y bancos activos en producción (`scripts/sync-public.mjs`)

| Módulo / Archivo | Rol |
|---|---|
| `index.html`, `styles.css`, `app.js` | SPA principal (Guía EPN + Aula Barreno) |
| `study.html`, `css/study-app.css`, `js/study-app.js`, `js/study-data-all.js` | Vista de estudio F/Q/L con quizzes interactivos |
| `bank.js`, `theory.js` | Banco y teoría del Aula Barreno (selector real de dificultad) |
| `guia-bank-69.js` | Examen oficial EPN de 69 preguntas |
| `guia-bank-1000-intermedio.js` | Banco oficial intermedio (1500 preguntas: MAT 750, FIS 250, QUI 250, LEN 250) |
| `guia-bank-mat-1500.js`, `simuladores-programados.js`, `simuladores_programados.json` | 30 simulacros programados de Matemática (Intermedio / Difícil / Experto) |
| `guia-bank-fql-avanzado.js` | Entrenamiento avanzado F/Q/L |
| `guia-bank-fql-dia2.js` | Día 2 · formato real (LEN → FIS → QUI con packs de lectura/casos) |
| `guia-bank-fql-19ago.js` | Prueba Real 19 Ago (60 preguntas · 60 min; la única copia válida vive en raíz) |
| `guia-bank-filtro-intensivo.js`, `guia-bank-filtro-rotativo.js`, `simuladores-filtro.js` | Simuladores intensivo y filtro rotativo |
| `guia-theory*.js` | Teoría de Guía EPN por materia (`mat`, `fis`, `qui`, `len`, `filtro` y base) |
| `js/fig-*.js` | 460 figuras SVG vectoriales (`filtro`, `fis`, `qui`, `len`, `fql-avanzado`, `fql-19ago`) |
| `js/progress-merge.js` | Fusión de progreso local y remoto |
| `mini_banco_teoria_700.json` | Datos auxiliares sincronizados a `public/` |
| `assets/` | `epn-study-logo.png` y recortes Lehmann activos |
| `functions/api/sync.js` | Pages Function `/api/sync` respaldada por KV `EPN_SYNC` |

## Archivos rastreados de soporte / legacy (no se despliegan en `public/`)

- `banco_matematica_1500.json` — respaldo JSON sin referencias activas en runtime.
- `guia-bank-mat-dificil-experto.js` — generado por `scripts/gen-banco-mat-dificil-experto.mjs`.
- `js/study-data-humanities.js` y `js/study-data-science.js` — módulos de datos dentro de `js/` (se copian junto a `js/` pero `study.html` carga `js/study-data-all.js`).
- `scripts/` — contiene los smoke tests oficiales, `sync-public.mjs` y generadores históricos usados para crear los bancos y figuras.

## Estado de Git (al 2026-12-18)

- Rama activa y de producción: `main` (`origin/main`).
- Ramas locales antiguas ya fusionadas en `main`: `feat/guia-teoria-fql-notion`, `feat/simulacro-dia2-19ago`, `feat/study-comprehensive-audit-and-enhancement`, `fix/home-guia-review-sims30`.
- Tag existente: `checkpoint-1000-autosuficiente`.
- `stash@{0}` local en la PC principal (`wip-local-antes-de-pull-origin-main-2026-08-13`): se conservó intacto por seguridad; **no** forma parte de GitHub.

## Estado de pruebas verificadas

Las 6 pruebas smoke (`npm run smoke:all`) pasan al 100%:
- `smoke-banco-1000.mjs`: 1500/1500 preguntas válidas.
- `smoke-figuras.mjs`: 460 figuras SVG válidas.
- `smoke-math-prose.mjs`: pipeline LaTeX/KaTeX sin errores.
- `smoke-sampler-coverage.mjs`: cobertura Monte Carlo y prioridad de no vistas OK.
- `smoke-dia2-picker.mjs`: 80 ciclos sin solape + 40 simulaciones post-intento-38 OK.
- `smoke-guia-69p.mjs`: 69/69 preguntas oficiales y enlaces de teoría válidos.

## Próximos pasos sugeridos (si se retoma el desarrollo)

1. Revisar si `banco_matematica_1500.json`, `guia-bank-mat-dificil-experto.js`, `js/study-data-humanities.js` y `js/study-data-science.js` siguen siendo necesarios o pueden archivarse.
2. Si se desean pruebas E2E automatizadas en CI, agregar un workflow ligero en `.github/workflows/` que ejecute `npm run smoke:all` en PRs y pushes antes del deploy.
3. Si se crean nuevos bancos/simuladores, seguir estrictamente `AGENTS.md` y `docs/CREAR-SIMULADORES.md` (anti-overfitting, sin pastillas de dificultad falsas, `seenKey` separado).
