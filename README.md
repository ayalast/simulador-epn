# Simulador de Admisión EPN 2026-B

Aplicación web estática (HTML/CSS/JS sin bundler) que replica la experiencia del Aula Virtual de Vinculación de la Escuela Politécnica Nacional (EPN) para practicar el examen de admisión 2026-B.

- **Producción:** https://simulador-epn.pages.dev
- **Repositorio:** https://github.com/ayalast/simulador-epn
- **Infraestructura:** Cloudflare Pages + Pages Functions (`functions/api/sync.js`) con KV `EPN_SYNC`

> Antes de tocar bancos, pickers o agregar un simulador nuevo, lee [`AGENTS.md`](AGENTS.md), [`docs/ESTADO-PROYECTO.md`](docs/ESTADO-PROYECTO.md) y [`docs/CREAR-SIMULADORES.md`](docs/CREAR-SIMULADORES.md).

## Qué incluye la app

### `index.html` — Simulador principal (`app.js` + `styles.css`)
La interfaz se divide en dos áreas independientes:

1. **Guía EPN (`S.area === 'guia'`)**
   - **Examen oficial de 69 preguntas:** `guia-bank-69.js`
   - **Banco oficial intermedio (1500 preguntas):** `guia-bank-1000-intermedio.js` (MAT 750 = 250×3 niveles, FIS 250, QUI 250, LEN 250)
   - **30 simulacros programados de Matemática (Intermedio / Difícil / Experto):** `guia-bank-mat-1500.js` + `simuladores-programados.js`
   - **Entrenamiento avanzado F/Q/L:** `guia-bank-fql-avanzado.js`
   - **Día 2 · formato real (LEN → FIS → QUI con lecturas y casos en bloques):** `guia-bank-fql-dia2.js`
   - **Prueba Real 19 Ago (60 preguntas · 60 min):** `guia-bank-fql-19ago.js`
   - **Intensivo / filtro rotativo:** `guia-bank-filtro-intensivo.js`, `guia-bank-filtro-rotativo.js`, `simuladores-filtro.js`
   - **Teoría por capítulos:** `guia-theory.js`, `guia-theory-mat.js`, `guia-theory-fis.js`, `guia-theory-qui.js`, `guia-theory-len.js`, `guia-theory-filtro.js`

2. **Aula Barreno (`S.area === 'aula'`)**
   - Práctica por materia/tema con selector real de dificultad (`facil`, `medio`, `dificil`, `experto`): `bank.js` y `theory.js`.

### `study.html` — Modo Estudio F/Q/L
- Página complementaria de repaso rápido para Física, Química y Lenguaje (`css/study-app.css`, `js/study-app.js`, `js/study-data-all.js`, `assets/epn-study-logo.png`).
- Incluye quizzes interactivos y sincronización de progreso con `js/progress-merge.js`.

### Figuras y sincronización
- **Figuras SVG vectoriales:** `js/fig-filtro.js`, `js/fig-fis.js`, `js/fig-qui.js`, `js/fig-len.js`, `js/fig-fql-avanzado.js`, `js/fig-fql-19ago.js`
- **Imágenes estáticas:** `assets/epn-study-logo.png` y `assets/lehmann/`
- **Sincronización en la nube:** `functions/api/sync.js` (binding KV `EPN_SYNC` configurado en `wrangler.toml`) + fusión local en `js/progress-merge.js`

## Estructura del repositorio

```text
simulador-epn/
├── index.html                  # SPA principal del simulador
├── study.html                  # Vista de estudio Física, Química y Lenguaje
├── app.js                      # Lógica principal (vistas, estado, pickers, revisión)
├── styles.css                  # Estilos de index.html
├── css/study-app.css           # Estilos de study.html
├── js/                         # Figuras SVG, datos de study.html y progress-merge.js
├── assets/                     # Logo y recortes Lehmann usados por la app
├── functions/api/sync.js       # Cloudflare Pages Function (/api/sync + KV EPN_SYNC)
├── bank.js / theory.js         # Banco y teoría del Aula Barreno
├── guia-bank-*.js              # Bancos de Guía EPN, 30 MAT, avanzado, Día 2, 19 Ago y filtro
├── guia-theory*.js             # Teoría por materia para Guía EPN
├── simuladores-*.js            # Definición de los 30 simulacros MAT y filtro rotativo
├── scripts/                    # sync-public.mjs, smoke-*.mjs y generadores/validadores
├── docs/
│   ├── ESTADO-PROYECTO.md      # Estado actual verificado y notas de traspaso
│   └── CREAR-SIMULADORES.md    # Recetas para crear bancos, cursos y simuladores nuevos
├── .github/workflows/          # Auto-deploy a Cloudflare Pages en push a main
├── AGENTS.md                   # Reglas obligatorias para agentes de IA (anti-overfitting, Git, deploy)
├── package.json                # Scripts npm (sync, smoke:*, dev, deploy)
└── wrangler.toml               # Configuración Cloudflare Pages + KV EPN_SYNC
```

**Archivos fuente/legacy que se mantienen rastreados (no se copian a `public/`):**
- `banco_matematica_1500.json` — respaldo JSON del banco de matemática.
- `guia-bank-mat-dificil-experto.js` — banco intermedio generado por `scripts/gen-banco-mat-dificil-experto.mjs`.

**Carpetas locales ignoradas por Git (solo existen en la PC principal si las tienes):**
- `public/` — salida compilada/sincronizada (se regenera con `npm run sync`).
- `node_modules/` y `.wrangler/` — dependencias y caché local de Wrangler.
- `material-local/` — cuadernos PDF/HTML/MD, guía oficial, simulador oficial de 69 preguntas compilado, exámenes, informes 19 Ago, transcripciones y ZIPs de referencia (pesado/privado, fuera de Git).
- `_por_borrar/` — cuarentena temporal de intermedios/duplicados antes de eliminarlos manualmente.

## Cómo continuar el proyecto en otra PC

Requisitos: **Git** y **Node.js 22+** (opcional: Python 3 solo si vas a correr scripts `.py` de generación de bancos).

```bash
git clone https://github.com/ayalast/simulador-epn.git
cd simulador-epn
npm install
npm run smoke:all   # Valida bancos, figuras, LaTeX, cobertura, Día 2 y 69P
npm run sync        # Copia la app a public/
npm run dev         # Levanta wrangler pages dev en http://localhost:8788
```

Si solo quieres abrir la interfaz estática sin KV `/api/sync`, también puedes servir `public/` con cualquier servidor HTTP local (`npx serve public`).

## Pruebas disponibles

| Comando | Qué valida |
|---|---|
| `npm run smoke:banco` | Integridad de las 1500 preguntas de `guia-bank-1000-intermedio.js` |
| `npm run smoke:figs` | Sintaxis XML, `viewBox` y coordenadas de todas las figuras SVG (460) |
| `npm run smoke:math` | Pipeline LaTeX/KaTeX sin corromper prosa en español |
| `npm run smoke:sampler` | Cobertura y prioridad de no vistas (Monte Carlo) |
| `npm run smoke:dia2` | Ciclos sin solape del picker de `guia_fql_dia2` |
| `npm run smoke:guia69` | Integridad de las 69 preguntas oficiales y sus enlaces de teoría |
| `npm run smoke:all` | Ejecuta las 6 pruebas anteriores (también corre en `predeploy`) |

## Despliegue a producción

- **Automático (recomendado):** cada `git push` a `main` ejecuta `.github/workflows/deploy-pages.yml`, que corre `node scripts/sync-public.mjs` y despliega `public/` a Cloudflare Pages (`--branch=main`).
  - Requiere en GitHub Secrets: `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`.
- **Manual:**
  ```bash
  npm run deploy
  ```
  (Para una vista previa sin tocar producción: `npm run deploy:preview`.)

## Variables de entorno

Revisa [`.env.example`](.env.example). Nunca subas `.env`, `.dev.vars` ni tokens al repositorio.
