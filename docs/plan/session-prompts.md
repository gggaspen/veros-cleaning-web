# Prompts por sesión: Vero's Cleaning web

> **Documento vivo.** Claude lo actualiza al cerrar cada tarea (§2).
> **Fuente de verdad:** este archivo, `docs/plan/session-prompts.md`, desde F0-02 (2026-12-20). La versión original (`_veritoito/prompts-sesiones.md`, en OneDrive) quedó archivada.
>
> **Última actualización:** 2027-01-02 · **Próxima tarea:** F1-09 (F1-08 cerrada: páginas de servicios y transiciones). F0-01b sigue en espera hasta que Vero apruebe la demo.
> **Rumbo actual:** el MVP es una **demo para el cliente** (sin dominio ni datos reales). Hito "Demo" = F1-12 desplegada a staging/demo en `*.workers.dev`.
> **Modelo y esfuerzo:** ver [`model-guide.md`](model-guide.md). Tareas y AC: [`roadmap.md`](roadmap.md). Plan completo: [`plan.md`](plan.md).

**Perfiles** (la definición completa está en la guía):

| Perfil      | Modelo · effort     |
| ----------- | ------------------- |
| 🔴 Crítico  | Fable 5.2 · high    |
| 🟠 Estándar | Opus 5.5 · high     |
| 🟡 Liviano  | Sonnet 5.5 · medium |
| 🟢 Mecánico | Haiku 5.5 · low     |

---

## 1. Cómo usar este archivo

1. **Una tarea, una sesión.** Abrí una sesión nueva de Claude Code (o `/clear`) **con la carpeta del repo como directorio de trabajo** (`C:\dev\veros-cleaning-web`). Si la abrís en otra carpeta y solo sumás el repo con `/add-dir`, no se cargan `CLAUDE.md`, los hooks, las skills ni los subagentes del repo. Si la tarea se resuelve en una sola sesión, no la mezcles con otra.
2. **Configurá modelo, effort y modo** según el encabezado del prompt, antes de pegarlo. Lo más simple es arrancar con el comando del perfil (guía §1), por ejemplo `claude --model opus --effort high`, y agregar `--permission-mode plan` si el prompt pide plan mode. No uses `/model <alias>` con argumento: guarda el modelo para todas las sesiones siguientes.
3. **Pegá el prompt tal cual.** Lo que va entre `<ÁNGULOS>` lo completás vos.
4. **Si la tarea no entra en una sesión**, Claude hace un _cierre parcial_ (§2.2) y la próxima sesión arranca con el prompt de **Continuación** (§4.1).
5. **Al terminar, Claude ejecuta el Cierre estándar** (§2.1). A partir de F0-02 eso es la skill `/close-task <ID>`. El cierre actualiza este archivo: estado, prompts afectados y registro de cambios.
6. **Seguí el orden del índice** (§3). Las dependencias figuran en cada prompt.
7. **El repo va fuera de OneDrive**: vive en `C:\dev\veros-cleaning-web`. OneDrive sincronizando `node_modules` genera bloqueos de archivos y builds lentos.

---

## 2. Cierre estándar

### 2.1 Cierre completo

Lo ejecuta Claude al final de cada tarea. Si te olvidás, pegá esto:

```text
Cierre estándar de la tarea <ID>:
1. Definition of Done: verificá cada punto de CLAUDE.md y cada criterio de aceptación de <ID> en docs/plan/roadmap.md. Mostrame la evidencia (salida resumida de comandos, screenshots o trace). Si algún AC no se cumple, decímelo y NO marques la tarea como hecha.
2. Actualizá docs/plan/session-prompts.md:
   a. Índice (§3): estado ✅, fecha (AAAA-MM-DD) y PR o commit.
   b. Revisá los prompts de las tareas PENDIENTES. Si algo de esta tarea los vuelve incorrectos o incompletos (decisión técnica, comando o ruta distinta, dependencia nueva, AC ajustado, trabajo que quedó pendiente, riesgo nuevo), editalos para que sigan siendo correctos y autocontenidos. No toques los que no cambian.
   c. Si apareció trabajo nuevo, agregá la tarea con un ID nuevo (ej. F1-07b): su prompt, su fila en el índice y su perfil en la tabla de docs/plan/model-guide.md.
   d. Agregá una entrada al Registro de cambios (§10): fecha · ID · qué cambió y por qué. Si no cambió nada, anotá "sin cambios en prompts".
3. Si cambió una decisión del plan, actualizá docs/plan/roadmap.md, docs/plan/plan.md y/o el ADR que corresponda (o creá uno nuevo).
4. Hacé el commit `docs(plan): close <ID>` en el mismo PR.
5. Cerrá con un resumen de 6 líneas como máximo: qué se hizo, qué quedó pendiente, qué cambió en los prompts y cuál es la próxima tarea recomendada, con su perfil.
```

### 2.2 Cierre parcial

Se usa cuando la sesión se alargó (contexto muy cargado) y la tarea no terminó:

```text
Cierre parcial de <ID>:
1. Commiteá y pusheá el branch.
2. En la descripción del PR, agregá o actualizá una sección "Progreso" con: AC hechos, AC pendientes, próximos pasos concretos y decisiones tomadas.
3. Marcá la tarea como 🟡 en el índice de docs/plan/session-prompts.md.
4. Si algo cambió para tareas futuras, aplicá el paso 2.b del cierre estándar.
```

---

## 3. Índice y estado

**Estados:** ⬜ pendiente · 🟡 en curso · ✅ hecha · ⏸ en espera (falta un dato externo) · ⏭ descartada

| ID     | Tarea                                       | Perfil            | Depende de                      | Estado | Cerrada (fecha · PR)                    |
| ------ | ------------------------------------------- | ----------------- | ------------------------------- | ------ | --------------------------------------- |
| F0-01  | Cuentas y repo (A y G)                      | 🟡 Liviano        | —                               | ✅     | 2026-12-19 · branch protection en F0-03 |
| F0-01b | Dominio, DNS, email entrante (B–F)          | 🟡 Liviano        | Demo aprobada por Vero          | ⏸      |                                         |
| F0-02  | Scaffold y harness de Claude Code           | 🟠 Estándar       | —                               | ✅     | 2026-12-20 · en `main` vía PR #1        |
| F0-03  | CI/CD y entornos (demo en workers.dev)      | 🟠 Estándar       | F0-01, F0-02                    | ✅     | 2026-12-22 · PRs #1, #4, #5, #6         |
| F0-04a | Seguridad: spec                             | 🔴 Crítico        | F0-03                           | ✅     | 2026-12-22 · PR #7                      |
| F0-04b | Seguridad: implementación                   | 🟠 Estándar       | F0-04a aprobada                 | ✅     | 2026-12-31 · PRs #8 y #13               |
| F1-01  | Tokens, estilos base y tipografías          | 🟠 Estándar       | F0-02                           | ✅     | 2026-12-31 · PR #14                     |
| F1-02  | Logo SVG, favicons, OG                      | 🟠 Estándar       | F1-01                           | ✅     | 2026-12-31 · PR #15                     |
| F1-03  | Layout: Header, MobileNav, Footer, SeoHead  | 🟠 Estándar       | F1-02                           | ✅     | 2026-12-31 · PR #16                     |
| F1-04  | Sistema de contacto                         | 🟠 Estándar       | F1-03                           | ✅     | 2026-12-31 · PR #17                     |
| F1-05  | Modelo de contenido y guard de placeholders | 🟠 Estándar       | F1-03                           | ✅     | 2026-12-31 · PR #18                     |
| F1-06  | Home sin motion                             | 🟠 Estándar       | F1-04, F1-05                    | ✅     | 2027-01-01 · PR #19                     |
| F1-07  | Sistema de motion y Swirl Reveal            | 🔴 Crítico        | F1-06                           | ✅     | 2027-01-01 · PR #20                     |
| F1-08  | Páginas de servicios y view transitions     | 🟠 Estándar       | F1-06                           | ✅     | 2027-01-02 · PR #21                     |
| F1-09  | About, Service Areas, Contact, 404          | 🟡 Liviano        | F1-06                           | ⬜     |                                         |
| F1-10  | Privacidad y legales                        | 🟠 Estándar       | F1-05                           | ⬜     |                                         |
| F1-11  | Microinteracciones y scroll                 | 🟠 Estándar       | F1-07, F1-08                    | ⬜     |                                         |
| F1-12  | Imágenes con IA                             | 🟡 Liviano        | F1-06                           | ⬜     |                                         |
| F1-13  | SEO técnico local                           | 🟡 Liviano        | F1-08, F1-09                    | ⬜     |                                         |
| F1-14  | Analytics sin cookies y eventos             | 🟡 Liviano        | F1-04, F0-04b                   | ⬜     |                                         |
| F1-15  | QA integral previa al lanzamiento           | 🔴 Crítico        | F1-01 a F1-14                   | ⬜     |                                         |
| F1-16  | Datos reales y lanzamiento                  | 🟠 Estándar       | F1-15, F0-01b y datos de Vero   | ⬜     |                                         |
| F2-01  | Pipeline de cotización: spec                | 🔴 Crítico        | F1-16                           | ⬜     |                                         |
| F2-02  | Formulario: UI                              | 🟠 Estándar       | F2-01 aprobada                  | ⬜     |                                         |
| F2-03  | Formulario: backend                         | 🔴 Crítico        | F2-02                           | ⬜     |                                         |
| F2-04  | SPF, DKIM y DMARC                           | 🟡 Liviano        | F2-03                           | ⬜     |                                         |
| F2-05  | Reseñas reales                              | 🟡 Liviano        | Reseñas de Vero                 | ⬜     |                                         |
| F2-06  | Galería antes/después                       | 🟠 Estándar       | Fotos reales con consentimiento | ⬜     |                                         |
| F2-07  | Páginas por ciudad                          | 🟡 Liviano        | F1-13                           | ⬜     |                                         |
| F2-08  | Routing de leads (spec e implementación)    | 🟠 Estándar       | F2-03 y software de Vero        | ⬜     |                                         |
| F3-xx  | Extensiones bajo demanda                    | 🔴 spec / 🟠 impl | Según el caso                   | ⬜     |                                         |

---

## 4. Prompts transversales

### 4.1 Continuación de una tarea que quedó a medias

**Perfil:** el mismo de la tarea original

```text
Continuamos la tarea <ID> (<nombre>). Leé CLAUDE.md, la tarea en docs/plan/roadmap.md y su prompt en docs/plan/session-prompts.md.
Después revisá el estado real: git status, git log --oneline main..HEAD y la sección "Progreso" del PR abierto (gh pr view).
Resumime en 5 líneas dónde estamos y qué falta, y seguí desde el próximo AC pendiente.
Al terminar, ejecutá el Cierre estándar (/close-task <ID>).
```

### 4.2 Plantilla para una tarea nueva (no listada)

**Perfil:** asignalo con la guía

```text
Tarea <ID> — <nombre>. SDD: <sí/no>.
Leé CLAUDE.md y <secciones del plan, spec o ADR relevantes>.
Objetivo: <resultado verificable>.
Alcance: <qué sí>. Fuera de alcance: <qué no>.
Restricciones: <presupuesto de performance, seguridad, a11y, privacidad, etc.>
Criterios de aceptación:
- [ ] <...>
Verificación: <comandos, screenshots o trace>.
Si es SDD: escribí primero la spec con /new-spec y frená hasta que la apruebe.
Al terminar, ejecutá el Cierre estándar (/close-task <ID>).
```

---

## 5. Fase 0: Fundaciones

### F0-01 · Cuentas y repo — ✅ cerrada 2026-12-19

Se hizo la parte A (passkeys en GitHub y Cloudflare) y la G (repo `https://github.com/gggaspen/veros-cleaning-web`, creado privado). El dominio, DNS y email pasaron a F0-01b porque el MVP es una demo.

**Branch protection:** resuelta en F0-03. El plan Free no la permite en repos privados, así que el usuario hizo el repo **público** (2026-12-21).

### F0-01b · Dominio, DNS y email entrante

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium · **Modo:** normal · **SDD:** no · **Dónde:** Claude Code en el repo · **Depende de:** que Vero apruebe la demo (⏸ en espera) · **Antes de:** F1-16

```text
Tarea F0-01b — Dominio, DNS y email entrante. Sin SDD. Es manual: vos sos mi copiloto y yo hago los clics.
Leé docs/plan/plan.md §0, §7.3, §7.4 y §8.4, y F0-01b en el roadmap.

Estado conocido (2026-12-19, re-verificá antes de usarlo):
- veroscleaning.ca daba NXDOMAIN (probablemente libre) y costaba USD 9.19/año en Cloudflare Registrar.
- veroscleaning.com NO está disponible (redemption period, de un tercero). El .com es opcional y con otro nombre.
- El titular del .ca debe cumplir los Canadian Presence Requirements de CIRA (https://www.cira.ca/en/canadian-presence-requirements/). Si el usuario no califica, es Vero.
Antes de empezar, preguntame: dominio final, titular del .ca y casilla de prueba.

1. Checklist paso a paso, uno por vez, con confirmación mía antes de cualquier compra:
   B. buscar y registrar el dominio en Cloudflare Registrar (auto-renew y lock);
   C. DNSSEC (dashboard → DNS → Settings; el DS se publica solo);
   D. CAA (flag 0, nombre @): issue "letsencrypt.org" · issue "pki.goog; cansignhttpexchanges=yes" · issue "ssl.com" · issue "sectigo.com" · iodef "mailto:hello@<DOMINIO>". Verificalos de nuevo en https://developers.cloudflare.com/ssl/reference/certificate-authorities/ antes de pasármelos;
   E. Email Routing: hello@<DOMINIO> y dmarc@<DOMINIO> → <CASILLA_DE_PRUEBA>, con mail de prueba;
   F. SPF (dejá el que crea Email Routing; solo puede haber uno) y DMARC: TXT _dmarc = "v=DMARC1; p=none; rua=mailto:dmarc@<DOMINIO>; fo=1".
2. Para cada registro DNS: nombre, tipo y valor exactos para copiar y pegar.
3. Cuando diga "listo" en un paso, verificalo con Resolve-DnsName (CAA, DS/DNSKEY con -DnssecOk, MX, TXT) o con el resultado de DNSViz que te pegue.
4. Aplicá también el hardening de zona de §7.3 que depende del dominio: son los puntos Z1–Z14 de specs/001-security-baseline/spec.md (FR-11), cada uno con su forma de verificarlo. Registrá valor, fecha y evidencia en docs/runbook/cloudflare-settings.md. Pasá staging de *.workers.dev a staging.<DOMINIO>: necesita su propia regla noindex en public/_headers y sumar el hostname a los tests de headers remotos. Agregá Canonical a security.txt.

Al terminar: AC de F0-01b con evidencia y /close-task F0-01b.
```

### F0-02 · Scaffold y harness de Claude Code — ✅ cerrada 2026-12-20

Repo en `C:\dev\veros-cleaning-web`, clonado del remoto vacío de F0-01. `main` tiene el commit inicial y el trabajo está en el branch `task/F0-02-scaffold-harness`.

**Qué quedó hecho:**

- Astro 7.5.2 SSG, TS strict (`astro/tsconfigs/strictest`), Tailwind 4.3.5 vía `@tailwindcss/vite`.
- ESLint 10 + typescript-eslint + eslint-plugin-astro, Prettier 3 + plugin de Astro, Vitest 5 y Playwright 1.66.0 (Chromium desktop y WebKit iPhone).
- El harness completo de §11: `CLAUDE.md`, `settings.json`, 3 hooks con tests de contrato, 5 skills, 3 subagentes read-only y `.mcp.json`.
- lefthook con gitleaks y lint-staged.
- Docs en `docs/plan/` y `docs/adr/0001–0010`, más `specs/`.

**Decisiones y desvíos** (detalle en ADR-0008 y ADR-0009):

- La cuarentena de 3 días bloqueó **pnpm 12.30.1** y **@playwright/test 1.66.1**, así que quedaron fijados `pnpm@12.30.0` y `1.66.0`.
- **TypeScript 6.0.3**, no 7.x: `@astrojs/check` y `typescript-eslint` todavía no soportan TS 7.
- `allowBuilds`: `sharp: true` y `lefthook: false` (el `prepare` ya corre `lefthook install`); `esbuild` se sacó porque Astro 7.5 no lo usa.
- **Sin `@types/node`:** los scripts de tooling son `.mjs` y `types/node-globals.d.ts` es un shim temporal de `process` para `playwright.config.ts`. Agregar `@types/node` se decide con el usuario (en F1-05 no hizo falta).
- Stubs que pasan: `check:placeholders` (real desde F1-05), `scripts/check-no-hex.mjs` (real desde F1-01) y `lhci` (real desde F1-06).
- El pre-commit de lefthook es `piped`: gitleaks corre primero y, si encuentra algo, lint-staged no corre. gitleaks 8.30.1 se instaló con winget y Node 26.15.1 con nvm-windows.

**Prueba en vivo de los hooks** con `claude -p` en el repo (logs en `C:\dev\f0-02-evidence\`):

- (a) el `.ts` escrito mal formateado quedó formateado;
- (b) `.env` quedó bloqueado por la regla `deny` de settings, y `guard-paths` bloqueó en vivo la edición de `pnpm-lock.yaml` con exit 2;
- (c) el Stop hook reportó `ts(2322)` y respetó `stop_hook_active`.

**Aprendizaje:** los hooks, skills y `CLAUDE.md` del repo solo se cargan si Claude Code se abre **en** la carpeta del repo (ver §1, punto 1).

### F0-03 · CI/CD y entornos — ✅ cerrada 2026-12-22

PRs #1 (pipeline), #4 (cambio trivial para la prueba de rollback), #5 (override de `css-select` por advisories de `domutils`) y #6 (cierre). Decisión en ADR-0011.

**Qué quedó hecho:**

- `ci.yml` (`quality` y `security`: gitleaks, osv-scanner y `pnpm audit`), `deploy.yml`, `scheduled.yml`, `dependabot.yml` y la plantilla de PR. Acciones fijadas por SHA, `permissions` mínimos y concurrency.
- **Wrangler 4.175 como devDependency** (no `cf`, no `wrangler-action`). Tres Workers assets-only: `veros-cleaning-web` (production, `workers_dev: false`), `-staging` y `-preview` (alias `pr-<N>` por PR, con la URL comentada en el PR).
- `deploy.yml` llama a `ci.yml` y despliega su artefacto `dist`: **se compila una sola vez** y se despliega ese mismo build. Desde F1-05, cada corrida compila para un solo entorno (`DEPLOY_ENV`, ADR-0011).
- **Cloudflare Access** en preview y staging (política que solo admite al desarrollador). `noindex` por header en todo `*.workers.dev` (`public/_headers`). El deploy a staging corre `pnpm smoke <url> access` (variable `STAGING_URL`).
- Production solo por tag `v*` o `workflow_dispatch`, con environment `production` (solo `main` y tags `v*`) y `check:placeholders --strict`. Falta `PRODUCTION_URL` (llega con el dominio, F0-01b).
- Repo **público**. Branch protection en `main`: PR obligatorio, checks `quality` y `security` estrictos, sin force-push. Secret scanning, push protection y security updates de Dependabot activos.
- Token de Cloudflare: solo Account › Workers Scripts › Edit, en los environments `preview`, `staging` y `production`. `CLOUDFLARE_ACCOUNT_ID` es variable del repo.
- **Rollback probado: 9 segundos** por CLI en staging (`docs/runbook/incident.md` y `docs/runbook/log.md`).

**Hallazgos y desvíos:**

- **Workers Builds** estaba conectado al Worker de production y desplegó `main` salteándose el gate (sin daño: `workers_dev: false`). Se desconectó. Si vuelve a aparecer un check "Workers Builds: …", hay que desconectarlo de nuevo (ADR-0011).
- osv-scanner frenó dos veces por advisories de dependencias de build de svgo: overrides `css-what@7: 8.1.0` y `css-select@6: 7.0.0` en `pnpm-workspace.yaml`. Se sacan cuando svgo los actualice.
- `esbuild` y `workerd` (vienen con wrangler) quedan denegados en `allowBuilds`.
- pnpm subió a 12.30.1. Playwright 1.66.1 llega con el PR #2 de Dependabot. Dependabot ignora los major de TypeScript (ADR-0009).
- Para el rollback por CLI: `pnpm exec wrangler login --scopes account:read user:read workers_scripts:write` una vez por máquina.

### F0-04a · Línea base de seguridad (spec) — ✅ cerrada 2026-12-22

**Perfil:** 🔴 Crítico → Fable 5.2 · high · **Modo:** normal (la spec es el plan) · **SDD:** sí · **Depende de:** F0-03

Spec **aprobada** el 2026-12-22: `specs/001-security-baseline/spec.md` (`Status: approved`).

**Qué decidió y qué encontró:**

- **Estrategia CSP: se mantiene la del plan** (meta de `security.csp` + header estático en `_headers`), probada en Chromium 161, WebKit 27.2 y Firefox 162 con un sitio de prueba fuera del repo. La alternativa (header completo generado en el build) se descartó: código propio en el camino de seguridad, tope de 2.000 caracteres por línea de `_headers` y sin CSP en los tests locales.
- **Hallazgos de Astro 7.5.2** que el plan no tenía:
  - la meta queda al final del `<head>` escrito a mano, así que lo que esté antes no queda cubierto;
  - los scripts y estilos `is:inline` **no** se hashean;
  - un atributo `style=""` queda bloqueado;
  - `frame-ancestors` en `directives` se acepta sin aviso y el navegador lo ignora.
- **Tres guardas nuevas:** nada ejecutable antes de la meta, ninguna directiva repetida entre meta y header, y un test canario que inyecta un script.
- **Detrás de Access:** un service token para CI (secretos solo en los environments `preview` y `staging`). Observatory se mide sobre staging con el escáner oficial corrido en local a través de Access, y con el sitio público recién en producción.
- **Hardening de Cloudflare:** 8 puntos que se aplican ahora (H1–H8) y 14 que esperan la zona (Z1–Z14).

**Decisiones al aprobar (2026-12-22), todas según lo recomendado:**

1. CSP por meta de Astro + header estático.
2. Observatory sobre staging a través de Access, con `@mdn/mdn-http-observatory` corrido una vez con `pnpm dlx` (versión exacta, sin sumarlo a `package.json`; al final se corrió con npm en una carpeta aislada, ver F0-04b). Si no pasa Access: apagar Access unos minutos y usar el sitio público.
3. Contacto de `security.txt`: el reporte privado de vulnerabilidades del repo en GitHub, sin contacto de muestra.
4. Firefox en CI, solo para los tests de seguridad.
5. Service token con vigencia de un año y rotación anual.
6. HSTS con un solo valor para todos los entornos; `preload` solo con un ADR propio.

### F0-04b · Línea base de seguridad (implementación) — ✅ cerrada 2026-12-31

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** sí (`specs/001-security-baseline`, `Status: done`) · **Depende de:** F0-04a

**Qué quedó:**

- **Headers y CSP:** `public/_headers` y `security.csp` salen de una sola fuente, `scripts/lib/security-policy.mjs`, que también usan los tests. HSTS en el escalón 0.
- **Tests:** contrato de `_headers`, `security.txt` y repo en Vitest; CSP, canario y cookies en Chromium, WebKit y Firefox; headers remotos en cada deploy; iframe y CSP con las dos políticas contra cada preview, a través de Access.
- **Cloudflare:** H1–H8 cerrados en `docs/runbook/cloudflare-settings.md`, con el calendario de rotación. El token de deploy vence el **2027-06-23** y el service token `veros-ci`, el 2027-12-23.
- **Observatory en staging:** A+, 145 puntos (`docs/runbook/log.md`). Se corrió con npm en una carpeta aislada y no con `pnpm dlx`, porque el escáner necesita un archivo que baja su `postinstall`. En producción se esperan 130.
- **Límite conocido:** Observatory no ve las directivas de la meta, así que no detectaría un `'unsafe-inline'` ahí. Eso lo cubren los tests propios.

**Pendiente en otras tareas:** AC-10 (headers en producción) en F1-16, Z1–Z14 en F0-01b. El supuesto A-5 se resolvió en F1-01: no se usa la Fonts API.

---

## 6. Fase 1: MVP estático

### F1-01 · Design tokens, estilos base y tipografías — ✅ cerrada 2026-12-31

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F0-02

**Qué quedó:**

- **Tokens:** `src/styles/tokens.css` (`@theme static`: todos los tokens existen como variables CSS) y `motion.css` (duraciones y reduced-motion). La paleta y la escala de Tailwind están anuladas: `bg-red-500` o `text-4xl` no generan nada; se usan `text-step-*` y los colores propios. La escala fluida quedó con los valores del plan.
- **Fuentes:** `src/styles/fonts.css` con los archivos en `src/assets/fonts/` (46,7 KB en total) y fallbacks con métricas ajustadas. `FontPreloads.astro` precarga Manrope y, con `accent`, también Instrument Serif. La utilidad `accent` da el estilo del acento serif.
- **Sin Fonts API de Astro:** escribe un `<style>` antes de la meta CSP y rompe AC-4 de la spec 001 (A-5).
- **Checks:** anti-hex real en `pnpm lint` (no mira los SVG) y pares de contraste en `src/lib/design/contrast-pairs.ts`. Un par de colores nuevo se agrega ahí primero. `silver-600` solo cumple 3:1 sobre `surface`.
- **`src/components/ui/Button.astro`:** primary, secondary y ghost; con `href` es un link. Sin glint ni press (F1-11).
- **Páginas internas:** viven en `src/dev/` y se registran en `scripts/lib/dev-pages.mjs`. Solo existen en `pnpm dev` y en la preview de cada PR (`DEV_PAGES=true`, ADR-0011). Sus estilos van en un `<style>` propio, porque Tailwind no lee `src/dev/`.

**Pendiente en otras tareas:** `@axe-core/playwright` no está instalado (se pide en F1-03); acá la accesibilidad se midió con Lighthouse (100).

### F1-02 · Logo SVG, favicons y OG base — ✅ cerrada 2026-12-31

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-01

**Qué quedó:**

- **Geometría:** `src/lib/brand/logo.ts` es la única fuente: una aspa ajustada a la forma promedio de las ocho del JPG, repetida cada 45°, y el wordmark en Rubik SemiBold (la tipografía del original) pasado a paths. El sitio no carga Rubik.
- **En las páginas:** `<LogoSprite />` va una vez, al principio del `<body>`, y después `<Logo layout tone label />` (`src/components/brand/`). `layout`: `horizontal`, `stacked` o `icon`; `tone`: `colour`, `navy` o `white`. El tamaño se da con `height` desde CSS. Con `label=""` es decorativo.
- **Para animar:** `#logo-swirl` es el `<symbol>` del remolino entero y `#logo-blade` es una aspa suelta. Los colores se cambian con `--logo-ink`, `--logo-brand` y `--logo-silver`.
- **Archivos sueltos:** 9 SVG en `src/assets/logo/` (el más pesado, 4,7 KB), `public/favicon.svg` (las aspas navy pasan a blanco en modo oscuro), `apple-touch-icon.png` y `og/default.png`. Los escribe `node scripts/build-logo.mjs`; un test unitario falla si los SVG no coinciden con la fuente. Los PNG los dibuja el Chromium de Playwright, sin dependencias nuevas.
- **OG estática:** un PNG commiteado, no generado en el build, porque casi no cambia y rasterizar en el build pide otra dependencia.
- **`Favicons.astro`:** links del `<head>`. El manifest lleva `crossorigin="use-credentials"` porque, sin cookies, Access lo redirige a su login.
- **Aprobaciones:** el desarrollador y Vero, el 2026-12-31. No hay un archivo del logo en mejor calidad.
- **Tagline:** Vero no recuerda el texto completo y delegó la redacción: "Advanced Cleaning and Sanitization" (`src/lib/brand/tagline.ts`). Es texto de la página, no parte de los SVG.

### F1-03 · Layout: BaseLayout, SeoHead, Header, MobileNav, Footer — ✅ cerrada 2026-12-31

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-02

**Qué quedó:**

- **Datos:** `src/config/business.ts` y `placeholders.ts` (`P(key, sample)` y `placeholders()`, que lista lo registrado). El link de Instagram de muestra es la home de Instagram, porque un usuario inventado podría ser de alguien. `src/config/navigation.ts` tiene los links del menú, `ariaCurrent()` y `QUOTE_HREF`. El tagline pasó a `business.ts`.
- **`BaseLayout.astro`** (`src/components/layout/`): lo usan todas las páginas. Props: `title` (sin el nombre del sitio), `description`, `canonical`, `og`, `jsonLd`, `noindex` y `accent`. `SeoHead` agrega el nombre del sitio al title, el canonical absoluto y la imagen OG por defecto. `JsonLd.astro` es el único con `set:html`.
- **Header:** su caja nunca cambia de alto; al scrollear se mueven capas con `transform`. Vidrio al 88 %, con fondo sólido si no hay `backdrop-filter` o si se pide menos transparencia. La navegación completa aparece desde 64rem.
- **MobileNav:** `<dialog>` modal. `global.css` bloquea el scroll con cualquier `dialog:modal` abierto, así que ContactSheet ya lo hereda.
- **Páginas mínimas** `/services/`, `/service-areas/`, `/about/`, `/contact/` y `/privacy/`, con `ComingSoon.astro` y `noindex`, para no tener links rotos. Las reemplazan F1-08, F1-09 y F1-10.
- **`/dev/layout/`:** página interna con contenido largo sobre cada fondo.
- **Tests:** `tests/e2e/a11y.spec.ts` corre axe sobre todas las páginas de `dist/`, con el menú abierto y cerrado, y suma solo las páginas nuevas. `layout.spec.ts` cubre teclado, menú, CLS, links internos y que el email no esté en `dist/`.

**Para tener en cuenta:**

- **Animaciones de scroll:** escribir las propiedades largas (`animation-name`, `animation-timeline`…). El minificador mete `animation-timeline` dentro del atajo `animation` y el navegador descarta la regla. Solo se nota en el build.
- **Foco debajo del header:** se resuelve con `scroll-margin-top` en `global.css`. Con `scroll-padding` en `<html>`, abrir un diálogo scrollea la página.
- **WebKit de Playwright** no recorre links con Tab: el recorrido completo con teclado se prueba en Chromium.
- **Teléfonos en el HTML:** llevan la clase `whitespace-nowrap`, o falla `pnpm validate:html`.

### F1-04 · Sistema de contacto — ✅ cerrada 2026-12-31

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-03

**Qué quedó:**

- **Links:** `src/lib/contact/links.ts` (`smsHref`, `whatsappHref`, `mailtoHref`) y `phone.ts` (`telHref`, `formatPhone`). El SMS usa `sms:+1…?&body=…`, un solo link para iOS y Android; el porqué está comentado en el código.
- **Mensajes:** `src/i18n/en.ts`. Dependen de la prop `topic={{ service, area }}` de `BaseLayout`; sin `topic`, el mensaje dice "house cleaning". `/dev/layout/` muestra un ejemplo con servicio y área.
- **`ContactSheet.astro`:** un `<dialog>` que sube desde abajo en mobile y es un modal en desktop. Lo abre cualquier link o `Button` con `{...QUOTE_LINK}` (`src/config/navigation.ts`); sin JavaScript, ese link va a `/contact/`.
- **`StickyActionBar.astro`:** Call, Text y Quote, hasta 64rem. Es `sticky` y va al final del `<body>`, así que no tapa el footer. Su alto está en `--action-bar-height`, que vale 0 en desktop.
- **`CopyButton.astro`** (`src/components/ui/`): props `text`, `label` y `compact`, con aviso `aria-live`. En el header aparece desde 72rem.
- **`EmailLink.astro`:** el único lugar del que sale el email. Guarda la dirección partida e invertida en data-attributes y arma el `mailto:` al hacer clic.
- **Eventos:** `contact_call`, `contact_sms`, `contact_whatsapp`, `contact_email`, `contact_sheet_open` y `social_click`.
- **Cambios sobre F1-03:** el botón de cotización del header aparece desde 64rem (antes, 40rem), porque abajo de eso está la barra; la página actual va subrayada en el menú mobile y en el footer, no solo con otro color.
- **Tests:** `tests/unit/contact.test.ts` y `tests/e2e/contact.spec.ts`, con el proyecto `chromium-pixel`. axe corre también con el menú, el sheet y el modal abiertos.

**Para tener en cuenta:**

- **Prueba en teléfono real:** llamada, SMS con el texto cargado, WhatsApp y email verificados en iOS el 2026-12-31. En Android real falta (F1-15).
- **Avisos dentro de un diálogo:** la región `aria-live` va adentro del `<dialog>`, porque un modal deja inerte todo lo de afuera.
- **Sin JavaScript**, "Email us" va a `/contact/`, que por ahora solo ofrece llamar (F1-09).

### F1-05 · Modelo de contenido y guard de placeholders — ✅ cerrada 2026-12-31

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-03

**Qué quedó:**

- **Colecciones** (`src/content/`, ADR-0005): 6 servicios, 7 áreas, 6 FAQs y 3 reseñas de muestra, un JSON por entrada, todas con `placeholder: true`. El nombre del archivo es el id y el slug. Los esquemas están en `src/lib/content/schemas.ts`; `image` (`{ src, alt }`) es opcional hasta F1-12.
- **Lectura:** las páginas usan solo `src/lib/content/entries.ts` (`getServices`, `getAreas`, `getFaqs`, `getTestimonials`, `getCredentials`), que en producción descarta las reseñas y credenciales sin `verified: true`.
- **Áreas:** salieron de `business.ts` y viven solo en la colección. "Township of Langley" pasó a "Langley Township", para que se lea bien en los mensajes.
- **Guard:** `pnpm check:placeholders` lista archivo, campo y valor; `--strict` sale con 1. Corre en Node solo, sin `@types/node`: por eso `business.ts` y lo que importa usan solo TypeScript borrable y `.ts` en los imports.
- **`DEPLOY_ENV`** (ADR-0011): `deploy.yml` le pasa el entorno a `ci.yml`. Un build sin la variable es de producción y un valor desconocido lo corta. En el código: `isProduction` y `deployEnv`, de `src/config/deploy-env.ts`.
- **`DevPlaceholderBadge`:** cantidad y lista de los datos sin confirmar, en todos lados menos en producción. Tiene espacio propio, así que no tapa la barra de contacto ni el foco. No escribe el email.
- **`/dev/content/`:** página interna con todo el contenido de muestra.
- **Tests:** `tests/build/` compila el sitio para producción y para staging y los compara.
- **Aprobación:** el desarrollador revisó el contenido de muestra y el badge en la vista previa el 2026-12-31.

**Para tener en cuenta:**

- **Producción queda bloqueada** por `--strict` hasta F1-16. Es lo esperado.
- **Dos builds distintos:** staging muestra el badge y las reseñas de muestra; producción, no. `pnpm build` sin variable es el de producción; para ver la demo, `DEPLOY_ENV=staging`.
- **Esperar animaciones en los e2e:** usar `tests/support/settled.ts`. La versión anterior fallaba a veces en WebKit.

### F1-06 · Home: estructura y contenido, sin motion — ✅ cerrada 2027-01-01

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-04, F1-05

**Qué quedó:**

- **Home:** `src/pages/index.astro` con las secciones en `src/components/sections/`: `Hero` (con `TrustBadges`), `ServicesGrid` y `ServiceCard`, `ValueProps`, `ProcessSteps`, `Showcase`, `Testimonials`, `ServiceArea` (con `AreaMap`), `Faq` y `CtaBand`. Ya no tiene `noindex`.
- **`Section.astro`** (`src/components/ui/`): fondo, ancho, espacio y `<h2>` de cada sección. Props `id`, `lead`, `tone` y `split`; el título va en el slot `title`.
- **Tarjetas de servicios sin link:** `ServiceCard` acepta `href`, que convierte en clickeable toda la tarjeta. Lo usa F1-08.
- **"Why Vero's":** 4 motivos en `business.valueProps`, cada uno con su `P()`. Eco, pet-friendly, garantía y mismo equipo no se publican: son preguntas para Vero en `docs/content/copy-review.md`.
- **Copy:** todos los textos, con su traducción y estado, en `docs/content/copy-review.md`.
- **Imágenes:** 11 placeholders neutros en `src/assets/images/` (hero 4:3, servicios 3:2, showcase 4:5), dibujados por `node scripts/build-placeholder-images.mjs` y registrados en `images.manifest.json`, con un test que los compara.
- **Hero:** `src/lib/hero-image.ts` define `src`, `widths` y `sizes` una sola vez, para el `<picture>` y para la precarga (`HeroPreload.astro`, en el slot `head` de `BaseLayout`).
- **Lighthouse CI:** `@lhci/cli` 0.18.0, `lighthouserc.json` y `scripts/lhci.mjs`. Usa el Chromium de Playwright, juzga la mediana de 3 corridas y no sube nada. Mide solo `/`. `pnpm lhci <url>` mide un sitio público.
- **Línea base de LCP** en `docs/quality/budgets.md`: 1.485 ms con `pnpm lhci` y 2.060 ms con la red y el procesador frenados de verdad.
- **Aprobación:** el desarrollador aprobó el aspecto de la home el 2027-01-01.

**Para tener en cuenta:**

- **LCP e imágenes lisas:** Chrome no cuenta como LCP una imagen con muy pocos bytes por píxel. Por eso el placeholder del hero tiene gotas. La línea base vale solo con esa imagen.
- **Texto al 200 %:** los teléfonos con `whitespace-nowrap` ensanchan la columna. En botones se usa `CallLabel.astro`. `Section` recorta lo que sobra, así que el desborde no se nota como scroll: lo cubre un test en `home.spec.ts`.
- **Listas:** `global.css` usa `list-style-type: ""` en lugar de `none`, para que Safari las siga anunciando. Falta confirmarlo con VoiceOver (F1-15).
- **WebKit de Playwright** no decodifica AVIF y elige WebP. Safari sí lo soporta.

### F1-07 · Sistema de motion y Swirl Reveal — ✅ cerrada 2027-01-01

**Perfil:** 🔴 Crítico → Fable 5.2 · high · **SDD:** no · **Depende de:** F1-06

**Qué quedó:**

- **Utilidades de scroll** en `src/styles/motion.css`: `.reveal-up` (sube y aparece) y `.wipe-in` (barrido diagonal con `clip-path`). Van dentro de `@supports (animation-timeline: view())` y de `prefers-reduced-motion: no-preference`, con propiedades largas. Terminan cuando entraron 12rem del bloque (antes, en bloques cortos o pantallas bajas), no dejan nada aplicado al terminar y se apagan si el bloque recibe el foco del teclado. Todavía no las usa ninguna sección: hay muestras en `/dev/styleguide/`.
- **Swirl Reveal:** `src/components/sections/SwirlReveal.astro`, dentro de `.media` en `Hero.astro`. Ocho aspas (`#logo-blade`, un `<svg>` por aspa) cubren la foto, giran un cuarto de vuelta y se abren en 1 s, solo con `transform` y `opacity`. Está apagado (`display: none`) salvo con `<html data-intro>`.
- **Script de la intro:** al final de `BaseLayout.astro`, procesado por Astro (519 B, con hash automático). En la primera página de la visita guarda `visited = 1` en `sessionStorage`. Si esa página es la home, pone `data-intro` y lo saca cuando termina la animación. No hay intro con reduced-motion, con Save-Data, sin JavaScript, al imprimir, con `sessionStorage` bloqueado ni si la foto ya está en pantalla.
- **Decisiones del desarrollador (2027-01-01):** la intro corre solo si la home es la primera página de la visita; animación aprobada; resultado del trace de DevTools aceptado con la salvedad de abajo.
- **Tests:** `tests/e2e/motion.spec.ts` (intro, una sola vez por sesión, reduced-motion y utilidades de scroll, sobre el build). `security.spec.ts` verifica que lo único guardado en el navegador es `visited`.
- **Medición** (`docs/quality/budgets.md`): `pnpm lhci` 1.485 → 1.485 ms de LCP; Lighthouse 100 en las cuatro categorías; CLS 0; las mismas long tasks que antes.

**Para tener en cuenta:**

- **El primer frame de la home es una carrera** (`budgets.md`, "The first frame of the home is a race"). El trace de Chrome DevTools MCP tiene dos resultados posibles, a unos 170 ms uno del otro, según si el CSS llega antes o después de ~1,5 s. La home está en ese borde: con la intro (858 B más antes del primer pintado) cae más seguido del lado lento, y ese día quedó ~160 ms arriba de `main`. Comparando igual con igual, la intro cuesta entre 0 y 60 ms. Antes de comparar dos builds con ese trace, mirá qué resultado tuvo cada uno. La causa de fondo es el primer layout de la página (~550 ms con CPU 4×): queda para F1-11.
- **Scripts:** preferí un `<script>` procesado por Astro. Un `is:inline` clásico frena el parser hasta que llega el CSS; como módulo `async` no fue más rápido y exige mantener a mano su hash de CSP.
- **Visitas repetidas:** con la foto en caché, la intro se saltea si el primer frame ya la pintó (casi siempre, en equipos lentos). Es a propósito: evita que las aspas tapen una foto que ya se vio.
- **Chromium:** el script mira `navigator.userAgentData` para saber si puede confiar en `document.timeline.currentTime`; WebKit y Firefox usan la lista de pintados del navegador.
- **Tests de la intro:** usan `holdIntro` y `scriptRuns` (en `motion.spec.ts`) para no depender de la velocidad de la máquina.
- **Sin revisar a mano** (va a F1-15): la intro en un Android de gama media y en Safari de iOS reales, la capa con contraste alto de Windows y la memoria de las capas en una tablet.

### F1-08 · Páginas de servicios y view transitions — ✅ cerrada 2027-01-02

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-06

**Qué quedó:**

- **Páginas:** `/services/` y una por servicio (6) desde la colección, con `src/pages/services/[slug].astro`. El link sale de `serviceHref(id)` (`src/config/navigation.ts`). Piezas reusables: `PageHeader.astro` (breadcrumbs, título y bajada, para páginas sin foto), `Breadcrumbs.astro`, `ServiceList.astro` y `ServiceImage.astro`.
- **Lista de servicios** en el header (`ServicesMenu.astro`, un `<details>` al lado del link "Services") y en el menú mobile, las dos usables con teclado.
- **Transiciones entre páginas:** nativas, sin script. Cada servicio tiene su regla `view-transition-name` en `ServiceImage.astro`, y un test la compara con la colección. Sin animación con reduced-motion.
- **JSON-LD** `Service` y `BreadcrumbList` en `src/lib/seo/json-ld.ts`, tipados con `schema-dts`. El `provider` apunta a `<home>#business`, y `areaServed` solo lleva zonas confirmadas (mientras no haya ninguna, "Langley, BC").
- **Mensajes:** SMS, WhatsApp y email nombran el servicio de la página. Las tarjetas de la home ya tienen link.
- **Tests:** `tests/e2e/services.spec.ts`, `tests/unit/service-pages.test.ts` y casos nuevos en contacto, axe, layout y SEO.
- **Medición** (`docs/quality/budgets.md`): home con 1.485 ms de LCP, igual que antes; `/services/deep-cleaning/` con 960 ms de LCP y 124 ms de TBT (límite 150).

**Para tener en cuenta:**

- **Salvedad aceptada por el desarrollador (2027-01-02):** la morph se vio en Chrome real, pero no en Safari real. El WebKit de Playwright en Windows no dibuja estas animaciones, así que los tests no lo cubren. La prueba pasa a F1-15.
- **La regla `@view-transition` tiene que llegar en el `<head>`.** En un CSS externo, Chromium se saltea la transición cuando el CSS llega tarde, sin dar error. Por eso vive sola en `src/styles/view-transition.css`, con su propio chunk en `astro.config.ts`. Si ese chunk pasa los 4 KB, Astro lo enlaza en lugar de escribirlo, y falla `services.spec.ts`.
- **No le pongas un `view-transition-name` en reposo a algo con `backdrop-filter`:** le apaga el desenfoque. El header lo recibe solo mientras dura la transición.
- **Un nombre por página:** dos elementos con el mismo nombre cancelan toda la transición. Por eso las tarjetas de "More services" no llevan `morph`.

### F1-09 · About, Service Areas, Contact y 404

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium · **SDD:** no · **Depende de:** F1-06

```text
Tarea F1-09 — About, Service Areas, Contact y 404. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §5.1, §5.2 (sección 8) y §9.2, y F1-09.

1. /about: historia y valores con contenido de muestra (P()) y foto placeholder. Nada inventado presentado como real.
2. /service-areas: mapa SVG estilizado de Langley y alrededores (sin tiles ni Google Maps), con una lista accesible equivalente que sale de la colección areas (getAreas, en src/lib/content/entries.ts) y enlaza a los servicios. El mapa y la lista ya están en la home (F1-06): reusá AreaMap.astro y ServiceArea.astro, y sumá desde la home un link a esta página.
3. /contact: todos los canales, horarios, tiempo de respuesta y redes. Reusá las piezas de F1-04: src/lib/contact, quoteMessage (src/i18n/en.ts), CopyButton y EmailLink, con los mismos data-event.
   - Es el destino de "Get a free quote" y de "Email us" cuando no hay JavaScript: los links de llamada, SMS y WhatsApp tienen que estar a la vista y funcionar sin JS. El email nunca va en el HTML.
4. 404 con links útiles y tono de marca: a los servicios (SERVICES y serviceHref, en src/config/navigation.ts) y a contacto.
5. Encabezado de las páginas nuevas (F1-08): usá PageHeader.astro, que trae breadcrumbs, título y bajada, y pasá breadcrumbJsonLd(crumbs, home) por la prop jsonLd de BaseLayout. El ejemplo es src/pages/services/index.astro. Los links a cada servicio salen de serviceHref(id). La 404 va sin breadcrumbs.

/about, /service-areas y /contact ya existen como páginas mínimas (F1-03): reemplazalas y sacales el noindex. Si ya nadie usa src/components/sections/ComingSoon.astro, borralo.
Reusá los componentes existentes; no crees variantes nuevas si no hacen falta.
Agregá "/contact/" a url en lighthouserc.json, ya sin noindex, y actualizá docs/quality/budgets.md. Es requisito para cerrar la tarea.
Verificación: axe 0 y Lighthouse en verde en las 4 páginas.
Al terminar: /close-task F1-09.
```

### F1-10 · Política de privacidad y legales

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-05

```text
Tarea F1-10 — Política de privacidad y legales. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §8 completo y docs/adr/0006, y F1-10.

1. /privacy en inglés canadiense claro, sin jerga legal innecesaria, cubriendo todo §8.4:
   - responsable (P());
   - qué se recolecta en el MVP: analytics sin cookies, logs de seguridad de Cloudflare y comunicaciones que inicia el visitante (incluido WhatsApp/Meta);
   - qué guarda el navegador: desde F1-07, solo la bandera visited en sessionStorage (siempre 1, no se envía y se borra al cerrar la pestaña; plan §8.3). Texto sugerido: "We don't use cookies. Your browser keeps one temporary note, so the opening animation plays only once per visit. It is never sent to us and is deleted when you close the tab.";
   - proveedores y países, retención y seguridad;
   - derechos de acceso y corrección;
   - dónde quejarse (OIPC BC y OPC);
   - fecha de vigencia.
2. Dejá preparada una sección "Quote requests", oculta hasta la Fase 2.
3. Footer: el link a Privacy y el © con la razón social ya están (F1-03); verificalos. Reemplazá la página mínima src/pages/privacy/index.astro, sin su noindex, con PageHeader.astro y breadcrumbJsonLd (F1-08; ejemplo en src/pages/services/index.astro), y borrá src/components/sections/ComingSoon.astro si ya nadie lo usa.
4. Al final, listame qué afirmaciones dependen de datos sin confirmar y cuáles convendría que revise un profesional.

Al terminar: /close-task F1-10.
```

### F1-11 · Microinteracciones y efectos de scroll

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-07, F1-08

```text
Tarea F1-11 — Microinteracciones y efectos de scroll. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §4.4–4.5 (momentos 2, 3, 4, 6 y 7) y F1-11.

Implementá:
- squeegee wipe en las imágenes de sección, que están en ServiceImage.astro (la usan las tarjetas y también el hero de cada servicio, F1-08) y Showcase.astro, nunca en un hero: la utilidad ya existe, es .wipe-in en src/styles/motion.css (F1-07), junto con .reveal-up. Ya resuelven reduced-motion, el foco del teclado y los bloques cortos: aplicalas, no las reescribas. Hay muestras en /dev/styleguide. En las tarjetas, verificá que el barrido y la morph hacia la página del servicio no se pisen (tests/e2e/services.spec.ts);
- giro del remolino del header con scroll(). En Header.astro el logo entero ya se achica con scroll() (keyframes header-logo): el giro va solo sobre el remolino, y en propiedades largas, no en el atajo animation (el minificador lo rompe, F1-03);
- glint y press en los CTAs (en src/components/ui/Button.astro, que ya tiene los estados de color; mostralos en /dev/styleguide);
- línea de "How it works" con stroke-dashoffset y view() (en ProcessSteps.astro hoy es un ::before de CSS, vertical en mobile y horizontal desde 48rem: pasala a SVG);
- resorte del ContactSheet con linear() (hoy entra con una transición simple y @starting-style, en ContactSheet.astro, F1-04).
Todo CSS-first. Si algo necesita JS, usá Motion mini o inView (verificá la versión) y justificalo.

Reglas: @supports y reduced-motion en todo; solo propiedades del compositor; nada de will-change permanente. Si hace falta un script, que sea un <script> procesado por Astro, no is:inline (F1-07).

Transiciones entre páginas (F1-08): src/styles/view-transition.css va sola en un chunk de menos de 4 KB para que Astro la escriba en el <head>; no le sumes nada. No pongas un view-transition-name en reposo a algo con backdrop-filter: le apaga el desenfoque. /services/deep-cleaning/ quedó en 124 ms de TBT, con límite de 150: medila también.

Pendiente de F1-07, parte de esta tarea: el primer layout de la home tarda ~550 ms con CPU 4× y deja el LCP del trace de DevTools al borde de dos resultados (docs/quality/budgets.md, "The first frame of the home is a race"). Buscá qué lo hace tan largo (qué script lo fuerza, cuánto pesa cada sección) y acortalo si se puede sin cambiar el diseño. Anotá lo que encuentres en budgets.md, aunque no se pueda mejorar. Al comparar traces, compará igual con igual.

Verificación:
- subagente perf-reviewer sobre el diff;
- trace con Chrome DevTools MCP: TBT ≤ 150 ms e interacciones < 100 ms;
- QA visual en Chrome, Safari iOS y Firefox;
- el e2e de reduced-motion sigue en verde (tests/e2e/motion.spec.ts, F1-07; sumá ahí los efectos nuevos);
- axe con la página a medio revelar: un bloque con .reveal-up pasa por opacidades intermedias, así que corré axe también después de recorrer la página entera.

Al terminar: /close-task F1-11.
```

### F1-12 · Imágenes con IA

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium · **SDD:** no · **Depende de:** F1-06 (puede hacerse en paralelo con F1-07 a F1-11)

```text
Tarea F1-12 — Imágenes con IA. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §4.6 y F1-12.

1. docs/design/imagery.md: guía de estilo, prompt base, negative prompt y lista de tomas necesarias (hero, 6 servicios, showcase de 4 a 6 imágenes, OG) con proporciones y tamaños finales por breakpoint. Las proporciones ya están definidas (F1-06): hero 4:3 (1600×1200 o más; en tablet se recorta a 21:9, así que lo importante va al centro), servicios 3:2, showcase 4:5 y 4 imágenes.
2. Escribime los prompts listos para generar cada imagen. Yo te dejo los resultados en src/assets/images/_incoming/ (o te pido que uses el MCP de Cloudinary).
3. Cuando estén las imágenes:
   - curaduría conmigo y renombrado semántico;
   - registro en images.manifest.json y alt text escrito a mano;
   - reemplazo de los placeholders de src/assets/images/ (F1-06). El hero se cambia en src/lib/hero-image.ts; el showcase toma showcase-*.jpg. Escribí el alt de cada una en su componente (hoy van con alt=""). Borrá scripts/build-placeholder-images.mjs, scripts/lib/placeholder-images.mjs y el respaldo de src/lib/content/service-image.ts (F1-08). La imagen de cada servicio va en el campo image ({ src, alt }) de su JSON en src/content/services/ (F1-05): cuando estén las 6, hacelo obligatorio en src/lib/content/schemas.ts;
   - verificación de pesos: hero ≤ 120 KB AVIF en desktop y ≤ 60 KB en mobile (lo controla tests/e2e/home.spec.ts);
   - LCP: medí de nuevo con pnpm lhci la home y /services/deep-cleaning/ (ahí el LCP es la imagen del servicio, F1-08) y reemplazá la línea base de docs/quality/budgets.md y la tabla de la intro (F1-07). La actual es de un placeholder más liviano que una foto. Una foto más pesada cambia cuándo llega respecto del primer frame: mirá la intro del hero con la foto real (tests/e2e/motion.spec.ts en verde y un video) y leé "The first frame of the home is a race" antes de comparar traces.
4. Checklist: ninguna imagen muestra "equipo" ni un antes/después.

Al terminar: /close-task F1-12.
```

### F1-13 · SEO técnico local

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium · **SDD:** no · **Depende de:** F1-08, F1-09

```text
Tarea F1-13 — SEO técnico local. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §9.1–9.2 y F1-13.

1. SeoHead (F1-03) ya pone title con el nombre del sitio, description, canonical absoluto, og:* y og:locale; falta completar y verificar. Title y description únicos por página (patrón de §9.1), con un test que recorra dist/ y verifique unicidad y largo.
2. @astrojs/sitemap (dependencia nueva: pedime permiso), robots.txt e imágenes OG por tipo de página. La base es /og/default.png, un PNG commiteado que dibuja scripts/build-logo.mjs con Playwright (F1-02): sumá ahí las variantes antes de agregar una dependencia.
3. JSON-LD:
   - HomeAndConstructionBusiness: con el @id <home>#business, que Service ya usa como provider (businessReference en src/lib/seo/json-ld.ts, F1-08), address sin calle, horarios desde business.ts y areaServed desde la colección areas (getAreas, F1-05). Los datos de muestra no pueden quedar en el JSON-LD de producción: lo garantiza --strict;
   - WebSite (ya está en la home: websiteJsonLd en src/lib/seo/json-ld.ts);
   - revisá Service y BreadcrumbList de F1-08 (validados el 2027-01-02, con 0 errores). areaServed de Service solo lleva zonas confirmadas y, si no hay, "Langley, BC": usá el mismo criterio en el negocio. Los tipos salen de schema-dts, ya instalado.
4. noindex por header solo en preview y staging; verificá que production no lo tenga, y que ninguna página pública conserve la prop noindex de BaseLayout. Desde F0-03, public/_headers lo pone en todo *.workers.dev; con dominio (F0-01b), staging.<dominio> necesita su propia regla.

Verificación: Rich Results Test o validador de schema.org sobre el HTML (si no tenés acceso, pegame el JSON-LD y lo valido yo); Lighthouse SEO 100.
Al terminar: /close-task F1-13.
```

### F1-14 · Analytics sin cookies y eventos de conversión

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium · **SDD:** no · **Depende de:** F1-04, F0-04b

```text
Tarea F1-14 — Analytics sin cookies y eventos. Sin SDD.
Leé CLAUDE.md, docs/adr/0006, docs/plan/plan.md §9.4 y §7.2 (CSP), y F1-14.

1. Verificá HOY en la documentación de Umami Cloud y de Cloudflare Web Analytics: el snippet, los dominios exactos para script-src y connect-src, y cómo se envían eventos.
2. Integración en BaseLayout solo cuando DEPLOY_ENV=production (isProduction, en src/config/deploy-env.ts, F1-05), con carga diferida. Ojo: un build sin DEPLOY_ENV es de producción, así que los e2e locales también la cargarían: interceptá esos requests, que los tests no manden datos reales. Los eventos salen de los data-event de F1-04 (contact_call, contact_sms, contact_whatsapp, contact_email, contact_sheet_open y social_click): alcanza con un solo listener de clics en el documento. CopyButton no tiene evento: preguntame si lo medimos.
3. CSP actualizada y ADR-006 con los dominios finales. Los orígenes se cargan en la lista de orígenes permitidos de la spec 001 (FR-7) y en security.csp de astro.config (script-src y connect-src van en la meta, nunca en public/_headers). Los tests que corren contra preview o staging no pueden mandar los headers del service token de Access a esos orígenes (FR-9).
4. /privacy actualizada con los dos proveedores.

Tests: e2e que intercepta el request de eventos (con un build de producción en CI); context.cookies() vacío y sin localStorage de tracking. Desde F1-07, tests/e2e/security.spec.ts exige que lo único guardado en el navegador sea la bandera visited de sessionStorage: analytics no puede guardar nada, y ni visited ni data-intro pueden viajar en un evento.
Cuentas: guiame para crear el sitio en Umami y en Cloudflare; los clics los hago yo.
Al terminar: /close-task F1-14.
```

### F1-15 · QA integral previa al lanzamiento

**Perfil:** 🔴 Crítico → Fable 5.2 · high · **SDD:** no · **Depende de:** F1-01 a F1-14

```text
Tarea F1-15 — QA integral previa al lanzamiento. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §7.4 y §10, y F1-15.

1. Corré /audit completo y los tres subagentes (security-reviewer, a11y-reviewer, perf-reviewer) sobre TODO el sitio, no solo sobre el último diff.
2. Recorré el checklist de §7.4 punto por punto, con evidencia.
3. Pasada manual: armame un guion paso a paso para teclado, NVDA (Windows) y VoiceOver (iOS), y para la prueba en un Android de gama media real. Yo lo ejecuto y vos registrás los hallazgos. Pendientes de F1-04 que tienen que estar en el guion:
   - Android: que el botón Text abra los mensajes con el texto cargado (sms:…?&body=…; en iOS ya está verificado). Si falla, la alternativa es detectar el sistema con JavaScript;
   - NVDA y VoiceOver: el aviso "Copied" y el link de email;
   - contraste alto de Windows: el borde del menú mobile y el subrayado de la página actual en el header (de F1-03) no tienen estilos para forced-colors: corregilos;
   - zoom al 400 %: el header sigue fijo; medí cuánto de la pantalla ocupa.
   Pendientes de F1-06, sobre la home:
   - VoiceOver (Safari): que anuncie las listas y sus cantidades (global.css usa list-style-type: "" para eso) y los pasos numerados;
   - NVDA y VoiceOver: que las preguntas aparezcan como encabezados (h3 dentro de summary) y digan si están abiertas;
   - contraste alto de Windows: mapa, flecha de las preguntas y bordes de las tarjetas.
   Pendientes de F1-07, sobre la intro del hero:
   - Android de gama media y Safari de iOS: primera visita (la intro se ve fluida y la foto queda a la vista al terminar) y visita repetida (si la foto ya se pintó, no hay intro; nunca aparecen las aspas sobre una foto ya vista);
   - tablet: que la intro no se trabe (son 9 capas grandes durante 1 s);
   - contraste alto de Windows: cómo se ve la capa de aspas (es decorativa);
   - decidir si la foto del hero sigue con decoding="async".
   Pendientes de F1-08, sobre las páginas de servicios:
   - Safari real (iPhone con iOS 18.2 o posterior, y Mac o iPad si hay): que la foto de la tarjeta viaje hasta la página del servicio. Nunca se vio en Safari: F1-08 cerró con esa salvedad, y el WebKit de Playwright en Windows no la dibuja. Si falla o se ve mal, corregilo o apagá la transición en Safari antes de lanzar;
   - Safari con pantalla de 1024 px o más: la lista de servicios del header se cierra con Escape, con Tab y al tocar afuera;
   - Firefox y un Android real: la misma transición, o navegación normal sin errores;
   - contraste alto de Windows: lista de servicios abierta y marca de la página actual.
4. Revisión de copy: consistencia, inglés canadiense y ningún dato inventado presentado como real.
5. Clasificá los hallazgos en bloqueantes y no bloqueantes y corregí los bloqueantes. Si alguno es grande, creá una tarea F1-15x con su prompt.

Al terminar: /close-task F1-15.
```

### F1-16 · Datos reales y lanzamiento

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** F1-15 y los datos de Vero

```text
Tarea F1-16 — Datos reales y lanzamiento. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §3 (entornos), §7.2 (HSTS), §9.3 y §13.1, y F1-16.
Prerrequisitos: demo aprobada por Vero y F0-01b completada (dominio, DNS y email). Si falta alguno, frená y avisame.

1. Corré pnpm check:placeholders y armame la lista de datos que tengo que pedirle a Vero, en español y lista para mandarle por WhatsApp. Sumá las preguntas y los textos sin confirmar de docs/content/copy-review.md: los títulos y textos de las secciones no pasan por el guard.
2. Cuando te pase los datos:
   - reemplazalos en business.ts, las colecciones, privacy y about;
   - quitá los P() de business.ts y pasá a placeholder: false cada entrada de src/content/ que Vero confirme (las zonas confirmadas pasan solas al areaServed del JSON-LD, F1-08);
   - borrá las reseñas de muestra (src/content/testimonials/sample-*.json); las reales llevan verified: true y source, con el permiso de quien la escribió. Si no hay ninguna, la colección queda vacía;
   - revisá que las credenciales tengan verified y su comprobante;
   - actualizá los motivos de "Why Vero's" (valueProps en business.ts) con lo que Vero haya confirmado: eco, pet-friendly, garantía o mismo equipo, solo si son ciertos.
3. Con --strict en verde: release v1.0.0 y deploy a producción; www → apex con 301; HSTS en el escalón 1 de la rampa de la spec 001 (FR-5; agendá los escalones 2 y 3 en el runbook). Con producción pública, corré el scan de MDN HTTP Observatory desde su sitio (FR-10; se esperan unos 130 puntos, menos que los 145 de staging, porque ahí suma el preload de .dev: no es una regresión, ver docs/runbook/log.md) y los tests de headers remotos contra PRODUCTION_URL (AC-10).
4. Guiame con:
   - Search Console y Bing (verificación por DNS) y el envío del sitemap;
   - el link de Google Business Profile con UTM;
   - UptimeRobot (home y certificado);
   - Email Routing apuntando al email real de Vero.
5. Smoke test de producción: headers, páginas, contacto y analytics recibiendo datos.
6. Primer reporte baseline en reports/.

Al terminar: /close-task F1-16.
```

---

## 7. Fase 2: Conversión y confianza

### F2-01 · Pipeline de cotización: spec

**Perfil:** 🔴 Crítico → Fable 5.2 · high · **SDD:** sí · **Depende de:** F1-16

```text
Tarea F2-01 — Spec del pipeline de cotización. SDD: sí. No escribas código.
Leé CLAUDE.md, docs/plan/plan.md §3 (diagrama de secuencia), §7.1 (T9–T11), §8.2 y §10.2, y docs/adr/0007 y 0010.

Antes de escribir la spec, verificá HOY:
(a) la API vigente de Astro Actions con el adapter @astrojs/cloudflare, y cómo convive con el resto del sitio estático;
(b) Cloudflare Email Service contra Resend: límites, DKIM y si Email Service ya es GA. Recomendá uno;
(c) las opciones de rate limiting en Workers con el plan actual.

Con /new-spec creá specs/002-quote-pipeline/spec.md. Tiene que definir:
- campos mínimos (minimización de datos);
- UX: dónde vive el formulario (/quote, el ContactSheet o ambos) y que funcione sin JS;
- validaciones y flujo de abuso;
- threat model;
- qué se loguea y qué no, y la retención;
- cambios en la política de privacidad;
- AC en Given/When/Then y la suite de tests de abuso.

Cuando esté lista, FRENÁ y pedime aprobación.
Al terminar: /close-task F2-01, ajustando los prompts de F2-02 y F2-03 según la spec.
```

### F2-02 · Formulario: UI

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** sí (sigue la spec aprobada) · **Depende de:** F2-01 aprobada

```text
Tarea F2-02 — UI del formulario de cotización, según specs/002-quote-pipeline (aprobada).
Leé CLAUDE.md y la spec. Generá o actualizá plan.md y tasks.md (parte de UI) y ejecutalas.

- Mejora progresiva: sin JS funciona con un POST normal.
- Componentes en forms/: Field, Input, Select, Textarea, FormStatus y Turnstile.
- Validación del lado del cliente accesible: errores con aria-describedby y resumen de errores que recibe el foco.
- Estados: enviando, éxito, error y rate-limited.
- Turnstile con carga diferida.

Verificación: axe 0 en todos los estados; e2e con y sin JS; LHCI dentro del presupuesto en la página del formulario.
Al terminar: /close-task F2-02.
```

### F2-03 · Formulario: backend

**Perfil:** 🔴 Crítico → Fable 5.2 · high · **SDD:** sí · **Depende de:** F2-02

```text
Tarea F2-03 — Backend del formulario, según specs/002-quote-pipeline.
Leé CLAUDE.md, la spec, plan.md y tasks.md (parte de backend).

Implementá:
- adapter @astrojs/cloudflare 15, con el resto del sitio prerenderizado;
- Astro Action con Zod y límites de tamaño;
- honeypot, time-trap y siteverify de Turnstile;
- rate limiting en la app más la regla del WAF (guiame para crearla);
- envío con el proveedor elegido en la spec: destinatario fijo (Vero), reply_to validado, contenido escapado y sin confirmación al cliente, salvo que la spec diga otra cosa;
- headers de seguridad aplicados por middleware a las respuestas del Worker;
- logs sin datos personales.

Secretos: guiame para cargarlos en el Worker. Nunca van en el repo ni en el chat.

Verificación:
- la suite completa de tests de abuso (§10.2 y la spec);
- un test que comprueba que los logs no tienen datos personales;
- un email real recibido en la casilla de prueba;
- el subagente security-reviewer sin bloqueantes.

Al terminar: /close-task F2-03.
```

### F2-04 · Autenticación de email (SPF, DKIM, DMARC)

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium · **SDD:** no · **Depende de:** F2-03

```text
Tarea F2-04 — Autenticación de email. Sin SDD.
Leé docs/plan/plan.md §7.1 (T8), docs/adr/0007 y specs/002-quote-pipeline.

1. Dame los registros DNS exactos del proveedor elegido (DKIM, SPF alineado y return-path) y verificalos con comandos cuando estén cargados.
2. Prueba de entregabilidad (mail-tester u otra), con objetivo 10/10. Te pego el resultado.
3. Rampa de DMARC: p=none (2 semanas con reportes limpios) → quarantine → reject. Agendala en docs/runbook/monthly.md.

Al terminar: /close-task F2-04.
```

### F2-05 · Reseñas reales

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium · **SDD:** no · **Depende de:** que Vero tenga reseñas

```text
Tarea F2-05 — Reseñas reales. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §9.3 y la colección testimonials.

1. Te paso las reseñas de Google (texto, autor e inicial, fecha y link). Cargalas con verified: true y source; sin API de Places.
2. Revisá la sección Reviews de la home (Testimonials.astro, de F1-06): aparece sola cuando hay reseñas con verified: true. Mostrá 3 y, si suma, una página /reviews/.
3. Generá el link directo para dejar reseña y un QR (SVG) para tarjetas, y registralos en docs/runbook/monthly.md como acción recurrente de Vero.
4. No agregues schema AggregateRating sobre reseñas de terceros salvo que lo verifiques con las guías vigentes de Google.

Al terminar: /close-task F2-05.
```

### F2-06 · Galería antes/después

**Perfil:** 🟠 Estándar → Opus 5.5 · high · **SDD:** no · **Depende de:** fotos reales con consentimiento escrito

```text
Tarea F2-06 — Galería antes/después. Sin SDD.
Leé CLAUDE.md, docs/plan/plan.md §4.6 y §6.2 (BeforeAfter).

1. Componente BeforeAfter accesible: <input type="range"> operable con teclado y lector, label descriptivo y valor anunciado. Sin dependencias.
2. Página /gallery/ y una sección en la home o en servicios, con fotos REALES, optimizadas y registradas en images.manifest.json con source: "real" y referencia al consentimiento (el consentimiento se guarda fuera del repo).
3. Verificación: axe 0, e2e con teclado y Lighthouse dentro del presupuesto.

Al terminar: /close-task F2-06.
```

### F2-07 · Páginas por ciudad

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium · **SDD:** no · **Depende de:** F1-13

```text
Tarea F2-07 — Páginas por ciudad. Sin SDD.
Leé CLAUDE.md y docs/plan/plan.md §9.1–9.3.

1. Ruta /areas/[city]/ para 3 a 5 ciudades prioritarias que defina yo.
2. Contenido PROPIO de cada ciudad, con al menos 60 % de texto único: barrios, tipo de vivienda y preguntas locales. Pedime datos reales de Vero; nada de plantillas que solo cambian el nombre.
3. Enlazado interno (servicios ↔ ciudades ↔ área), JSON-LD con areaServed y sitemap.

Verificación: revisión manual de unicidad (mostrame un diff entre dos páginas) y Lighthouse SEO 100.
Al terminar: /close-task F2-07.
```

### F2-08 · Routing de leads

**Perfil:** 🟠 Estándar → Opus 5.5 · high (si la integración maneja datos sensibles o pagos, la spec va con 🔴) · **SDD:** sí · **Depende de:** F2-03 y saber qué software usa Vero

```text
Tarea F2-08 — Routing de leads. SDD: sí.
Leé CLAUDE.md, specs/002-quote-pipeline y docs/plan/plan.md §7.1.
Contexto: Vero usa <SOFTWARE_O_NINGUNO>. Objetivo: que cada lead le llegue además por <SMS / su software>.

1. Con /new-spec creá specs/003-lead-routing: opciones (por ejemplo SMS vía un proveedor, o la API o webhook de su software), con costos verificados hoy, datos personales involucrados, fallos y reintentos, y AC. FRENÁ para aprobación.
2. Con la spec aprobada: plan.md, tasks.md e implementación con tests. Secretos en el Worker.

Al terminar: /close-task F2-08.
```

---

## 8. Fase 3: Extensiones bajo demanda

Cada extensión se hace en dos sesiones: **spec** (🔴 Crítico) e **implementación** (🟠 Estándar, que puede ocupar varias sesiones).

### Spec de una extensión (plantilla)

**Perfil:** 🔴 Crítico → Fable 5.2 · high · **SDD:** sí

```text
Tarea <F3-0X>a — Spec de <EXTENSIÓN>. SDD: sí. No escribas código.
Leé CLAUDE.md, docs/plan/plan.md (§2, §7, §8 y la fila de <F3-0X> en §12) y los ADRs relacionados.
Contexto del pedido: <QUÉ QUIERE VERO Y POR QUÉ>.

1. Verificá HOY las opciones, versiones y precios relevantes (ver la tabla de abajo) y compará 2 o 3 alternativas con costo mensual, superficie de ataque, impacto en CSP y performance, operación y salida.
2. Con /new-spec creá specs/<NNN>-<slug>/spec.md con la recomendación, el threat model, los datos personales y la retención, los cambios de privacidad, el impacto en el runbook y los costos, y AC en Given/When/Then.
3. Si la recomendación usa Railway, incluí plan, backups y prueba de restauración.

FRENÁ para aprobación. Al terminar: /close-task <F3-0X>a, agregando al índice las tareas de implementación con su prompt.
```

| ID    | Extensión                  | Qué tiene que resolver la spec                                                                                                 |
| ----- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| F3-01 | CMS para que Vero edite    | Keystatic (git-based) detrás de Cloudflare Access contra Payload con Postgres en Railway; roles, flujo de publicación, preview |
| F3-02 | Multilenguaje (ej. `/es/`) | Rutas, hreflang, contenido por idioma, quién traduce, impacto en SEO                                                           |
| F3-03 | Reservas online            | Integrar el software de Vero (Jobber, Housecall Pro…) contra algo propio; iframes y CSP; disponibilidad                        |
| F3-04 | Pagos y depósitos          | Siempre vía la plataforma de reservas o Stripe; nunca manejar tarjetas; políticas de cancelación                               |
| F3-05 | Blog                       | Colección posts, RSS, schema Article, quién escribe. Puede ser 🟡 sin SDD.                                                     |
| F3-06 | Careers                    | Con CVs: almacenamiento, retención, escaneo y permisos (SDD). Sin CVs: 🟡 sin SDD                                              |
| F3-07 | Área de clientes           | Portal del software de gestión contra app propia (por ejemplo Angular en un subdominio)                                        |

---

## 9. Operación recurrente

### OP-M · Mantenimiento mensual

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium

```text
Mantenimiento mensual <AAAA-MM>. Leé CLAUDE.md y docs/runbook/monthly.md (§13.2 del plan).

1. PRs de Dependabot: mergeá los minor y patch que tengan CI en verde; los major listalos para una sesión aparte (OP-U).
2. Revisá: resultados de osv y audit, issues abiertos por el workflow semanal, estado de las rampas de HSTS y DMARC, y links rotos. Verificá que no haya checks "Workers Builds" en los PRs (ADR-0011) y si los overrides de pnpm-workspace.yaml ya se pueden sacar. Mirá el calendario de rotación de docs/runbook/cloudflare-settings.md y avisame si alguna credencial vence en los próximos 60 días (el token de deploy vence el 2027-06-23).
3. Backups: git bundle y export de la zona DNS (guiame).
4. Aplicá los cambios de contenido pendientes en docs/content/requests.md.
5. Lo que requiere mirar dashboards (Cloudflare Security Events, Umami, Search Console, UptimeRobot): decime qué mirar y yo te paso los números.

Al final: lista de acciones hechas y pendientes, y actualizá docs/plan/session-prompts.md si cambió algo (Registro de cambios).
```

### OP-R · Reporte mensual para Vero

**Perfil:** 🟢 Mecánico → Haiku 5.5 · low (si hay que interpretar tendencias raras, 🟡)

```text
Generá el reporte mensual <AAAA-MM> para Vero con /monthly-report.
Datos: <PEGÁ LOS NÚMEROS DE UMAMI, CLOUDFLARE WEB ANALYTICS Y UPTIMEROBOT, Y LA LISTA DE CAMBIOS DEL MES>.
Usá la plantilla de docs/runbook/monthly.md: en español simple, sin jerga, una página como máximo, comparado con el reporte del mes anterior en reports/.
Guardalo en reports/<AAAA-MM>.md.
```

### OP-U · Upgrade de una versión major

**Perfil:** 🟠 Estándar → Opus 5.5 · high

```text
Upgrade de <PAQUETE> de <VERSIÓN_ACTUAL> a <VERSIÓN_NUEVA>. Leé CLAUDE.md.
1. Leé la guía oficial de migración y el changelog. Listame los breaking changes que afectan al repo (buscalos en el código).
2. Branch chore/upgrade-<paquete>-<major>: aplicá el upgrade con cambios mínimos, todo el CI en verde y LHCI sin regresión.
3. Si cambian comandos, configuración o APIs que mencionan otros prompts o docs, actualizalos.
Al terminar: Cierre estándar, con la entrada correspondiente en el Registro de cambios.
```

Upgrades conocidos en espera (desde F0-02):

- **TypeScript 6.0 → 7.x:** cuando `@astrojs/check` y `typescript-eslint` lo soporten (ADR-0009). Al hacerlo, sacá el `ignore` de typescript en `.github/dependabot.yml` (F0-03).
- **Versiones que no se adoptan hasta que tengan más de 3 días** (`minimumReleaseAge`), por más que sean nuevas.

### OP-C · Cambio de contenido pedido por Vero

**Perfil:** 🟡 Liviano → Sonnet 5.5 · medium (si es un dato puntual, como teléfono u horario: 🟢 Haiku 5.5 · low)

```text
Cambio de contenido: <QUÉ PIDIÓ VERO, TEXTUAL>.
Leé CLAUDE.md. Aplicalo donde corresponda (business.ts, colecciones o páginas) sin romper la consistencia del copy (inglés canadiense, tono de marca). Si afecta SEO (title, description o JSON-LD), actualizalo también.
Corré check, test y build, abrí el PR y mostrame un antes/después.
```

### OP-I · Incidente

**Perfil:** 🔴 Crítico → Fable 5.2 · high (si no está disponible, Opus 5.5 · xhigh)

```text
INCIDENTE: <SÍNTOMA: sitio caído / contenido alterado / alerta de seguridad / otro>. Desde: <HORA>.
Leé docs/runbook/incident.md y seguilo.
Prioridad: 1) contener y restaurar el servicio (rollback si aplica); 2) diagnosticar la causa con evidencia; 3) si hay sospecha de compromiso, rotar tokens y secretos y revisar los audit logs; 4) evaluar si hubo datos personales afectados (PIPEDA, riesgo real de daño significativo).
Guiame paso a paso en lo que se hace en dashboards. No borres evidencia.
Al cerrar: entrada en docs/runbook/log.md, post-mortem corto en docs/runbook/incidents/<fecha>.md y tareas de prevención en el índice.
```

### OP-P · Revisión trimestral del plan y los prompts

**Perfil:** 🟠 Estándar → Opus 5.5 · high

```text
Revisión trimestral del plan y los prompts. Leé docs/plan/plan.md, docs/plan/session-prompts.md, docs/plan/model-guide.md y los ADRs.
1. Re-verificá HOY las versiones, precios y estados del Anexo B del plan, y los modelos disponibles en Claude Code. Actualizá lo que cambió.
2. Revisá los prompts pendientes: ¿siguen siendo correctos con el estado actual del repo? Corregilos.
3. Revisá los perfiles de modelo en model-guide.md según lo que aprendimos (¿alguna tarea necesitó subir o bajar de perfil?).
4. Registro de cambios y resumen de 5 líneas.
```

---

## 10. Registro de cambios

| Fecha      | Tarea  | Cambio                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-19 | —      | Versión inicial generada a partir del plan v1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2026-12-19 | F0-01  | **Giro a demo.** El MVP es una demo para el cliente, sin dominio ni datos reales. F0-01 se cierra solo con A (passkeys) y G (repo); dominio, DNS y email pasan a F0-01b (⏸ hasta que Vero apruebe). F0-03 y F0-04b usan `*.workers.dev` y difieren lo de zona. F1-16 depende de F0-01b. Hallazgos: `veroscleaning.com` no está disponible (redemption); `.ca` libre a USD 9.19/año; valores CAA verificados en docs de Cloudflare. Pendiente: verificar branch protection (sin `gh`). Mismo cambio en el plan (§0, §3, §12).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-12-19 | —      | Ajuste: `P()` y `business.ts` se crean en F1-03 (el plan los ubicaba en F1-04) porque Header y Footer los necesitan. F0-04 se divide en F0-04a (spec, 🔴) y F0-04b (implementación, 🟠).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 2026-12-20 | F0-02  | **Repo y harness listos**: `C:\dev\veros-cleaning-web` es ahora la fuente de verdad del plan, y `_veritoito` quedó archivado. Cambios en prompts: §1.1 (abrir Claude Code en la carpeta del repo, porque con `/add-dir` no cargan los hooks ni las skills); F0-02 reemplazado por el resumen de cierre; F0-03 con los datos de CI de F0-02 (pnpm@12.30.0, `--frozen-lockfile`, Playwright `--with-deps`, cooldown de Dependabot ≥ 3 días, subir pnpm y Playwright si ya maduraron, mergear el branch de F0-02); F1-01 (el anti-hex se implementa en `scripts/check-no-hex.mjs`, `global.css` ya existe); F1-05 (reemplazar el stub `check-placeholders.mjs` y decidir `@types/node`); F1-06 (agregar `@lhci/cli` con permiso y crear `budgets.md`); OP-U (TS 7 en espera). Por qué: cuarentena de 3 días sobre pnpm 12.30.1 y Playwright 1.66.1, TS fijado en 6.0.x por compatibilidad, sin `@types/node`. Plan §11.1 y §11.4 alineados con el repo; ADR-0008 y ADR-0009 con notas de implementación.                                                                                                                                                                                                                                                    |
| 2026-12-22 | F0-03  | **CI/CD y entornos listos** (ADR-0011): Wrangler 4, tres Workers, preview y staging detrás de Access, production por tag o dispatch con gate, rollback probado en 9 s. Repo público (branch protection). Cambios en prompts: F0-01 (branch protection resuelta); F0-03 reemplazado por el resumen de cierre; F0-04a y F0-04b (testear detrás de Access: service token y URL para el Observatory; `_headers` ya existe); F1-05 (`DEPLOY_ENV` choca con el build único de `deploy.yml`); F1-13 (noindex ya está en `*.workers.dev`); OP-M (vigilar Workers Builds y overrides); OP-U (sacar el ignore de TS en Dependabot); OP-I (registrar en `log.md`). Por qué: Workers Builds desplegó a production salteándose el gate, Access bloquea los chequeos anónimos y el pipeline despliega un solo build. Roadmap (F0-01, F0-03, nota en F0-04) y plan (repo público) alineados.                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-12-22 | F0-04a | **Spec de seguridad lista** (`specs/001-security-baseline/spec.md`, `draft`): falta aprobarla, por eso F0-04a queda 🟡. La estrategia CSP del plan (meta + header estático) se confirmó con un sitio de prueba en Chromium, WebKit y Firefox. Cambios en prompts: F0-04a reemplazado por el resumen y el prompt de aprobación; F0-04b reescrito con los FR de la spec (service token de Access, tests remotos, Observatory por el escáner local, `security.txt`, checklist H1–H8); F0-01b (checklist de zona Z1–Z14, regla noindex de `staging.<dominio>`, `Canonical`); F1-07 (Astro no hashea los `is:inline`); F1-08 (`view-transition-name` no puede ir en `style=""`); F1-14 (orígenes en la lista de la spec, los headers de Access no van a terceros); F1-16 (escalón 1 de HSTS, Observatory público y headers contra producción). Por qué: Astro pone la meta al final del `<head>` y no hashea `is:inline`, la CSP bloquea los atributos `style`, y Access impide los chequeos anónimos. Plan §7.2 y roadmap F0-04 con la nota de validación.                                                                                                                                                                                                   |
| 2026-12-22 | F0-04a | **Spec 001 aprobada** con las seis recomendaciones (`Status: approved`); F0-04a pasa a ✅. Cambios en prompts: F0-04a (decisiones en lugar del prompt de aprobación); F0-04b (Observatory por el escáner local ya autorizado, contacto de `security.txt` por el reporte privado de GitHub, Firefox en los tests de CSP). Roadmap F0-04: primer AC tildado y último AC sin el contacto de muestra.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-31 | F0-04b | **Línea base de seguridad lista** (spec 001 en `done`; AC-10 diferido a F1-16). Cambios en prompts: F0-04b reemplazado por el resumen de cierre; F0-04a (nota: el escáner se corrió con npm, no con `pnpm dlx`); F1-01 (resolver A-5 con las primeras fuentes y no usar `style=""` en la styleguide); F1-16 (en producción se esperan unos 130 puntos de Observatory, no 145); OP-M (revisar los vencimientos de credenciales). Por qué: el token de deploy ahora vence el 2027-06-23, y parte del puntaje de staging es mérito de `workers.dev`. Roadmap F0-04 con sus AC tildados; plan §7.2 sin `preload` en la rampa de HSTS, como decidió la spec.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-12-31 | F1-01  | **Tokens, tipografías y styleguide listos.** Cambios en prompts: F1-01 reemplazado por el resumen de cierre; F1-02 (dónde va `/dev/logo`, colores y `style=""` en los SVG); F1-03 (`global.css` y `FontPreloads` en BaseLayout, pedir `@axe-core/playwright`); F1-05 (la preview se compila aparte, staging y production no); F1-06 y F1-11 (usar `Button`); F1-07 (`motion.css` ya existe). Por qué: la Fonts API de Astro escribe un `<style>` antes de la meta CSP (A-5 refutado en parte), así que las fuentes se declaran en `fonts.css`; y las páginas `/dev/` existen solo en local y en la preview (`DEV_PAGES`, ADR-0011) para no romper el build único de staging y production. Roadmap F1-01 con sus AC tildados; plan §4.2, §4.3, §6.1 y §11.1, ADR-0003 y ADR-0011 actualizados.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-12-31 | F1-02  | **Logo en SVG, favicons y OG base listos.** Cambios en prompts: F1-02 reemplazado por el resumen de cierre; F1-03 (`Favicons`, `LogoSprite` y `Logo` en el layout, OG por defecto, tagline a `business.ts` sin `P()`); F1-07 (ids del remolino y de cada aspa); F1-13 (las variantes OG salen de `build-logo.mjs`). Por qué: el logo tiene una sola fuente de geometría y Vero lo aprobó, con el tagline incluido. Roadmap F1-02 con sus AC tildados; plan §0, §11.1, preguntas para Vero y Anexo A actualizados.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-31 | F1-03  | **Layout listo**, aprobado por el desarrollador. Cambios en prompts: F1-03 reemplazado por el resumen de cierre; F1-04 (`phone.ts` y el test del email ya existen, el sheet hereda el bloqueo del scroll, CTA con `QUOTE_HREF`, email en el footer, `viewport-fit=cover`, proyecto Pixel); F1-05 (`placeholders()` y dónde va el badge); F1-06, F1-08, F1-09 y F1-10 (reemplazan páginas mínimas y sacan su `noindex`; F1-08 suma el desplegable de servicios); F1-07 y F1-11 (animaciones de scroll en propiedades largas); F1-13 (lo que `SeoHead` ya resuelve). Por qué: el menú apunta a páginas que todavía no existían y el CI corta con links rotos; y el minificador rompe el atajo `animation` con timeline. Dependencia nueva: `@axe-core/playwright` 4.14.1. CI: 5 minutos de límite para instalar los navegadores. Roadmap F1-03 con sus AC tildados; plan §4.4, §11.1 y Anexo A, y `CLAUDE.md`, actualizados.                                                                                                                                                                                                                                                                                                                               |
| 2026-12-31 | F1-04  | **Sistema de contacto listo**, aprobado por el desarrollador y probado en iOS real. Cambios en prompts: F1-04 reemplazado por el resumen de cierre; F1-05 (el badge no tapa la barra ni escribe el email); F1-06 y F1-08 (`QUOTE_LINK`, `EmailLink` y la prop `topic`); F1-09 (`/contact/` tiene que servir sin JavaScript); F1-11 (el sheet ya tiene una entrada simple); F1-14 (lista de eventos; Copy no tiene); F1-15 (SMS en Android real, lectores de pantalla, contraste alto y zoom al 400 %). Por qué: los links de contacto quedaron centralizados y hay pruebas que solo se pueden hacer a mano. Roadmap F1-04 con sus AC tildados; plan §5.4 y `CLAUDE.md` actualizados.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-12-31 | F1-05  | **Modelo de contenido, guard y `DEPLOY_ENV` listos**, aprobados por el desarrollador. Cambios en prompts: F1-05 reemplazado por el resumen de cierre; F1-06 (leer con `entries.ts`, ocultar Reviews y TrustBadges vacíos, medir sabiendo que staging y producción son builds distintos); F1-08 (slug = id, campo `seo`); F1-09 (`getAreas`); F1-12 (campo `image`); F1-13 (`areaServed` sale de la colección); F1-14 (`isProduction`, y los e2e no mandan datos reales); F1-16 (cómo se confirma cada dato y borrar las reseñas de muestra). Por qué: las áreas dejaron `business.ts` y cada corrida compila para un solo entorno. Roadmap F1-05 con sus AC tildados; plan §11 y Anexo A, ADR-0005 y ADR-0011 actualizados.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2027-01-01 | F1-06  | **Home lista, sin motion**, aprobada por el desarrollador. Cambios en prompts: F1-06 reemplazado por el resumen de cierre; F1-07 (archivos del hero, dos líneas base y comparar con la misma herramienta); F1-08 (link en `ServiceCard` y sumar su página a `lighthouserc.json`); F1-09 (reusar `AreaMap` y `ServiceArea`, sumar `/contact/` a `lighthouserc.json`); F1-11 (la línea del proceso hoy es CSS); F1-12 (proporciones finales, archivos a reemplazar y volver a medir el LCP); F1-15 (pruebas manuales de la home); F1-16 (`copy-review.md` y motivos de `business.ts`); F2-05 (`Testimonials` ya existe). Por qué: las páginas de servicios todavía no existen, los pilares del plan no están confirmados y la línea base depende de la imagen. Dependencia nueva: `@lhci/cli` 0.18.0. Roadmap F1-06 con sus AC tildados; plan §5.2, §10.3, §11.1 y Anexo A, y `CLAUDE.md`, actualizados.                                                                                                                                                                                                                                                                                                                                                   |
| 2027-01-01 | F1-07  | **Utilidades de scroll e intro del hero listas**, con la animación aprobada por el desarrollador. Un AC quedó con salvedad aceptada: en el trace de DevTools MCP el LCP dio ~160 ms más que `main` (el límite era 100), porque la home está al borde de una carrera del primer frame que ya existía; con `pnpm lhci` no cambia (1.485 ms) y comparando igual con igual cuesta 0–60 ms. Cambios en prompts: F1-07 reemplazado por el resumen de cierre; F1-08 (la intro y las transiciones, bytes antes del primer pintado, scripts procesados por Astro); F1-10 (la bandera `visited` en la política); F1-11 (usar `.wipe-in` y `.reveal-up`, investigar el primer layout de la home, axe a medio revelar); F1-12 (volver a medir la tabla de la intro con la foto real); F1-14 (nada más en el navegador y la bandera fuera de los eventos); F1-15 (pruebas manuales de la intro). Por qué: el script quedó procesado por Astro y no `is:inline`, el sitio ahora guarda una bandera en `sessionStorage`, y la causa de fondo del LCP (un primer layout de ~550 ms con CPU 4×) no es de esta tarea. Roadmap F1-07 con sus AC tildados y F1-11 con un AC nuevo; plan §4.5 y §8.3, spec 001 (nota de privacidad), `budgets.md` y `CLAUDE.md` actualizados. |
| 2027-01-02 | F1-08  | **Páginas de servicios y transiciones listas**, aprobadas por el desarrollador en la vista previa. Un AC quedó con salvedad aceptada: la morph se vio en Chrome real, pero falta verla en Safari real (el WebKit de Playwright en Windows no la dibuja); pasa a F1-15. Cambios en prompts: F1-08 reemplazado por el resumen de cierre; F1-09 (`PageHeader`, breadcrumbs y su JSON-LD, links a los servicios); F1-10 (`PageHeader`); F1-11 (las imágenes de las tarjetas están en `ServiceImage.astro`, no agrandar el chunk de las transiciones, TBT cerca del límite); F1-12 (el respaldo de las imágenes está en `service-image.ts`, medir también la página de servicio); F1-13 (el nodo del negocio y su `@id`, qué zonas salen); F1-15 (Safari real y otras pruebas manuales); F1-16 (confirmar zonas las suma al JSON-LD). Por qué: hay piezas nuevas para reusar y pruebas que solo se pueden hacer a mano. Dependencia nueva: `schema-dts` 2.1.0 (solo tipos). Roadmap F1-08 con sus AC tildados; plan §4.5 y §10.3, `budgets.md`, `copy-review.md` y `CLAUDE.md` actualizados.                                                                                                                                                                  |
