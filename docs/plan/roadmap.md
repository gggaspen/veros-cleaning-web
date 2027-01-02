# Roadmap: Vero's Cleaning web

> Extraído de `docs/plan/plan.md` §12 en F0-02 (2026-12-20). **Fuente de verdad de las tareas**: IDs, sesiones, SDD y criterios de aceptación (AC).
> Los prompts por sesión, el estado y el registro de cambios están en [`session-prompts.md`](session-prompts.md). Qué modelo y effort usar: [`model-guide.md`](model-guide.md).
> `/close-task <ID>` tilda los AC cumplidos acá.

**Formato de cada tarea:** ID · nombre · sesiones de Claude Code · **SDD sí o no** (y por qué) · criterios de aceptación verificables. Cada sesión termina con un PR verde.

### Fase 0: Fundaciones (≈ 4 sesiones)

#### F0-01 · Cuentas y repo (≈ 0.25 sesión, manual con checklist)

**SDD: no** (configuración guiada por checklist). Es la parte de F0-01 que la demo necesita.

- [x] Passkey o 2FA en GitHub y Cloudflare; recuperación guardada (2026-12-19, declarado por el usuario)
- [x] Repo `gggaspen/veros-cleaning-web` creado (2026-12-19; público desde F0-03, 2026-12-21)
- [x] Branch protection en `main`: PR obligatorio y sin force-push (F0-03, 2026-12-21: el plan Free no la permite en repos privados y el usuario hizo el repo público)

#### F0-01b · Dominio, DNS y email entrante (≈ 0.25 sesión, manual) — ⏸ diferida hasta que Vero apruebe la demo

**SDD: no.** Se hace antes de F1-16 (lanzamiento). Pasos y valores ya verificados en el prompt F0-01b de `session-prompts.md`.

- [ ] `.ca` (titular que cumpla los CPR de CIRA) registrado en Cloudflare Registrar con auto-renew y lock. `.com` opcional, con un nombre distinto: `veroscleaning.com` no está disponible
- [ ] DNSSEC activo y validado en DNSViz; CAA publicado
- [ ] Email Routing: `hello@<dominio>` reenvía a la casilla de prueba y un email de prueba llega
- [ ] DMARC `p=none` con `rua`, y SPF publicado
- [ ] Hardening de zona de §7.3 que depende del dominio (Always HTTPS, TLS mínimo, WAF, `www` → apex) y staging pasa de `workers.dev` a `staging.<dominio>`

#### F0-02 · Scaffold y harness de Claude Code (1 sesión) — ✅ 2026-12-20

**SDD: no** (setup estándar; las decisiones ya están en los ADRs).

- [x] Astro 7.5, TS estricto, Tailwind 4.3, pnpm 12 con `pnpm-workspace.yaml` (§11.4), `.nvmrc` 26 y `packageManager` fijado
- [x] ESLint 10, `eslint-plugin-astro`, Prettier 3, Vitest 5 y Playwright 1.66 configurados, cada uno con un test de ejemplo
- [x] `pnpm build`, `check`, `lint`, `test` y `test:e2e` en verde
- [x] `CLAUDE.md` (§11.2), `.claude/settings.json` y los 3 hooks funcionando:
  - editar un `.ts` mal formateado lo formatea;
  - intentar editar `.env` queda bloqueado;
  - romper un tipo hace que el Stop hook lo reporte.
- [x] Lefthook: pre-commit con gitleaks y lint-staged
- [x] `docs/adr/` con los ADR-001 a 010 de §2, `docs/plan/roadmap.md` con este roadmap y `specs/_template/`

#### F0-03 · CI/CD y entornos (1 sesión) — ✅ 2026-12-22

**SDD: no** (pipeline estándar; el riesgo se cubre con permisos mínimos y pinning).

- [x] `ci.yml`, `deploy.yml`, `scheduled.yml` y `dependabot.yml` según §11.7, con acciones fijadas por SHA y `permissions` mínimos (PR #1)
- [x] Un PR muestra los checks requeridos y la URL de preview (`quality` y `security` requeridos; URL comentada en #1, #4 y #5)
- [x] Merge a `main` despliega a staging/demo (`*.workers.dev` hasta F0-01b; después `staging.<dominio>`) detrás de Cloudflare Access o, si no es posible, no listado y con `noindex` (Access y `noindex`; el deploy falla si una visita anónima no va al login de Access)
- [x] Production solo se dispara con tag o dispatch y requiere `check:placeholders --strict` (`deploy.yml` y environment `production` limitado a `main` y tags `v*`; Workers Builds, que salteaba esto, quedó desconectado: ADR-0011)
- [x] Rollback probado: volver a la versión anterior en menos de 2 minutos, documentado en `docs/runbook/incident.md` (9 segundos por CLI en staging, 2026-12-23 00:19 UTC; `docs/runbook/log.md`)

#### F0-04 · Línea base de seguridad (1.5 sesiones)

**SDD: sí.** Es la superficie de seguridad del proyecto. Hay una decisión no trivial (meta CSP de Astro + header sin conflicto), un threat model y tests. Spec: `specs/001-security-baseline/`.

- [x] Spec aprobada, con la estrategia CSP validada en Chrome, Safari y Firefox (F0-04a, 2026-12-22: `specs/001-security-baseline/spec.md` aprobada; validada en Chromium 161, WebKit 27.2 y Firefox 162)
- [x] `public/_headers` según §7.2 y `security.csp` de Astro activo (PR #8)
- [x] Test e2e que verifica cada header en preview y staging, y **0 violaciones de CSP** en consola (`check:headers` en cada deploy; CSP en Chromium, WebKit y Firefox)
- [x] Test de iframe: una página externa no puede embeber el sitio (`tests/remote/frame.spec.ts` contra cada preview)
- [x] Hardening de la zona (§7.3) aplicado y registrado en `docs/runbook/cloudflare-settings.md`. **En la fase demo** se aplica lo que no necesita zona (headers, CSP, Worker); lo de zona queda como pendiente en F0-01b (H1–H8 cerrados el 2026-12-31; Z1–Z14 esperan el dominio)
- [x] MDN HTTP Observatory da A+ en staging/demo (2026-12-31: A+, 145 puntos; staging está detrás de Access: se mide con el escáner oficial corrido en local a través de Access, spec 001 FR-10); `security.txt` publicado (el contacto es el reporte privado de vulnerabilidades del repo en GitHub, sin placeholder: spec 001 FR-6)

### Fase 1: MVP estático lanzable (≈ 16 sesiones)

#### F1-01 · Design tokens, estilos base y tipografías (1 sesión)

**SDD: no** (implementación directa de §4 y §6.1).

- [x] `tokens.css` según §6.1; el script anti-hex pasa
- [x] Manrope e Instrument Serif self-hosteadas, declaradas en `src/styles/fonts.css` (sin la Fonts API: rompe AC-4 de la spec 001): ≤ 2 archivos precargados, ≤ 90 KB y fallback con métricas ajustadas
- [x] Test unitario de pares de contraste en verde
- [x] Página `/dev/styleguide` (excluida del build de staging y producción; se ve en `pnpm dev` y en la preview de cada PR) con colores, tipos, botones y estados de foco

#### F1-02 · Logo en SVG, favicons y OG base (1 sesión)

**SDD: no**.

- [x] Remolino recreado en SVG con simetría rotacional de 8 aspas, como `<symbol>` reutilizable; logotipo completo ≤ 6 KB optimizado
- [x] Comparación lado a lado con el JPG original aprobada por vos y por Vero (2026-12-31)
- [x] `favicon.svg`, `apple-touch-icon.png`, `site.webmanifest` y plantilla OG 1200×630
- [x] Tagline marcado como PLACEHOLDER hasta confirmar el texto completo (resuelto el 2026-12-31: Vero delegó la redacción y quedó "Advanced Cleaning and Sanitization")

#### F1-03 · Layout: BaseLayout, SeoHead, Header, MobileNav, Footer (1.5 sesiones)

**SDD: no**.

- [x] `src/config/placeholders.ts` (`P()`) y `business.ts` (Anexo A) creados; Header y Footer los consumen
- [x] Recorrido completo con teclado: skip link, nav, menú mobile (foco atrapado, Escape, retorno del foco)
- [x] El header compacto no genera CLS; el frosted glass tiene fallback sólido
- [x] axe: 0 violaciones con el menú abierto y cerrado
- [x] `SeoHead` recibe title, description, canonical, OG y JSON-LD por props

#### F1-04 · Sistema de contacto: business config, ContactSheet, StickyActionBar, mensajes precargados (1.5 sesiones)

**SDD: no** (la lógica es chica y determinística; se cubre con tests unitarios).

- [x] Usa `business.ts` (creado en F1-03) con datos de muestra (teléfono `+1 604-555-0123`, del rango 555-01XX reservado para ficción)
- [x] Tests unitarios de `tel:`, `sms:` (iOS y Android), `wa.me` y `mailto` con encoding correcto y mensaje según la página
- [x] E2E en viewport mobile: llamar o escribir a 1 toque desde cualquier página; WhatsApp o email a 2 toques
- [x] Desktop: número visible con botón "Copy" y toast accesible (`aria-live`)
- [x] El email no aparece en `dist/` (test); se arma al hacer clic
- [x] Atributos `data-event` listos para analytics (F1-14)

#### F1-05 · Modelo de contenido y guard de placeholders (1 sesión)

**SDD: no** (esquemas simples; el guard es un script con tests).

- [x] Colecciones `services`, `areas`, `faqs` y `testimonials` con esquemas Zod (los testimonios llevan `verified: boolean` y `source`)
- [x] 6 servicios, 7 áreas y 6 FAQs de muestra, todos marcados PLACEHOLDER
- [x] `pnpm check:placeholders` lista archivo, campo y valor; `--strict` sale con 1 si hay alguno
- [x] En el build de producción, los testimonios no verificados no se renderizan (test)
- [x] `DevPlaceholderBadge` visible en dev y preview

#### F1-06 · Home: estructura y contenido, sin motion (1.5 sesiones)

**SDD: no**.

- [x] Todas las secciones de §5.2 con copy en inglés canadiense (borrador de Claude, marcado para revisar en `docs/content/copy-review.md`)
- [x] Imagen hero con `fetchpriority="high"` y precarga; el resto lazy
- [x] Lighthouse mobile: Perf ≥ 95, A11y 100, SEO 100 (es la **línea base** de LCP para F1-07)
- [x] Un solo H1, landmarks correctos y jerarquía de títulos válida

#### F1-07 · Sistema de motion y Swirl Reveal en el hero (1.5 sesiones)

**SDD: no.** Es trabajo visual. El riesgo es de performance y se controla con presupuesto y AC medibles, no con una spec.

- [x] `motion.css` (creado en F1-01) con utilidades (`.reveal-up`, `.wipe-in`), todas dentro de `@supports` y reduced-motion
- [x] Swirl Reveal ≤ 1.1 s, solo `transform` y `opacity` sobre la capa de aspas; se muestra una vez por sesión; se saltea con reduced-motion o `Save-Data`. Decidido en la tarea: corre solo si la home es la primera página de la visita, y se saltea si la foto ya está en pantalla
- [x] **El LCP no empeora más de 100 ms respecto de la línea base de F1-06**: el trace de Chrome DevTools MCP muestra el LCP en la imagen pintada en el primer frame. **Con salvedad, aceptada por el desarrollador el 2027-01-01:** con `pnpm lhci` no cambia (1.485 ms) y el LCP sigue siendo la imagen, pero en el trace de DevTools MCP el build final dio ~160 ms más que `main`. La home está al borde de una carrera del primer frame que ya existía: comparando igual con igual la intro cuesta 0–60 ms, y la foto entra en el primer frame solo en uno de los dos resultados, también en `main` (`docs/quality/budgets.md`). La causa de fondo pasa a F1-11
- [x] Sin long tasks > 50 ms atribuibles al hero (trace con CPU 4×)
- [x] El e2e con `reducedMotion: 'reduce'` encuentra el hero en su estado final, sin animaciones activas
- [x] JS agregado ≤ 1 KB (519 B)

#### F1-08 · Páginas de servicios, índice y detalle, con view transitions (1.5 sesiones)

**SDD: no**.

- [x] 6 páginas generadas desde la colección con la plantilla de §5.3
- [x] JSON-LD `Service` y `BreadcrumbList` válidos (validador de schema.org)
- [x] Mensaje precargado con el nombre del servicio (e2e)
- [x] Morph tarjeta → hero en Chrome y Safari; navegación normal sin errores en navegadores sin soporte. **Con salvedad, aceptada por el desarrollador el 2027-01-02:** se vio en Chrome real, pero **no en Safari real**, y el WebKit de Playwright en Windows no dibuja la animación. La prueba pasa a F1-15

#### F1-09 · About, Service Areas, Contact y 404 (1 sesión)

**SDD: no**.

- [ ] Contenido de muestra marcado PLACEHOLDER
- [ ] Mapa SVG estilizado con lista accesible equivalente (sin Google Maps embebido)
- [ ] `/contact` con todos los canales, horarios y tiempo de respuesta
- [ ] 404 útil, con links a servicios y contacto

#### F1-10 · Política de privacidad y legales (0.5 sesión)

**SDD: no** (contenido; la validación es una revisión humana).

- [ ] `/privacy` cubre todos los puntos de §8.4, incluidos proveedores, países y retención
- [ ] Link en el footer y © con la razón social (PLACEHOLDER)
- [ ] Revisado por vos, y si es posible por un profesional, antes de F1-16

#### F1-11 · Microinteracciones y efectos de scroll (1 sesión)

**SDD: no**.

- [ ] Squeegee wipe, remolino del header, glint de CTAs y línea de proceso (§4.5)
- [ ] Todo dentro de `@supports` y con reduced-motion; sin propiedades que disparen layout (lint o review del subagente `perf-reviewer`)
- [ ] TBT ≤ 150 ms; INP en interacciones de prueba < 100 ms (trace)
- [ ] Primer layout de la home (~550 ms con CPU 4×, encontrado en F1-07): causa anotada en `docs/quality/budgets.md` y acortado si se puede sin cambiar el diseño
- [ ] QA visual en Chrome, Safari (iOS) y Firefox

#### F1-12 · Imágenes con IA: generación, curaduría y optimización (1 sesión más tu tiempo de curaduría)

**SDD: no**.

- [ ] `docs/design/imagery.md` con la guía de §4.6 y los prompts base
- [ ] Hero, 6 servicios, showcase y OG generados, aprobados y registrados en `images.manifest.json`
- [ ] Hero ≤ 120 KB AVIF en desktop y ≤ 60 KB en mobile; todas con `sizes` y alt descriptivo
- [ ] Ninguna imagen muestra "equipo" ni un "antes/después" falso (checklist)

#### F1-13 · SEO técnico local (1 sesión)

**SDD: no**.

- [ ] Title y description únicos (test que recorre `dist/`); canonical; OG por página
- [ ] `HomeAndConstructionBusiness`, `WebSite`, `Service` y `BreadcrumbList` válidos en el Rich Results Test
- [ ] El sitemap incluye todas las páginas indexables; `robots.txt` correcto; `noindex` solo en preview y staging
- [ ] Lighthouse SEO 100

#### F1-14 · Analytics sin cookies y eventos de conversión (0.5 sesión)

**SDD: no** (integración chica; el riesgo de privacidad está acotado por el ADR-006).

- [ ] Umami y el snippet manual de Cloudflare Web Analytics; CSP actualizada con un test
- [ ] Los eventos de §9.4 se disparan (e2e que intercepta el request)
- [ ] `context.cookies()` vacío y sin `localStorage` de tracking (e2e)
- [ ] `/privacy` actualizada con los proveedores

#### F1-15 · QA integral previa al lanzamiento (1 sesión)

**SDD: no**.

- [ ] Pasada manual de accesibilidad: teclado, NVDA y VoiceOver en iOS; hallazgos corregidos
- [ ] Prueba en un Android de gama media real: LCP y fluidez del hero
- [ ] Morph tarjeta → hero vista en Safari real (pendiente de F1-08), o transición apagada en Safari si falla
- [ ] Checklist de seguridad §7.4 completo
- [ ] Subagentes `security-reviewer`, `a11y-reviewer` y `perf-reviewer` sin hallazgos bloqueantes
- [ ] Revisión de copy y contenido por vos y por Vero

#### F1-16 · Datos reales y lanzamiento (1 sesión más el tiempo de Vero)

**SDD: no** (checklist operativo).

- [ ] **Demo aprobada por Vero** y **F0-01b completada** (dominio, DNS, email, hardening de zona)
- [ ] **Todos los placeholders reemplazados**: `check:placeholders --strict` en verde
- [ ] Deploy a producción, `www` → apex y HSTS en rampa
- [ ] Search Console y Bing con el sitemap enviado; Google Business Profile linkeado con UTM
- [ ] UptimeRobot (o equivalente) monitoreando la home y el certificado; alertas a tu email
- [ ] Email Routing apuntando al email real de Vero
- [ ] Primer reporte "baseline" en `reports/`

### Fase 2: Conversión y confianza (≈ 9 sesiones, cuando Vero lo pida)

| ID    | Tarea                                                                                                                                                                                            | Sesiones | SDD                    | Por qué y AC clave                                                                                                                                  |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| F2-01 | Spec del pipeline de cotización: campos, UX, threat model, decisión Resend o Cloudflare Email Service                                                                                            | 1        | **Sí**                 | Datos personales, integración externa y riesgo de abuso. AC: spec aprobada con AC Given/When/Then y tests de abuso (§10.2)                          |
| F2-02 | UI del formulario: progresiva (funciona sin JS), validación accesible, estados, Turnstile                                                                                                        | 1.5      | **Sí** (sigue la spec) | Labels visibles, errores con `aria-describedby`, resumen con foco; axe 0; LHCI dentro del presupuesto con Turnstile cargado de forma diferida       |
| F2-03 | Backend: Astro Action en el Worker (adapter `@astrojs/cloudflare` 15), Zod, siteverify, honeypot, time-trap, rate limit (WAF y app), Resend, headers desde middleware, logs sin datos personales | 2        | **Sí**                 | Pasan todos los tests de abuso; el email llega con `reply_to` correcto; los logs no tienen datos personales (test); los secretos están en el Worker |
| F2-04 | Autenticación del email: DKIM de Resend, SPF alineado, DMARC → `quarantine` → `reject`                                                                                                           | 0.5      | No                     | Checklist: mail-tester 10/10 y reportes DMARC limpios durante 2 semanas antes de endurecer                                                          |
| F2-05 | Reseñas reales: curadas desde Google con link a la fuente, y QR/link para pedir reseñas                                                                                                          | 0.5      | No                     | Solo `verified: true` con `source` URL; sin API de Places (costo y ToS)                                                                             |
| F2-06 | Galería antes/después con fotos reales y consentimiento escrito; componente `BeforeAfter` accesible                                                                                              | 1        | No                     | Slider operable con teclado y lector; consentimiento archivado (fuera del repo)                                                                     |
| F2-07 | Páginas por ciudad (3 a 5) con contenido propio                                                                                                                                                  | 1.5      | No                     | Cada página con ≥ 60 % de contenido único (revisión manual); enlazado interno; JSON-LD `areaServed`                                                 |
| F2-08 | Routing de leads: notificación SMS (ej. Twilio) o integración con el software que use Vero                                                                                                       | 1        | **Sí**                 | Integración externa con datos personales y costos variables                                                                                         |

### Fase 3: Extensiones bajo demanda

| ID    | Tarea                            | SDD                  | Notas                                                                                                                                                                                                                                    |
| ----- | -------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F3-01 | CMS headless para que Vero edite | **Sí**               | Preferir **Keystatic** (git-based: cada edición es un commit que pasa por CI y deploy; sin base de datos) con `/keystatic` detrás de **Cloudflare Access**. Si se necesitan roles o medios pesados: Payload con Postgres en **Railway**. |
| F3-02 | Multilenguaje (ej. `/es/`)       | **Sí**               | Rutas, `hreflang`, contenido por idioma y estrategia de traducción. La estructura ya está preparada (§5.1).                                                                                                                              |
| F3-03 | Reservas online                  | **Sí**               | Primero integrar el software que use Vero (Jobber, Housecall Pro, etc.), con impacto en CSP e iframes. Custom solo si no hay alternativa (Railway con Postgres).                                                                         |
| F3-04 | Pagos y depósitos                | **Sí**               | Vía la plataforma de reservas (Stripe adentro). Nunca procesar tarjetas propias.                                                                                                                                                         |
| F3-05 | Blog o consejos                  | No                   | Colección `posts`, RSS y schema `Article`.                                                                                                                                                                                               |
| F3-06 | Careers                          | **Sí** si recibe CVs | Los adjuntos son datos sensibles: almacenamiento, retención y escaneo. Sin adjuntos: No.                                                                                                                                                 |
| F3-07 | Área de clientes                 | **Sí**               | Preferir el portal del software de gestión. Una app propia solo con un caso fuerte.                                                                                                                                                      |

**Hito intermedio: Demo para Vero.** Se alcanza al terminar F1-12 (con F1-13 y F1-14 opcionales) y desplegar a staging/demo. No requiere dominio ni datos reales. Después vienen la aprobación de Vero, F0-01b, F1-15 y F1-16.

**Estimación:** con 2 o 3 sesiones por semana, el MVP queda listo en staging en unas **6 a 8 semanas**. El lanzamiento depende de cuándo lleguen los datos reales.
