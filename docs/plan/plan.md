# Plan: sitio web de Vero's Cleaning (Langley, BC)

**Fecha:** 2026-12-19 · **Estado:** v1 vigente. Desde F0-02 (2026-12-20) vive en el repo como `docs/plan/plan.md`; el roadmap (§12) está en `docs/plan/roadmap.md`.
**Fuentes verificadas:** versiones, compatibilidad y precios consultados el 2026-12-19 (Anexo B).
**Convención:** `PLACEHOLDER` marca un dato del negocio que falta confirmar. Ningún placeholder puede llegar a producción, y un check de CI lo bloquea.

---

## 0. Supuestos y decisiones tomadas por falta de datos

| Tema                                                                                                       | Lo que dijiste                                                                 | Qué hago con eso                                                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nombre                                                                                                     | `Vero's Cleaning`                                                              | Es el nombre comercial. La razón social queda como placeholder.                                                                                                                                                                                                                                |
| Logo                                                                                                       | Solo el JPG de Instagram, recortado                                            | Lo recreo en SVG (ver F1-02). El tagline se lee cortado ("…VANCE CLEANING AND SANITIZA…"), y Vero no recuerda el texto: se completó como **"Advanced Cleaning and Sanitization"** (2026-12-31).                                                                                                |
| Datos del negocio (años, equipo, diferenciales, credenciales, servicios, áreas, contacto, horarios, redes) | "Lo definimos después, rellená"                                                | Uso datos de muestra en `src/config/business.ts` y en las colecciones de contenido, marcados con `P()`. El build de producción **falla** si queda alguno.                                                                                                                                      |
| Reseñas y credenciales                                                                                     | Ídem                                                                           | En preview muestro ejemplos. En producción solo se renderizan las marcadas `verified: true`. No se inventan.                                                                                                                                                                                   |
| Precios                                                                                                    | No se muestran                                                                 | No hay precios ni calculadora.                                                                                                                                                                                                                                                                 |
| Cotización y leads                                                                                         | "Por ahora a ningún lado"                                                      | El **MVP es 100 % estático**: el contacto es directo por llamada, SMS, WhatsApp o email, sin backend. El formulario de cotización pasa a la Fase 2, con SDD.                                                                                                                                   |
| Local físico                                                                                               | Probablemente no                                                               | Lo trato como service-area business: sin dirección pública en el sitio ni en Google Business Profile.                                                                                                                                                                                          |
| **Objetivo del MVP (2026-12-19)**                                                                          | Que sea una **demo** para presentarle al cliente, mientras no hay datos reales | El MVP se aloja en `*.workers.dev`, con `noindex` y acceso protegido, **sin dominio propio**. Dominio, DNS, email y lanzamiento pasan a F0-01b y F1-16, después de que Vero apruebe la demo.                                                                                                   |
| Dominio                                                                                                    | "Por ahora no importa"                                                         | **Diferido** hasta que Vero apruebe la demo (F0-01b). `.ca` principal; `veroscleaning.ca` figura libre (NXDOMAIN, 2026-12-19) y cuesta USD 9.19/año en Cloudflare. `veroscleaning.com` **no está disponible** (en redemption period, de un tercero): el `.com` queda opcional con otro nombre. |
| Email                                                                                                      | Uno "random" para probar                                                       | Diferido junto con el dominio (F0-01b). Cloudflare Email Routing reenvía `hello@<dominio>` a una casilla de prueba; se cambia el destino cuando ella confirme el suyo.                                                                                                                         |
| Cuentas                                                                                                    | Todo en tu cuenta                                                              | Sí, con una excepción legal: el **titular (registrant) del `.ca`** tiene que cumplir los Canadian Presence Requirements de CIRA. Ver §7.                                                                                                                                                       |
| Presupuesto y fee                                                                                          | Sin definir                                                                    | Apunto a menos de CAD 5/mes en el MVP (§14). Propongo una estructura de acuerdo de mantenimiento (§13).                                                                                                                                                                                        |
| Fotos                                                                                                      | Generadas con IA                                                               | Hay reglas para no caer en publicidad engañosa (§4.6).                                                                                                                                                                                                                                         |
| CMS                                                                                                        | Lo administrás vos                                                             | Sin CMS. El contenido vive en el repo con esquemas tipados y queda listo para migrar a un CMS en la Fase 3.                                                                                                                                                                                    |
| Marketing, CASL, cookies                                                                                   | No hace falta                                                                  | Analytics sin cookies, sin banner y sin emails comerciales.                                                                                                                                                                                                                                    |
| Features futuras                                                                                           | Nada específico                                                                | Roadmap de extensiones bajo demanda (Fase 3).                                                                                                                                                                                                                                                  |

---

## 1. Resumen ejecutivo

**Qué construimos.** Un sitio de marketing premium para Vero's Cleaning. Su trabajo es convertir visitas en contactos: llamada o SMS en **1 toque** desde cualquier página en mobile, WhatsApp o email en 2 toques. La estética sale del logo: un remolino de aspas en navy, azul y gris plata. Se traduce en "aire limpio": mucho blanco, luz fría y precisión tipográfica.

Hay un momento "wow" de marca (el _Swirl Reveal_ del hero) y microinteracciones nativas de CSS que corren fuera del hilo principal.

**Cómo.**

- **Stack:** Astro 7 en modo SSG, TypeScript estricto, Tailwind CSS 4 con tokens, y animaciones CSS nativas (scroll-driven animations y View Transitions) más Motion _mini_ para las pocas secuencias con JS.
- **Hosting:** Cloudflare Workers con _static assets_, detrás del WAF de Cloudflare. **Railway queda reservado** para cuando haga falta estado: CMS con base de datos, reservas o analytics self-hosted.

**Por qué es seguro.** En el MVP no hay servidor, base de datos, formulario, panel de admin ni cookies. La superficie de ataque se reduce a:

- las cuentas (GitHub, Cloudflare, registrar), que se protegen con passkeys y tokens acotados;
- la cadena de suministro de npm, que se protege con pnpm 12, cuarentena de versiones nuevas y scripts de instalación bloqueados;
- los headers, con CSP estricta y HSTS.

El backend aparece recién en la Fase 2, con spec y threat model propios.

**Cuánto cuesta.** El MVP sale alrededor de **USD 20 por año** (los dos dominios). Todo lo demás entra en planes gratuitos con margen amplio (§14).

**Cuánto lleva.** Unas **20 sesiones de Claude Code** hasta el MVP lanzable: Fase 0 (4) más Fase 1 (16). La Fase 2 (formulario, reseñas, galería, páginas por ciudad) son unas 9 sesiones más.

**El bloqueante real para lanzar** no es técnico: son los datos reales del negocio. El sitio puede estar terminado en staging con datos de muestra, pero producción no se publica hasta reemplazarlos (tarea F1-16).

---

## 2. Decisión de stack

### 2.1 Framework frontend

| Criterio                                | **Astro 7 (SSG)** ✅                                    | Angular 21 con SSG/prerender                                                 | Next.js (App Router, export estático) |
| --------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------- |
| JS enviado por defecto                  | 0 KB. Las islas son opt-in.                             | Runtime de Angular más hidratación (se puede reducir, pero hay que pelearlo) | Runtime de React más hidratación      |
| Ajuste a un sitio de marketing estático | Es su caso de uso central                               | Pensado para apps                                                            | Pensado para apps y fullstack         |
| Contenido tipado                        | Content collections con Zod                             | A mano                                                                       | A mano o con librerías                |
| Imágenes                                | `astro:assets` (AVIF/WebP en build)                     | NgOptimizedImage (requiere loader o CDN)                                     | `next/image` (óptimo en Vercel)       |
| CSP con hashes                          | **Nativa** (`security.csp`, estable desde 6.0)          | Manual                                                                       | Manual o con middleware               |
| View Transitions                        | Nativas (cross-document) o ClientRouter                 | Router propio                                                                | Experimental                          |
| Hosting en Cloudflare                   | **Primera clase** (Cloudflare compró Astro en ene-2026) | Genérico                                                                     | Mejor en Vercel                       |
| Tu experiencia                          | Nueva, pero es HTML, TS y CSS sin magia                 | **Experto**                                                                  | Media                                 |

**ADR-001: Astro 7 en modo SSG.** El sitio es contenido más interacción liviana, y Astro está optimizado exactamente para eso. Cada página manda solo el JS que necesita (presupuesto ≤ 50 KB gz, objetivo 30). Trae CSP, fuentes, imágenes, i18n y colecciones de contenido sin dependencias extra. Angular sería la opción si esto fuera una app (área de clientes compleja), y no lo es. Si en la Fase 3 aparece un área de clientes rica, puede ser una app Angular separada en un subdominio.

_Consecuencia:_ la interactividad se escribe en TypeScript vanilla dentro de `<script>` procesados por Astro. Nada de frameworks de UI sin un ADR.

### 2.2 Hosting

| Criterio                                     | **Cloudflare Workers (static assets)** ✅         | Railway (contenedor con Caddy/Nginx)         | Cloudflare Pages                                                                                                |
| -------------------------------------------- | ------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Servidor que mantener o parchear             | Ninguno                                           | Imagen, runtime y servidor web               | Ninguno                                                                                                         |
| Costo del MVP                                | **USD 0** (requests a assets gratis e ilimitados) | Plan Free con sleep o Hobby a USD 5/mes      | USD 0                                                                                                           |
| Latencia y LCP                               | Edge global con PoP en Vancouver                  | Una región más el CDN de Cloudflare adelante | Edge global                                                                                                     |
| Headers                                      | `_headers` (100 reglas)                           | Configuración del servidor                   | `_headers`                                                                                                      |
| Turnstile, WAF, rate limiting, Email Routing | En la misma plataforma                            | Igual necesitás Cloudflare adelante          | Ídem Workers                                                                                                    |
| Estado del producto                          | **Recomendado para proyectos nuevos**             | Excelente para backends con estado           | No está deprecado, pero Cloudflare recomienda Workers para lo nuevo; el adapter de Astro 15 ya no soporta Pages |

**ADR-002: Cloudflare Workers con static assets. Railway queda reservado para backends con estado.** Hay una razón fuerte para no usar el default de Railway: un sitio estático en el edge tiene menos superficie de ataque (cero procesos expuestos), mejor LCP, costo cero y vive en la misma plataforma donde ya están tu DNS, el WAF y Turnstile.

Railway entra cuando aparezca estado: un CMS con Postgres (Payload o Directus), un backend de reservas o Umami self-hosted. Para eso es mejor opción que Workers más D1 en cuanto a operación y backups.

_Salida:_ el output es HTML estático portable. Migrar a Railway o a cualquier host lleva horas, no días.

### 2.3 Otras decisiones (ADRs breves)

| ADR                     | Decisión                                                                                                                                                                                                                    | Alternativas descartadas y por qué                                                                                                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 003 Estilos             | **Tailwind CSS 4.3** con tokens en `@theme` (CSS-first) y CSS de componentes en `<style>` scoped                                                                                                                            | CSS-in-JS (runtime innecesario). Vanilla puro (más lento de iterar con Claude Code y menos consistente).                                                                                                                               |
| 004 Motion              | **CSS nativo primero**: scroll-driven animations, View Transitions, `@starting-style`, `linear()` easing. **Motion 15 `mini`** (3.2 KB) más `inView` (0.5 KB) solo para secuencias con JS. **Sin GSAP ni WebGL en el MVP.** | GSAP 3.15 es gratis y excelente, pero más pesado. Queda como plan B si aparece un timeline complejo. WebGL o Three.js no se justifican para el concepto. Lenis o smooth-scroll rompen expectativas de scroll y accesibilidad.          |
| 005 Contenido           | **Content collections** (Markdown/JSON con Zod) en el repo. **Sin CMS en el MVP.**                                                                                                                                          | CMS headless ahora: costo y superficie de ataque sin necesidad, porque el contenido lo administrás vos. Se evalúa en F3-01 con Keystatic (git-based) detrás de Cloudflare Access.                                                      |
| 006 Analytics           | **Umami Cloud Hobby** para tráfico y eventos de conversión (sin cookies, gratis con 1 sitio y 100K eventos/mes) más **Cloudflare Web Analytics** para Core Web Vitals de usuarios reales (sin cookies, gratis).             | GA4 necesita consentimiento y banner, y pesa. Plausible es muy bueno pero cuesta USD 9/mes. Cloudflare Web Analytics solo no alcanza porque no soporta eventos.                                                                        |
| 007 Email (Fase 2)      | **Resend** para transaccional (gratis hasta 3.000/mes y 100/día) con SPF, DKIM y DMARC alineados. **Cloudflare Email Routing** para recibir (`hello@` → inbox).                                                             | Cloudflare Email Service está en beta pública y en el plan Free solo envía a direcciones verificadas. Sirve para notificar a Vero sin API key, pero lo revisamos cuando salga GA. Postmark arranca en USD 15/mes. SES es más complejo. |
| 008 Paquetes            | **pnpm 12** con `minimumReleaseAge` de 3 días, `allowBuilds` explícito y `strictDepBuilds`. Lockfile commiteado, Dependabot con cooldown.                                                                                   | npm: no tiene cuarentena de versiones ni bloqueo de scripts por defecto. Bun: madurez del ecosistema y tu familiaridad.                                                                                                                |
| 009 Runtime             | **Node 26 LTS** (Active LTS desde el 28-oct-2026)                                                                                                                                                                           | Node 24 entró en mantenimiento.                                                                                                                                                                                                        |
| 010 Formulario (Fase 2) | **Astro Action** con render on-demand (adapter `@astrojs/cloudflare` 15) en el mismo Worker, más Turnstile, honeypot, time-trap, rate limit y Zod. **Sin guardar leads**: solo se envía el email.                           | API separada en Railway: otro servicio, otro deploy y más costo por un endpoint. Servicio de formularios SaaS: datos personales en un tercero más, CSP más amplia y costo.                                                             |

---

## 3. Arquitectura

```mermaid
flowchart LR
  V["Visitante (mobile / desktop)"]

  subgraph EDGE["Cloudflare (edge)"]
    DNS["DNS + DNSSEC + CAA"]
    SEC["WAF Free Managed Ruleset + 1 regla de rate limiting"]
    ASSETS["Worker · static assets: HTML / CSS / JS / AVIF + _headers"]
    ACT["Fase 2 · endpoint on-demand: Astro Action /_actions/quote"]
    TURN["Turnstile"]
    ER["Email Routing: hello@ → inbox"]
  end

  V -->|HTTPS| DNS --> SEC --> ASSETS
  SEC -.-> ACT
  V -.->|"tel: / sms: / wa.me (1 toque)"| PHONE[("Teléfono / WhatsApp de Vero")]
  V -.->|"eventos sin cookies"| UMAMI["Umami Cloud"]
  V -.->|"RUM Core Web Vitals"| CFWA["Cloudflare Web Analytics"]
  ACT -->|siteverify| TURN
  ACT -->|"API key (secret del Worker)"| RESEND["Resend"]
  RESEND --> INBOX[("Inbox de Vero")]
  ER --> INBOX

  subgraph GH["GitHub (repo público)"]
    REPO["main + PRs"] --> GHA["Actions: lint · typecheck · unit · e2e · axe · LHCI · scans"]
  end
  DEV["Vos + Claude Code"] --> REPO
  GHA -->|"deploy con token acotado"| ASSETS

  subgraph RW["Railway (Fase 3, opcional)"]
    CMSAPI["CMS / API de reservas"]
    PG[("Postgres + backups")]
    CMSAPI --- PG
  end
  ACT -.-> CMSAPI
```

**Entornos**

| Entorno            | Disparador                     | URL                                                                                                                                                                                                          | Notas                                                                                                                       |
| ------------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Preview            | Cada PR                        | URL de preview de la versión del Worker                                                                                                                                                                      | `X-Robots-Tag: noindex`; se permiten placeholders                                                                           |
| Staging / **Demo** | Merge a `main`                 | **Fase demo:** la URL `*.workers.dev` del Worker, con Cloudflare Access (gratis hasta 50 usuarios) o, si no se puede, una URL no listada con `noindex`. **Tras el dominio:** `staging.<dominio>` con Access. | Para que Vero revise y para la presentación; se permiten placeholders. En F0-03 se verifica si Access protege `workers.dev` |
| Producción         | Tag `v*` o `workflow_dispatch` | `<dominio>` y `www` → 301 al apex                                                                                                                                                                            | Requiere `check:placeholders --strict` en verde                                                                             |

**Flujo del formulario (Fase 2)**

```mermaid
sequenceDiagram
  autonumber
  actor C as Cliente
  participant B as Navegador
  participant T as Turnstile
  participant W as Worker (Astro Action)
  participant R as Resend
  participant I as Inbox de Vero
  C->>B: Completa el formulario
  B->>T: Challenge (invisible / managed)
  T-->>B: token
  B->>W: POST /_actions/quote (campos + token + honeypot + timestamp)
  W->>W: Rate limit · límite de tamaño · Zod · honeypot · time-trap
  W->>T: siteverify(token, IP)
  T-->>W: success / fail
  W->>R: send(to: Vero, reply_to: cliente, cuerpo escapado)
  R-->>W: 200 (id)
  W-->>B: 200 { ok } sin eco de datos
  B-->>C: Confirmación en pantalla y CTA para llamar/escribir
  R->>I: "New quote request — Deep cleaning — Willoughby"
```

---

## 4. Dirección de diseño

### 4.1 Concepto: "Fresh Air"

El logo es un **remolino**: aspas que giran y mueven aire. El concepto visual es _aire limpio que entra a una casa ordenada_:

- **Luz:** fondos blancos y off-white fríos, sombras suaves en capas, como luz natural de ventana. Sin gradientes chillones.
- **Orden:** grilla estricta, alineaciones exactas, mucho aire entre secciones, líneas de 1 px.
- **Vidrio limpio:** superficies traslúcidas (header y bottom sheet) con _frosted glass_ sutil, y brillos (_glints_) en los CTAs, como luz sobre un vidrio recién limpio.
- **Movimiento de aire:** el giro del remolino aparece **solo** en momentos de marca (hero, logo del header, loaders). El resto del motion es "deslizar y asentarse", nunca rebotar.

**Referencias de estilo (para inspiración, no para copiar):**

- páginas de producto de Apple, por el storytelling con scroll y la contención;
- Stripe, por las microinteracciones y la precisión;
- Linear, por la tipografía y el ritmo;
- hoteles boutique y marcas como Aesop, por la sobriedad premium y la fotografía luminosa.

### 4.2 Paleta (derivada del logo, contraste WCAG medido)

| Token                            | Hex                               | Uso                                                                           | Contraste medido                             |
| -------------------------------- | --------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------- |
| `ink-900`                        | `#13253B`                         | Navy del logo. Texto y títulos, fondo de bandas oscuras.                      | 15.5:1 sobre blanco                          |
| `ink-700`                        | `#2A3D55`                         | Títulos secundarios                                                           | —                                            |
| `muted`                          | `#4B5A6B`                         | Texto secundario                                                              | 7.1:1 sobre blanco · 6.6:1 sobre `surface-2` |
| `brand-500`                      | `#4A8FC6`                         | Azul del logo. Íconos, decoración, focus ring. **No sirve para texto chico.** | 3.5:1 (válido para UI y texto grande)        |
| `brand-600`                      | `#2563A6`                         | **CTA primario** y links                                                      | Blanco encima: 6.2:1                         |
| `brand-700`                      | `#1B4F86`                         | Hover y pressed                                                               | 8.4:1                                        |
| `sky-300`                        | `#7DB8E8`                         | Acentos sobre navy                                                            | 7.3:1 sobre `ink-900`                        |
| `silver-300`                     | `#B4BDC6`                         | Gris del logo. Bordes y decoración, **nunca texto**.                          | 1.9:1                                        |
| `silver-600`                     | `#8A96A3`                         | Bordes de inputs y controles, solo sobre `surface` (2.8:1 en `surface-2`)     | 3.0:1                                        |
| `fresh-300`                      | `#7DD3C0`                         | Acento "fresh", con mucha moderación (badges, highlights)                     | Navy encima: 8.8:1                           |
| `success-700`                    | `#0F7B6C`                         | Estados de éxito                                                              | 5.2:1                                        |
| `surface` / `surface-2` / `mist` | `#FFFFFF` / `#F5F8FB` / `#E8F1F9` | Fondos y secciones alternadas                                                 | Navy sobre `mist`: 13.6:1                    |

El MVP es solo en modo claro, porque la marca es "blanco limpio". Los tokens son semánticos, así que un modo oscuro futuro solo redefine variables.

### 4.3 Tipografía

- **Manrope (variable, 200–800, OFL)** para títulos, texto y UI. Es geométrica y limpia, y armoniza con la sans bold del logo.
- **Instrument Serif Italic (OFL)** como acento editorial en 1 o 2 palabras por título, por ejemplo: "A spotless home, _every single time_." Es el detalle que hace que se vea "premium" en vez de "template".
- Las fuentes se self-hostean y se declaran en `src/styles/fonts.css`, con los archivos en `src/assets/fonts/`. No se usa la Fonts API de Astro: escribe un `<style>` antes de la meta CSP y rompe AC-4 de la spec 001 (F1-01, 2026-12-31). Subset latin, `font-display: swap` y fallback con métricas ajustadas para CLS ≈ 0. Máximo 2 archivos precargados y ≤ 90 KB en total.
- La escala es fluida con `clamp()`, ratio 1.2 en mobile y 1.25 en desktop. El texto base va de 16 a 18 px con interlineado 1.6. Los títulos llevan tracking −0.02em.

### 4.4 Lenguaje de motion

| Principio                        | Regla                                                                                                                                                                                                                                                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rápido y aireado                 | `--ease-out-expo` `cubic-bezier(.16,1,.3,1)`. Duraciones: micro 120 ms · corta 200 ms · media 320 ms · larga 600 ms · firma ≤ 1.100 ms.                                                                                                                                                                         |
| Solo propiedades del compositor  | `transform`, `opacity`, `clip-path` y `filter` (este último con moderación). Nunca `width`, `height`, `top` ni `margin`.                                                                                                                                                                                        |
| Nada bloquea                     | Las animaciones nunca retrasan la interacción ni ocultan contenido sin JS.                                                                                                                                                                                                                                      |
| Mejora progresiva                | Todo efecto de scroll va dentro de `@supports (animation-timeline: view())`. Es Baseline _newly available_ (Firefox 159, oct-2026), así que los navegadores más viejos ven el contenido estático y completo. Se escribe con propiedades largas: el minificador rompe el atajo `animation` con timeline (F1-03). |
| `prefers-reduced-motion: reduce` | Sin desplazamientos ni rotaciones. Como máximo fundidos de ≤ 150 ms. El hero arranca en su estado final.                                                                                                                                                                                                        |
| Elementos LCP                    | **El H1 y la imagen hero nunca arrancan con `opacity: 0`.** Se pintan en el primer frame y solo se animan capas decorativas encima.                                                                                                                                                                             |
| Una firma, no veinte             | Un solo momento "wow" fuerte (el hero). El resto son microinteracciones discretas y consistentes.                                                                                                                                                                                                               |

### 4.5 Los momentos "wow" y su costo

| #   | Momento                                                                                                                                                             | Técnica                                                                                                                                                                                                                                                                                                                                                                                                                      | Costo de JS      | Riesgo para CWV y mitigación                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Swirl Reveal (hero):** las aspas del logo, gigantes, cubren la foto y en ~1 s giran y se abren desde el centro, "barriendo" la vista hacia un ambiente impecable. | SVG inline de aspas (≤ 3 KB) con keyframes CSS de `transform` y `opacity` sobre **una capa encima** de la imagen, que ya está pintada. Un script procesado por Astro la activa solo en la primera página de la visita, y solo si la foto todavía no está en pantalla (F1-07: un `is:inline` clásico frena el parser hasta que llega el CSS, y como módulo `async` no fue más rápido y exige mantener a mano su hash de CSP). | ~0.3 KB          | **LCP:** la imagen se pinta en el frame 1 bajo el overlay. Se mide con un trace. **Reduced motion y `Save-Data`:** sin intro. |
| 2   | **Squeegee wipe:** las imágenes de las secciones se revelan con un barrido diagonal, como un secador limpiando un vidrio.                                           | `clip-path: inset()` animado con `animation-timeline: view()`                                                                                                                                                                                                                                                                                                                                                                | 0                | Corre en el compositor. Sin soporte, la imagen se ve directo.                                                                 |
| 3   | **Remolino del header:** el ícono del logo gira suavemente según el progreso del scroll.                                                                            | `animation-timeline: scroll()`                                                                                                                                                                                                                                                                                                                                                                                               | 0                | Elemento chico, costo nulo.                                                                                                   |
| 4   | **Glint en CTAs:** un brillo diagonal cruza el botón en hover o focus. Al presionarlo, escala a 0.98.                                                               | Pseudo-elemento con `transform`                                                                                                                                                                                                                                                                                                                                                                                              | 0                | Ninguno                                                                                                                       |
| 5   | **Morph card → página:** la imagen de la tarjeta de servicio se transforma en el hero de la página del servicio.                                                    | View Transitions cross-document con `view-transition-name`                                                                                                                                                                                                                                                                                                                                                                   | 0                | Baseline desde dic-2026. Sin soporte, navegación normal.                                                                      |
| 6   | **Proceso que se dibuja:** la línea que une los pasos de "How it works" se traza con el scroll.                                                                     | `stroke-dashoffset` con `view()`                                                                                                                                                                                                                                                                                                                                                                                             | 0                | Ninguno                                                                                                                       |
| 7   | **Bottom sheet de contacto:** aparece con resorte suave.                                                                                                            | `<dialog>` nativo, `@starting-style` y `linear()`                                                                                                                                                                                                                                                                                                                                                                            | Lo de `<dialog>` | Foco y Escape nativos                                                                                                         |

**Excluido a propósito:** cursor custom, smooth-scroll o scroll-jacking, carruseles automáticos, parallax pesado en mobile, partículas o WebGL, video de fondo en el MVP y contadores de "estadísticas" (no hay datos reales).

**El conflicto entre muchas animaciones y la performance** se resuelve así: el efecto "invirtieron mucho" sale de la **calidad de ejecución** (tipografía, espaciado, fotografía y una firma fuerte), no de la cantidad de efectos. Todo lo que no corre en el compositor o pide JS tiene que justificarse dentro del presupuesto (§10.4).

### 4.6 Imágenes con IA: dirección y límites

**Dirección:** interiores de la costa oeste canadiense (madera clara, blanco, ventanales y verde de coníferas afuera), luz natural de mañana, gradación fría coherente con la paleta, composición ordenada con aire para texto, sin marcas visibles. Detalles: superficies brillando, toallas dobladas, cocina despejada.

**Límites**, porque la Competition Act de Canadá prohíbe las representaciones engañosas y porque arruinan la confianza:

- ❌ Nada de "nuestro equipo" generado con IA: ni personas presentadas como staff ni uniformes con el logo.
- ❌ Nada de "antes/después" generados. Esa sección (F2-07) solo usa fotos reales con consentimiento.
- ✅ Ambientes y detalles ilustrativos, que es lo que hace cualquier sitio con fotos de stock.
- ✅ Manos con guantes o productos, genéricos, sin afirmar que es "nuestro trabajo".

**Proceso:** las imágenes se generan a 2× (ya tenés Cloudinary conectado con generación de imágenes, o la herramienta que prefieras). Se curan, se guardan en `src/assets/images/` y se registran en `images.manifest.json` con `{ source: "ai", tool, prompt, date }`. Astro las convierte a AVIF y WebP en el build. El alt text es descriptivo y escrito a mano.

---

## 5. Arquitectura de información

### 5.1 Sitemap

```text
/                                   Home
/services/                          Índice de servicios
/services/regular-home-cleaning/    ─┐
/services/deep-cleaning/             │
/services/move-in-move-out/          │ PLACEHOLDER: lista típica del rubro,
/services/post-construction/         │ se confirma con Vero
/services/airbnb-turnover/           │
/services/office-cleaning/          ─┘
/service-areas/                     Área de servicio (lista + mapa SVG estilizado)
/about/                             Historia, valores, diferenciales (PLACEHOLDER)
/contact/                           Todos los canales, horarios, tiempo de respuesta
/privacy/                           Política de privacidad (PIPEDA / BC PIPA)
/404

Futuro (sin rutas creadas hasta su fase):
/reviews/  /gallery/  /areas/[city]/  /quote/  /blog/  /careers/  /book/  /es/...
```

Las URLs son estables, en minúsculas y con kebab-case. El inglés es el idioma por defecto **sin prefijo** (`prefixDefaultLocale: false`), así que agregar `/es/` en el futuro no rompe ninguna URL existente.

### 5.2 Home: secciones en orden

1. **Header** (sticky, se compacta con el scroll, frosted glass): logo con el remolino, nav (Services ▾, Areas, About, Contact), en desktop el teléfono visible y el CTA **"Get a free quote"**, que abre el ContactSheet.
2. **Hero con el Swirl Reveal:** H1 con acento serif, una línea de propuesta de valor, CTA primario "Get a free quote" y secundario "Call (604) 555-0123" (PLACEHOLDER), más una fila de confianza (seguro, WorkSafeBC, rating) **visible solo cuando esté verificada**.
3. **Services:** grilla de 6 tarjetas con imagen y una línea cada una, que llevan a la página del servicio (con morph).
4. **Why Vero's:** 4 motivos sobre la forma de trabajar (`business.valueProps`, PLACEHOLDER). Eco, pet-friendly, garantía y mismo equipo se suman solo si Vero los confirma (F1-06, `docs/content/copy-review.md`).
5. **How it works:** 3 pasos ("Reach out → We tailor a plan → Come home to clean") con la línea que se dibuja al hacer scroll.
6. **Showcase:** una tira de imágenes de ambientes. Más adelante, antes/después reales.
7. **Reviews:** se oculta hasta tener reseñas verificadas. Cuando las haya: 3 citas con link a Google.
8. **Service area:** mapa SVG estilizado del Lower Fraser Valley y chips de ciudades.
9. **FAQ:** acordeón (`<details>`), entre 5 y 7 preguntas.
10. **CTA final:** banda navy con el patrón de aspas ("Ready for a fresher home?") y los tres canales.
11. **Footer:** nombre, teléfono, email ofuscado, horarios, área, redes, links legales y ©.

### 5.3 Páginas de servicio (plantilla)

Breadcrumb, hero (título, resumen e imagen con morph), "What's included" y "Not included" en checklists, "Ideal for…", "How it works" (compartido), FAQ específica, CTA con **mensaje precargado que menciona el servicio** y servicios relacionados.

### 5.4 Flujo de conversión

```mermaid
flowchart TD
  A["Cualquier página"] --> B{"Mobile?"}
  B -->|Sí| C["Barra fija abajo: Call · Text · Quote"]
  C -->|"1 toque"| D["tel: → llamada"]
  C -->|"1 toque"| E["sms: con texto precargado según la página"]
  C -->|"1 toque"| F["ContactSheet"]
  F -->|"2.º toque"| G["WhatsApp wa.me con texto precargado"]
  F -->|"2.º toque"| H["Email (se arma al hacer clic, anti-scraping)"]
  F -->|"2.º toque"| I["Instagram / Facebook DM"]
  B -->|No| J["Header: teléfono visible + CTA 'Get a free quote'"]
  J --> F
  J -->|"en desktop"| K["Número con botón 'Copy' (tel: en desktop suele abrir apps raras)"]
  F -.->|"Fase 2"| L["Formulario de cotización (/quote o en el sheet)"]
```

- **Mensajes precargados contextuales:** por ejemplo, en `/services/deep-cleaning/` el SMS dice _"Hi Vero's Cleaning! I'd like a quote for Deep Cleaning. My area is: "_. Bajan la fricción y le dan contexto a Vero. La sintaxis es `sms:+1…?&body=…`, un solo link para los dos sistemas (F1-04): verificada en iOS real; en Android real falta la prueba (F1-15).
- **El tiempo de respuesta prometido** aparece junto a cada CTA (PLACEHOLDER: "We usually reply within 2 hours").
- Cada toque en un canal envía un evento a Umami (§9.3).

---

## 6. Inventario de componentes y design tokens

### 6.1 Tokens (`src/styles/tokens.css`)

Implementado en F1-01. `tokens.css` tiene el `@theme`, las duraciones están en `motion.css` y las fuentes, en `fonts.css`; `global.css` los importa. La paleta y la escala de Tailwind están anuladas, así que solo existen los valores propios.

```css
@theme static {
  --color-*: initial;
  --text-*: initial;

  /* Color: brand (derivado del logo) */
  --color-ink-900: #13253b;
  --color-ink-700: #2a3d55;
  --color-muted: #4b5a6b;
  --color-brand-500: #4a8fc6;
  --color-brand-600: #2563a6;
  --color-brand-700: #1b4f86;
  --color-sky-300: #7db8e8;
  --color-silver-300: #b4bdc6;
  --color-silver-600: #8a96a3;
  --color-fresh-300: #7dd3c0;
  --color-success-700: #0f7b6c;
  --color-surface: #ffffff;
  --color-surface-2: #f5f8fb;
  --color-mist: #e8f1f9;

  /* Tipografía (las fuentes y sus fallbacks con métricas ajustadas se declaran en fonts.css) */
  --font-sans:
    "Manrope", "Manrope Fallback", ui-sans-serif, system-ui, sans-serif;
  --font-accent:
    "Instrument Serif", "Instrument Serif Fallback", ui-serif, Georgia, serif;
  --text-step--1: clamp(0.875rem, 0.85rem + 0.1vw, 0.9375rem);
  --text-step-0: clamp(1rem, 0.96rem + 0.2vw, 1.125rem);
  --text-step-1: clamp(1.2rem, 1.13rem + 0.35vw, 1.4rem);
  --text-step-2: clamp(1.44rem, 1.32rem + 0.6vw, 1.75rem);
  --text-step-3: clamp(1.73rem, 1.53rem + 1vw, 2.2rem);
  --text-step-4: clamp(2.07rem, 1.75rem + 1.6vw, 2.75rem);
  --text-step-5: clamp(2.49rem, 1.98rem + 2.5vw, 3.45rem);
  --text-step-6: clamp(2.99rem, 2.2rem + 3.9vw, 4.3rem);

  /* Forma */
  --radius-sm: 0.5rem;
  --radius-md: 0.875rem;
  --radius-lg: 1.5rem;
  --radius-xl: 2rem;
  --shadow-soft:
    0 1px 2px rgb(19 37 59 / 0.04), 0 4px 12px rgb(19 37 59 / 0.06);
  --shadow-lift:
    0 2px 4px rgb(19 37 59 / 0.05), 0 12px 32px rgb(19 37 59 / 0.1);

  /* Motion */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out-soft: cubic-bezier(0.65, 0, 0.35, 1);
}

:root {
  --duration-micro: 120ms;
  --duration-short: 200ms;
  --duration-medium: 320ms;
  --duration-long: 600ms;
  --duration-signature: 1000ms;
  --container-max: 76rem;
  --gutter: clamp(1rem, 0.5rem + 2.5vw, 2rem);
  --section-space: clamp(4rem, 2.5rem + 6vw, 8rem);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-short: 0ms;
    --duration-medium: 0ms;
    --duration-long: 0ms;
    --duration-signature: 0ms;
  }
}
```

**Regla de lint:** no se permiten colores literales (`#…`, `rgb(`) fuera de `tokens.css`. Lo valida un script en CI.

**Test unitario:** los pares semánticos (texto/fondo) que declara `src/lib/design/contrast-pairs.ts` tienen que cumplir ≥ 4.5:1, o ≥ 3:1 en el caso de UI o texto grande.

### 6.2 Componentes

| Componente                                                             | Capa     | Fase             | Notas de accesibilidad y motion                                                                 |
| ---------------------------------------------------------------------- | -------- | ---------------- | ----------------------------------------------------------------------------------------------- |
| `BaseLayout`                                                           | layout   | F1               | `lang="en-CA"`, landmarks, skip link, slots de SEO                                              |
| `SeoHead`                                                              | layout   | F1               | title, description, canonical, OG/Twitter, JSON-LD                                              |
| `Header`                                                               | layout   | F1               | Sticky; se compacta con un scroll-timeline; frosted glass con fallback sólido                   |
| `MobileNav`                                                            | layout   | F1               | `<dialog>` modal, foco inicial, Escape, devuelve el foco                                        |
| `Footer`                                                               | layout   | F1               | NAP, horarios, redes, legales                                                                   |
| `StickyActionBar`                                                      | layout   | F1               | Solo mobile, 3 acciones, targets ≥ 48 px, respeta `safe-area-inset-bottom`                      |
| `ContactSheet`                                                         | layout   | F1               | `<dialog>`: bottom sheet en mobile y modal en desktop                                           |
| `Button` / `LinkButton`                                                | ui       | F1               | Variantes primary, secondary y ghost; glint; estado de foco visible (2 px `brand-500` + offset) |
| `Icon`                                                                 | ui       | F1               | SVG sprite, `aria-hidden` por defecto                                                           |
| `Picture`                                                              | ui       | F1               | Wrapper de `astro:assets`; `fetchpriority` en hero; `sizes` obligatorios                        |
| `Reveal` / utilidades de motion                                        | ui       | F1               | Clases `.reveal-up` y `.wipe-in` con `@supports` y reduced-motion                               |
| `SectionHeading`                                                       | ui       | F1               | Eyebrow, título con acento serif opcional y bajada                                              |
| `Hero` (Swirl Reveal)                                                  | sections | F1               | Ver §4.5                                                                                        |
| `ServiceCard` / `ServicesGrid`                                         | sections | F1               | Toda la tarjeta clickeable sin anidar links; `view-transition-name`                             |
| `ValueProps`                                                           | sections | F1               | —                                                                                               |
| `ProcessSteps`                                                         | sections | F1               | `<ol>` semántico; la línea es decorativa                                                        |
| `Showcase`                                                             | sections | F1               | Imágenes lazy                                                                                   |
| `Testimonials`                                                         | sections | F1 (oculto) / F2 | Solo renderiza `verified: true` en producción                                                   |
| `TrustBadges`                                                          | sections | F1 (oculto) / F2 | Ídem                                                                                            |
| `AreaMap` / `AreaList`                                                 | sections | F1               | SVG con `<title>`; la lista es la alternativa accesible                                         |
| `FAQ`                                                                  | sections | F1               | `<details name="faq">` (acordeón exclusivo nativo)                                              |
| `CtaBand`                                                              | sections | F1               | Fondo navy                                                                                      |
| `Breadcrumbs`                                                          | ui       | F1               | `nav[aria-label="Breadcrumb"]` y JSON-LD                                                        |
| `Prose`                                                                | ui       | F1               | Para Privacy y About                                                                            |
| `DevPlaceholderBadge`                                                  | dev      | F1               | En dev, preview y staging, nunca en producción: "Sample data: 29" y la lista                    |
| `Field` / `Input` / `Select` / `Textarea` / `FormStatus` / `Turnstile` | forms    | F2               | Labels visibles, errores con `aria-describedby`, resumen de errores con foco                    |
| `BeforeAfter`                                                          | sections | F2               | Slider con `<input type="range">` accesible                                                     |

---

## 7. Plan de seguridad

### 7.1 Modelo de amenazas

| #   | Amenaza                                | Vector                                              | Mitigación                                                                                                                                                                                                                                                                                                                               | Fase    |
| --- | -------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| T1  | Defacement o toma del sitio            | Cuenta comprometida (GitHub, Cloudflare, registrar) | Passkeys o llave física y 2FA en las tres cuentas; sin SMS como 2FA; token de deploy acotado (solo Workers del sitio) en un GitHub Environment; branch protection en `main`; revisión trimestral de accesos                                                                                                                              | F0      |
| T2  | Supply chain (paquete npm malicioso)   | Dependencia o postinstall comprometido              | pnpm 12: `minimumReleaseAge: 4320` (3 días), `strictDepBuilds`, `allowBuilds` mínimo; lockfile con `--frozen-lockfile`; Dependabot con cooldown; `osv-scanner` y `pnpm audit` en CI; pocas dependencias; **GitHub Actions fijadas por SHA**; `permissions: contents: read` por defecto; `pnpm add` requiere tu aprobación en Claude Code | F0      |
| T3  | XSS                                    | Contenido o scripts inyectados                      | Sitio estático sin input de usuario en el MVP; CSP con hashes (`security.csp` de Astro); sin `set:html` con datos no constantes; sin scripts de terceros salvo analytics                                                                                                                                                                 | F0      |
| T4  | Clickjacking                           | Iframe malicioso                                    | `frame-ancestors 'none'` y `X-Frame-Options: DENY`                                                                                                                                                                                                                                                                                       | F0      |
| T5  | Secuestro de DNS o dominio vencido     | Registrar o DNS                                     | Registrar lock, auto-renew, DNSSEC, CAA, alerta de vencimiento                                                                                                                                                                                                                                                                           | F0      |
| T6  | DDoS o costo inesperado                | Flood                                               | Edge de Cloudflare; los static assets no consumen cuota ni se facturan; el plan Free de Workers tiene tope duro, no cobra excedentes                                                                                                                                                                                                     | F0      |
| T7  | Scraping de email y spam               | HTML público                                        | Email ensamblado en JS al hacer clic; los canales principales son teléfono y SMS                                                                                                                                                                                                                                                         | F1      |
| T8  | Spoofing y phishing con el dominio     | Emails falsos "de" Vero's                           | SPF y DMARC desde el día 1 (`p=none` con reportes, luego `quarantine` o `reject`); DKIM al sumar Resend                                                                                                                                                                                                                                  | F0 / F2 |
| T9  | Spam y bots en el formulario           | POST automatizado                                   | Turnstile, honeypot, time-trap (< 3 s se rechaza), regla de rate limiting del WAF sobre `/_actions/*`, límite en la app y tamaño máximo del body                                                                                                                                                                                         | F2      |
| T10 | Inyección en el email o uso como relay | Campos con CRLF o HTML                              | Envío por API JSON, nunca SMTP armado a mano; texto escapado; `to` fijo en Vero (el cliente va solo en `reply_to`, validado); **sin email de confirmación al cliente** en F2, para que no se pueda usar el formulario para spamear a terceros                                                                                            | F2      |
| T11 | Fuga de datos personales               | Logs y almacenamiento                               | **No se guardan leads**. Los logs solo registran resultado, código de error y país, sin nombre, email ni teléfono.                                                                                                                                                                                                                       | F2      |
| T12 | Filtración de secretos                 | Repo y laptop                                       | Secretos solo en el Worker o en GitHub Environments; `.env*` y `.dev.vars` en `.gitignore` y bloqueados en Claude Code; **gitleaks** en pre-commit y CI, más secret scanning y push protection de GitHub (activos desde F0-03: el repo es público)                                                                                       | F0      |
| T13 | Admin expuesto                         | Rutas de CMS                                        | No hay admin en MVP ni Fase 2. En la Fase 3 el CMS va detrás de **Cloudflare Access**.                                                                                                                                                                                                                                                   | F3      |

### 7.2 Headers

**Estrategia CSP.** Astro (`security.csp`) genera los hashes de scripts y estilos y los emite como `<meta http-equiv="Content-Security-Policy">` en cada página estática. Una meta CSP **no** puede declarar `frame-ancestors` ni reporting, así que esas directivas van por header en `public/_headers`.

Ojo: cuando hay dos políticas se aplican **ambas**. El header **no puede** incluir `default-src`, `script-src` ni `style-src`, porque bloquearía los scripts con hash que la meta permite. La spec F0-04 valida esta estrategia; la alternativa es generar el header completo en el build.

**Validado en la spec 001 (2026-12-22, `specs/001-security-baseline/spec.md`, aprobada).** La estrategia se mantiene. Se probó con Astro 7.5.2 en Chromium, WebKit y Firefox, y la spec suma lo que sigue:

- Astro pone la meta al final del `<head>` escrito a mano, y lo que esté antes no queda cubierto. Un test exige que no haya scripts, estilos ni hojas de estilo antes de la meta.
- Astro **no** hashea los scripts ni los estilos `is:inline`, y la CSP bloquea los atributos `style=""`.
- Ninguna directiva va en la meta y en el header a la vez. `frame-ancestors`, `report-uri` y `sandbox` nunca van en `security.csp.directives`: Astro los acepta y el navegador los ignora.
- En `_headers`, cada header lo define una sola regla por URL. Si dos reglas que coinciden definen el mismo, se manda dos veces.
- El header completo generado en el build se descartó: código propio en el camino de seguridad, tope de 2.000 caracteres por línea de `_headers` (unos 30 hashes) y sin CSP en los tests locales, porque `astro preview` no lee `_headers`.

**`public/_headers` (borrador):**

```text
/*
  Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'; upgrade-insecure-requests
  Strict-Transport-Security: max-age=300; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

**Meta CSP de Astro.** Los orígenes se agregan solo con un ADR:

```text
default-src 'self';
script-src 'self' 'sha256-…' https://cloud.umami.is https://static.cloudflareinsights.com;
style-src 'self' 'sha256-…';
img-src 'self' data:;
font-src 'self';
connect-src 'self' https://cloud.umami.is https://cloudflareinsights.com;
frame-src 'none';
```

- **Fase 2:** se suma `https://challenges.cloudflare.com` a `script-src` y `frame-src` (Turnstile). Las respuestas generadas por el Worker (Actions) **no** reciben los `_headers`, así que se aplican los mismos headers desde un middleware de Astro.
- **HSTS en rampa:** 300 s → 1 semana → 1 año, recién después de un mes estable y de confirmar que todos los subdominios usan HTTPS. `preload` queda afuera: necesita su propio ADR (spec 001, FR-5).
- **Preview y staging:** se agrega `X-Robots-Tag: noindex, nofollow`.
- Los dominios exactos de Umami y Cloudflare Web Analytics se confirman al implementar F1-14.

### 7.3 Endurecimiento de Cloudflare (zona)

- **TLS:** SSL/TLS Full (strict), _Always Use HTTPS_, TLS mínimo 1.2, TLS 1.3 activado y _Automatic HTTPS Rewrites_.
- **DNS:** DNSSEC activo. CAA solo para las CAs que usa Cloudflare, con `iodef` a tu email.
- **WAF:** Free Managed Ruleset activo. La única regla de rate limiting del plan Free se reserva para `/_actions/*` en la Fase 2.
- **Bot Fight Mode: apagado.** Puede desafiar POSTs de formularios y no se puede excluir con reglas del WAF en Free. Además aporta poco sobre contenido estático. Turnstile cubre el formulario.
- **Funciones que inyectan scripts: apagadas** (Rocket Loader, Email Obfuscation, Web Analytics automático). Rompen la CSP. Web Analytics se agrega con un snippet manual.
- **Hostnames:** `workers.dev` desactivado en producción, `www` → apex con 301 y staging detrás de Access.
- **Archivos:** `/.well-known/security.txt` con contacto y fecha de expiración (se renueva cada año en el runbook).
- **Cuentas:** sin API tokens globales. Un token por propósito, con vencimiento.

### 7.4 Checklist de seguridad previo al lanzamiento

- [ ] 2FA con passkey en GitHub, Cloudflare y el registrar; códigos de recuperación guardados en un gestor de contraseñas
- [ ] Branch protection: PR obligatorio, checks requeridos y sin force-push
- [ ] Token de deploy acotado, con vencimiento, dentro de un GitHub Environment `production`
- [ ] DNSSEC validado (DNSViz), CAA publicado, registrar lock y auto-renew activos
- [ ] SPF (`v=spf1 -all` mientras no se envíe email; Email Routing agrega lo suyo) y DMARC `p=none` con `rua`
- [ ] El MDN HTTP Observatory da A+ en staging; securityheaders.com da A+
- [ ] 0 violaciones de CSP en consola en todas las páginas (test e2e)
- [ ] `frame-ancestors` probado: una página externa no puede embeber el sitio
- [ ] `check:placeholders --strict` en verde
- [ ] gitleaks sin hallazgos; `osv-scanner` y `pnpm audit --prod` sin vulnerabilidades altas o críticas
- [ ] No queda ningún email en texto plano en `dist/` (test)
- [ ] `security.txt` publicado
- [ ] Monitor de uptime y alerta de vencimiento de certificado y dominio configurados
- [ ] Runbook de incidentes revisado (§13.5)

---

## 8. Privacidad y cumplimiento legal

> Esto es una guía de implementación, no asesoramiento legal. Conviene que alguien con práctica en BC revise la política de privacidad antes del lanzamiento. Es una revisión corta.

### 8.1 Marco aplicable

| Norma                                             | Por qué aplica                                                                          | Implicancias concretas                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **BC PIPA** (Personal Information Protection Act) | Organización privada en BC que recolecta datos de residentes de BC                      | Designar un responsable de privacidad (Vero), tener políticas escritas, consentimiento para fines razonables, derecho de acceso y corrección, y medidas de seguridad razonables                                                                                                                                                                  |
| **PIPEDA**                                        | Los datos cruzan fronteras: Cloudflare, Umami y Resend procesan fuera de BC y de Canadá | Transparencia sobre las transferencias a proveedores (EE. UU. u otros), los 10 principios de _fair information_ y **reporte de brechas** con riesgo real de daño significativo (RROSH) a la OPC más aviso a los afectados                                                                                                                        |
| **CASL**                                          | Solo si se envían mensajes electrónicos comerciales                                     | Hoy **no aplica** (no hay newsletter ni promociones). Responder una consulta o cotización que el cliente pidió está permitido. Cualquier promo futura requiere consentimiento (expreso, o implícito por relación comercial: 2 años desde una compra o 6 meses desde una consulta), identificación del remitente, dirección postal y unsubscribe. |
| **Competition Act**                               | Publicidad                                                                              | Nada de reseñas falsas, credenciales no verificadas ni imágenes que sugieran trabajos reales (§4.6)                                                                                                                                                                                                                                              |
| Accesibilidad                                     | El Accessible British Columbia Act alcanza a organizaciones públicas, no a esta pyme    | WCAG 2.2 AA es un objetivo de calidad, no una obligación legal                                                                                                                                                                                                                                                                                   |
| Idioma                                            | Empresa privada en BC                                                                   | No hace falta versión en francés                                                                                                                                                                                                                                                                                                                 |

### 8.2 Datos por fase

| Fase   | Qué se recolecta                                                                                                | Dónde                                                                                            | Retención                                                          |
| ------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| MVP    | Métricas agregadas sin cookies (Umami, Cloudflare Web Analytics); logs técnicos de seguridad de Cloudflare (IP) | Proveedores fuera de Canadá                                                                      | La de cada proveedor (Umami Hobby: 6 meses)                        |
| MVP    | Comunicaciones que inicia el visitante (llamada, SMS, WhatsApp, email)                                          | Teléfono y apps de Vero; WhatsApp es de Meta                                                     | Las define Vero (política simple)                                  |
| Fase 2 | Formulario: nombre, email o teléfono, servicio, zona, mensaje                                                   | Tránsito por Cloudflare y Resend, llega al inbox de Vero. **No se guarda en una base de datos.** | Sugerido: borrar del inbox los leads no convertidos a los 12 meses |

### 8.3 Cookies y consentimiento

- El MVP **no setea cookies** ni usa `localStorage` para tracking (`sessionStorage` solo guarda la bandera de "visita iniciada", que decide si se muestra la intro: es funcional, vale siempre `1`, no se envía y se borra al cerrar la pestaña). Un test e2e verifica las dos cosas.
- Canadá no tiene una ley específica de cookies como la ePrivacy europea. Con analytics sin cookies y sin datos personales alcanza con avisarlo en la política. **No hace falta banner.**
- Si algún día se suman Ads o pixels (Meta, Google), hace falta consentimiento con banner, CSP ampliada y una spec. Eso queda fuera del alcance actual.

### 8.4 Entregables legales

- `/privacy`: responsable (Vero, con contacto PLACEHOLDER), qué se recolecta y por qué, proveedores y sus países, retención, seguridad, derechos de acceso y corrección, cómo quejarse (OIPC BC y OPC) y fecha de vigencia.
- Footer: link a Privacy y © con la razón social (PLACEHOLDER).
- **Dominio `.ca`:** CIRA exige que el **titular** cumpla los _Canadian Presence Requirements_. Si vos no los cumplís, el titular tiene que ser Vero o su empresa, aunque el dominio esté en **tu** cuenta de Cloudflare Registrar (cuenta y titular son cosas distintas). El `.com` no tiene esta restricción.

---

## 9. SEO local y analytics

### 9.1 SEO técnico

- Title (≤ 60 caracteres) y meta description (≤ 155) únicos por página. Patrón: `Deep Cleaning in Langley, BC | Vero's Cleaning`.
- Un H1 por página, jerarquía correcta, canonical absoluto y `lang="en-CA"`.
- `@astrojs/sitemap` y `robots.txt` que apuntan al sitemap. En preview y staging va `noindex` por header.
- Imágenes OG de 1200×630 por tipo de página (plantilla en build), `og:locale=en_CA` y Twitter `summary_large_image`.
- Performance como factor de ranking: lo cubre el presupuesto (§10.4).
- Enlazado interno: servicios ↔ áreas ↔ FAQ.

### 9.2 Datos estructurados (JSON-LD)

- **No existe el tipo `HouseCleaning`** en schema.org. Se usa **`HomeAndConstructionBusiness`**, el subtipo de `LocalBusiness` para servicios en hogares y edificios, con `@id` estable.
- **Dirección:** al ser service-area business, `address` lleva solo `addressLocality: "Langley"`, `addressRegion: "BC"`, `addressCountry: "CA"` (y código postal si se decide), sin calle. Va con `areaServed` (lista de `City`). Google pide `address` pero no tiene guía oficial para negocios sin local. Este es el patrón más usado y es coherente con el perfil de Google Business Profile.
- **En cada página de servicio:** `Service` con `serviceType`, `provider` (referencia al `@id` del negocio) y `areaServed`.
- `WebSite`, `BreadcrumbList` y `openingHoursSpecification` (PLACEHOLDER).
- Se tipa con `schema-dts`, así que los errores de forma aparecen en compilación. Se valida con el Rich Results Test y el validador de schema.org.
- FAQ: el contenido suma para usuarios, pero los rich results de FAQ están limitados a sitios de gobierno y salud. No hay expectativa de rich snippet.

### 9.3 SEO local fuera del sitio (lo que más mueve la aguja)

- **Google Business Profile:** service-area business con dirección oculta, categoría principal _House cleaning service_ y secundarias según los servicios, hasta 20 áreas, horarios, fotos **reales**, link al sitio con UTM (`?utm_source=google&utm_medium=organic&utm_campaign=gbp`) y un post mensual.
- **Reseñas:** link directo para dejar reseña (QR en tarjetas y mensaje de seguimiento después de cada servicio). Es lo que más pesa en el ranking local.
- **NAP consistente** en Bing Places, Apple Business Connect, Yelp, YellowPages.ca, HomeStars, Nextdoor y Facebook.
- Verificar el dominio en **Search Console** y **Bing Webmaster Tools** por TXT en DNS.
- **Fase 2:** páginas por ciudad con contenido **realmente propio** (zonas, tipos de vivienda, preguntas locales), nunca plantillas que solo cambian el nombre.

### 9.4 Analytics y medición

| Herramienta                  | Para qué                                            | Datos                                                                                                                                                           |
| ---------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Umami Cloud Hobby**        | Visitas, fuentes y **conversiones**                 | Eventos `contact_call`, `contact_sms`, `contact_whatsapp`, `contact_email`, `contact_sheet_open`, `social_click` y `quote_submit` (F2), con la propiedad `page` |
| **Cloudflare Web Analytics** | **Core Web Vitals reales** (LCP, INP, CLS en campo) | Muestreado, sin cookies, 6 meses                                                                                                                                |
| **Search Console**           | Consultas, indexación, CWV de CrUX                  | Con poco tráfico puede no haber datos de CrUX; ahí manda Cloudflare Web Analytics                                                                               |

**KPIs del reporte mensual:**

- visitas;
- tasa de contacto (eventos de contacto sobre visitas);
- contactos por canal;
- top de páginas;
- tráfico desde Google Business Profile;
- CWV p75;
- uptime.

---

## 10. Estrategia de testing y calidad

### 10.1 Pirámide

| Nivel         | Herramienta                                                                                                                                                         | Qué cubre                                                                                                                                                                                                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estático      | TypeScript estricto, `astro check`, ESLint 10 con `eslint-plugin-astro` 3, Prettier 3, script anti-hex, `html-validate` sobre `dist/`                               | Tipos, convenciones, HTML válido                                                                                                                                                                                                                                                                                                                             |
| Unit          | **Vitest 5**                                                                                                                                                        | Builders de links (`tel:`, `sms:`, `wa.me`, `mailto`, con encoding), constructores de JSON-LD, helper `P()` y guard de placeholders, pares de contraste, i18n; en F2, esquemas Zod y handler de la Action (rate limit, honeypot, time-trap, mocks de Turnstile y Resend)                                                                                     |
| E2E           | **Playwright 1.66**: Chromium desktop, WebKit mobile (iPhone) y Chromium mobile (Pixel)                                                                             | Navegación; barra de acciones visible en mobile; ContactSheet (foco, Escape, retorno del foco); links de contacto correctos; **0 violaciones de CSP**; **sin cookies** (`context.cookies()` vacío); **reduced motion** (`reducedMotion: 'reduce'` → hero en estado final y `document.getAnimations()` sin animaciones en curso); 404; email ausente del HTML |
| Accesibilidad | **@axe-core/playwright 4.14** en cada página y estado (menú abierto, sheet abierto), más una pasada manual por release (teclado, NVDA en Windows, VoiceOver en iOS) | WCAG 2.2 AA                                                                                                                                                                                                                                                                                                                                                  |
| Performance   | **Lighthouse CI 0.18** en mobile, 3 corridas, sobre `dist/`; traces con **Chrome DevTools MCP** en las tareas de motion                                             | Presupuesto §10.4                                                                                                                                                                                                                                                                                                                                            |
| Visual        | Screenshots de Playwright de home, un servicio y el sheet, solo en Linux CI                                                                                         | Regresiones de layout                                                                                                                                                                                                                                                                                                                                        |
| Links         | `lychee` (internos en cada PR, externos una vez por semana)                                                                                                         | Links rotos                                                                                                                                                                                                                                                                                                                                                  |
| Seguridad     | gitleaks, `osv-scanner`, `pnpm audit --prod`; test de headers contra preview y staging                                                                              | §7                                                                                                                                                                                                                                                                                                                                                           |

### 10.2 Tests de abuso (Fase 2, parte de la spec)

Payloads de 1 MB, campos con CRLF, HTML o script, emails inválidos, token de Turnstile vacío, reutilizado o vencido, honeypot completo, envío en menos de 3 s, 20 requests en 10 s, `Content-Type` incorrecto, métodos que no son POST y origen cruzado.

### 10.3 Lighthouse CI (`lighthouserc.json`, extracto)

```json
{
  "ci": {
    "collect": {
      "staticDistDir": "./dist",
      "url": ["/"],
      "numberOfRuns": 3
    },
    "assert": {
      "aggregationMethod": "median-run",
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.95 }],
        "categories:accessibility": ["error", { "minScore": 1 }],
        "categories:best-practices": ["error", { "minScore": 0.95 }],
        "categories:seo": ["error", { "minScore": 1 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2000 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.05 }],
        "total-blocking-time": ["error", { "maxNumericValue": 150 }],
        "resource-summary:script:size": ["error", { "maxNumericValue": 51200 }],
        "resource-summary:stylesheet:size": [
          "error",
          { "maxNumericValue": 30720 }
        ],
        "resource-summary:font:size": ["error", { "maxNumericValue": 92160 }],
        "resource-summary:total:size": ["error", { "maxNumericValue": 512000 }]
      }
    }
  }
}
```

Mide solo la home hasta que existan las otras dos páginas: F1-08 suma `/services/deep-cleaning/` y F1-09 suma `/contact/`. Cómo se mide y la línea base, en `docs/quality/budgets.md` (F1-06).

### 10.4 Presupuesto de performance

| Métrica                 | Objetivo (lab, mobile 4G emulado)           | Umbral de campo (p75, Cloudflare Web Analytics) |
| ----------------------- | ------------------------------------------- | ----------------------------------------------- |
| LCP                     | ≤ 2.0 s                                     | < 2.5 s                                         |
| CLS                     | ≤ 0.05                                      | < 0.1                                           |
| INP                     | TBT ≤ 150 ms (proxy)                        | < 200 ms                                        |
| JS por página           | ≤ 50 KB gz (objetivo 30)                    | —                                               |
| CSS                     | ≤ 30 KB gz                                  | —                                               |
| Fuentes                 | ≤ 90 KB, 2 archivos precargados             | —                                               |
| Imagen hero             | ≤ 120 KB AVIF en desktop, ≤ 60 KB en mobile | —                                               |
| Peso inicial de la home | ≤ 500 KB sin contar imágenes lazy           | —                                               |
| Lighthouse              | Perf ≥ 95 · A11y 100 · SEO 100 · BP ≥ 95    | —                                               |

---

## 11. Harness para Claude Code

### 11.1 Estructura del repo

```text
veros-cleaning-web/
├─ CLAUDE.md
├─ .claude/
│  ├─ settings.json              # permisos + hooks (versionado)
│  ├─ hooks/
│  │  ├─ guard-paths.mjs         # PreToolUse: bloquea .env*, .dev.vars, pnpm-lock.yaml
│  │  ├─ format-and-lint.mjs     # PostToolUse: prettier + eslint --fix del archivo editado
│  │  └─ quick-check.mjs         # Stop: pnpm check:quick (respeta stop_hook_active)
│  ├─ skills/
│  │  ├─ new-spec/SKILL.md       # crea specs/NNN-slug desde _template y hace preguntas
│  │  ├─ do-task/SKILL.md        # ejecuta una tarea del roadmap por ID (lee AC → plan → impl → evidencia)
│  │  ├─ close-task/SKILL.md     # Cierre estándar: DoD + actualiza session-prompts.md y model-guide.md
│  │  ├─ audit/SKILL.md          # LHCI + axe + headers + links + placeholders → resumen
│  │  └─ monthly-report/SKILL.md # arma el reporte mensual para Vero (en español)
│  └─ agents/
│     ├─ security-reviewer.md    # read-only: CSP, headers, deps, secretos, inputs
│     ├─ a11y-reviewer.md        # read-only: semántica, foco, contraste, motion
│     └─ perf-reviewer.md        # read-only: JS/CSS/imágenes vs presupuesto, LCP
├─ .mcp.json                     # chrome-devtools-mcp (+ Playwright si hace falta)
├─ docs/
│  ├─ plan/plan.md               # este plan
│  ├─ plan/roadmap.md            # este roadmap, con IDs y AC (fuente de verdad de las tareas)
│  ├─ plan/session-prompts.md    # prompts por sesión + estado + registro de cambios (documento vivo)
│  ├─ plan/model-guide.md        # qué modelo y effort usar en cada sesión
│  ├─ adr/0001-astro.md … 0010-*.md
│  ├─ design/{direction,tokens,motion,imagery}.md
│  ├─ quality/budgets.md
│  ├─ content/copy-review.md     # textos del sitio para revisar con Vero (F1-06)
│  └─ runbook/{monthly,incident,handover}.md
├─ specs/
│  ├─ README.md                  # cuándo usar SDD y el flujo
│  ├─ _template/{spec,plan,tasks}.md
│  ├─ 001-security-baseline/
│  └─ 002-quote-pipeline/        # Fase 2
├─ src/
│  ├─ assets/{images,logo}/
│  ├─ components/{ui,brand,sections,layout,forms}/
│  ├─ config/{business.ts,navigation.ts,placeholders.ts,deploy-env.ts}
│  ├─ content/{services,areas,faqs,testimonials}/
│  ├─ content.config.ts
│  ├─ i18n/{en.ts,index.ts}
│  ├─ lib/{contact,content,seo,motion,design,brand}/   # BaseLayout está en components/layout/ (F1-03)
│  ├─ pages/
│  ├─ dev/                       # páginas internas /dev/*: solo en local y en la preview (ADR-0011)
│  └─ styles/{tokens.css,global.css,motion.css,fonts.css}
├─ public/{_headers,favicon.svg,apple-touch-icon.png,site.webmanifest,og/,.well-known/security.txt}
├─ tests/{unit,build,e2e}/
├─ scripts/{check-placeholders,check-no-hex,run-gitleaks}.mjs   # .mjs: sin @types/node (F0-02)
├─ reports/                      # reportes mensuales (markdown) = historial más allá de los 6 meses de Umami
├─ .github/{workflows/{ci,deploy,scheduled}.yml,dependabot.yml,pull_request_template.md}
├─ astro.config.ts
├─ lighthouserc.json
├─ images.manifest.json          # origen de cada imagen (F1-06)
├─ lefthook.yml                  # pre-commit: gitleaks + lint-staged
├─ pnpm-workspace.yaml           # minimumReleaseAge, allowBuilds, strictDepBuilds
├─ .nvmrc                        # 26
└─ package.json                  # "packageManager": "pnpm@12.x", engines.node ">=26"
```

### 11.2 Borrador de `CLAUDE.md`

Va en inglés porque el código, los commits y el contenido del sitio están en inglés. La instrucción de responderte en español está adentro. Tiene unas 90 líneas, por debajo del límite recomendado de ~200.

```markdown
# Vero's Cleaning — website

Marketing site for Vero's Cleaning, a house-cleaning business in Langley, BC, Canada.
Goal: turn visitors into calls, texts and (Phase 2) quote requests. Premium "clean" look, tasteful motion.
Static-first: Astro 7 (SSG) on Cloudflare Workers static assets. No server code until Phase 2.

- Talk to the developer in Spanish (rioplatense). Code, comments, commits: English.
- Site copy: Canadian English (colour, neighbour, centre; -ize verbs).

## Commands

- `pnpm dev` · `pnpm build` · `pnpm preview`
- `pnpm check` — astro check (TS strict)
- `pnpm lint` — eslint + prettier --check + no-hex script
- `pnpm test` — vitest unit
- `pnpm test:e2e` — playwright (axe, CSP-violation, no-cookies, reduced-motion suites)
- `pnpm lhci` — Lighthouse CI on dist/ with budgets
- `pnpm check:placeholders [--strict]` — list PLACEHOLDER data; --strict fails (production gate)
- `pnpm check:quick` — what the Stop hook runs

## Map

- `src/config/business.ts` — single source of truth for name, phone, email, hours, socials. Unknown values use `P()`.
- `src/content/` + `src/content.config.ts` — services, areas, faqs, testimonials (Zod schemas)
- `src/components/{ui,sections,layout,forms}` — primitives / page sections / chrome / forms (Phase 2)
- `src/lib/` — pure TS: contact links, schema.org builders, SEO, motion helpers
- `src/styles/tokens.css` — design tokens (Tailwind 4 `@theme`). The only place raw colours may appear.
- `public/_headers` — security headers. CSP hashes come from Astro `security.csp` (meta tag).
- `docs/adr/` — read before changing stack, infra, or adding a third party.
- `docs/plan/roadmap.md` — tasks with IDs (e.g. F1-07) and acceptance criteria.
- `specs/` — SDD specs.

## Non-negotiables

1. Never invent business facts (reviews, ratings, prices, certifications, years, team, stats).
   Use `business.ts` / collections. Testimonials and badges render in production only if `verified: true`.
2. Security: no new third-party origin (script, font, iframe, API) without an ADR + CSP update + test.
   No `set:html` with non-constant data. No `is:inline` scripts unless hashed by Astro CSP.
3. Performance budget (docs/quality/budgets.md) is a hard requirement. Check it before adding JS, fonts or images.
4. Accessibility: WCAG 2.2 AA. Keyboard path, visible focus, semantic HTML first, ARIA last.
5. Motion: only transform/opacity/clip-path. Wrap scroll effects in `@supports (animation-timeline: view())`.
   Every animation has a `prefers-reduced-motion` path. LCP elements (hero image, H1) never start at opacity 0.
6. Privacy: no cookies, no fingerprinting, no embeds (Maps, Instagram, YouTube) without ADR.
7. AI images: never depict "our team" or fake before/after. Log every image in `images.manifest.json`.

## Conventions

- TypeScript strict, no `any`. Zod for anything external or user-provided.
- Components: `PascalCase.astro`, typed `interface Props`. One component per file.
- Styling: Tailwind utilities backed by tokens; scoped `<style>` for complex components.
- Scripts: vanilla TS in Astro `<script>` (bundled). No UI framework islands without ADR.
- Images: `astro:assets` `<Picture>` only, explicit `sizes`, meaningful `alt` (decorative → `alt=""`).
- Branches: `task/F1-07-hero-swirl`. Commits: Conventional Commits. One task per PR.

## Workflow

1. Find the task in `docs/plan/roadmap.md`. Read its acceptance criteria (AC) first.
2. If the task says **SDD: yes**: work in `specs/NNN-slug/`.
   spec.md → ask me to approve (status: approved) → plan.md → tasks.md → implement task by task.
   Do not write production code before the spec is approved.
3. If **SDD: no**: implement directly, small diff, then verify.
4. Before claiming done: run the Definition of Done and paste the evidence.
5. Close every task with `/close-task <ID>`: it updates docs/plan/session-prompts.md (status, affected future prompts, changelog).
6. If a requirement conflicts with performance/a11y/security, stop and tell me — don't silently trade off.

## Definition of Done

- [ ] Every AC met, with evidence (command output, screenshot, or trace summary)
- [ ] `pnpm check && pnpm lint && pnpm test && pnpm test:e2e` green; `pnpm lhci` within budget
- [ ] axe: 0 violations; keyboard path verified for new interactive UI
- [ ] Reduced-motion verified for new animations
- [ ] No new third-party origins (or ADR + CSP + test)
- [ ] Docs/ADR updated if behaviour or config changed

## Don't

- Smooth-scroll / scroll-jacking libs, custom cursors, auto-advancing carousels, autoplay media with sound.
- Cloudflare features that inject scripts (Rocket Loader, Email Obfuscation, auto Web Analytics).
- Hand-edit `pnpm-lock.yaml`; read or write `.env*` / `.dev.vars`; add dependencies without asking.
- Put the business email as plain text in HTML.
```

### 11.3 `.claude/settings.json` (borrador)

```json
{
  "permissions": {
    "allow": [
      "Bash(pnpm run *)",
      "Bash(pnpm exec *)",
      "Bash(pnpm test *)",
      "Bash(pnpm install --frozen-lockfile)",
      "Bash(git status *)",
      "Bash(git diff *)",
      "Bash(git log *)",
      "Bash(git add *)",
      "Bash(git commit *)",
      "Bash(git switch *)"
    ],
    "ask": [
      "Bash(pnpm add *)",
      "Bash(pnpm remove *)",
      "Bash(pnpm update *)",
      "Bash(git push *)",
      "Bash(wrangler *)",
      "Bash(cf *)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./.dev.vars)",
      "Bash(git push --force *)",
      "Bash(git push -f *)"
    ]
  },
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/guard-paths.mjs\""
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/format-and-lint.mjs\""
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/quick-check.mjs\""
          }
        ]
      }
    ]
  }
}
```

**Cómo funcionan los hooks** (sintaxis verificada contra la documentación actual):

- Leen el JSON de stdin. El archivo editado llega en `tool_input.file_path`.
- **`guard-paths`:** sale con exit 2 (bloquea y le explica el motivo a Claude) si el path coincide con `.env*`, `.dev.vars` o `pnpm-lock.yaml`.
- **`format-and-lint`:** corre Prettier y `eslint --fix` sobre ese archivo. Si quedan errores, sale con exit 2: no deshace nada, pero Claude recibe los errores para corregirlos.
- **`quick-check` (Stop):** si `stop_hook_active` es true sale con 0, para evitar loops. Si no, corre `pnpm check:quick` y, si falla, sale con exit 2 y el resumen, así Claude no termina el turno con el build roto.
- Las reglas `deny` de Bash son por prefijo y **no** son una frontera de seguridad. La protección real son los hooks, los secretos fuera del repo y los tokens acotados.

### 11.4 Hardening de pnpm (`pnpm-workspace.yaml`)

```yaml
minimumReleaseAge: 4320 # minutos = 3 días (el default de pnpm 11+ es 1440)
strictDepBuilds: true
allowBuilds: # ajustar a lo que pida `pnpm install`, nada más (estado de F0-02, ver ADR-0008)
  lefthook: false # su postinstall solo corre `lefthook install`; lo hace el script prepare
  sharp: true
  # esbuild: Astro 7.5 ya no lo usa
```

### 11.5 SDD: dónde y cómo

**Cuándo sí:** lógica con estados, integraciones externas, datos personales o riesgo de seguridad.
**Cuándo no:** secciones estáticas, estilos, copy y páginas de contenido. Para esas alcanzan los AC de la tarea más el Definition of Done.

**Plantilla `specs/_template/spec.md`:**

```markdown
# NNN — <título>

Status: draft | approved | done · Owner: <vos> · Related: <IDs de tareas>

## Problem & context

## Goals / Non-goals

## User stories

## Functional requirements (FR-1…)

## Non-functional (security · privacy · performance · a11y)

## Threat model (si aplica): activos, amenazas, mitigaciones

## Acceptance criteria (Given / When / Then, verificables)

## Open questions
```

`plan.md` incluye enfoque, archivos afectados, flujo de datos, plan de tests y rollout/rollback. `tasks.md` es un checklist con tareas de una sesión como máximo.

### 11.6 MCP del proyecto (`.mcp.json`)

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@1.17.0"]
    }
  }
}
```

- **Chrome DevTools MCP** sirve para traces de performance (LCP, long tasks) en las tareas de motion. La versión está fijada, no `@latest`, por la misma política de supply chain.
- **Playwright:** su README ahora recomienda usar la **CLI de Playwright con skills** en lugar del MCP para agentes de código, porque gasta menos tokens. Como los e2e ya usan Playwright, alcanza con la CLI. El MCP (`@playwright/mcp`) queda opcional.
- El MCP de Railway que ya tenés conectado a nivel cuenta se usa recién en la Fase 3.

### 11.7 CI/CD (GitHub Actions)

**`ci.yml`** corre en cada PR y en push a `main`, con `permissions: contents: read` y acciones fijadas por SHA. Tiene dos jobs:

1. **quality:** `pnpm install --frozen-lockfile` → `lint` → `check` → `test` → `build` → `check:placeholders` (solo aviso) → `html-validate` → `test:e2e` (Chromium y WebKit) → `lhci` → `lychee` (internos).
2. **security:** gitleaks → `osv-scanner` → `pnpm audit --prod --audit-level=high`.

**`deploy.yml`:** llama a `ci.yml` y le dice para qué entorno compilar (`DEPLOY_ENV`, ADR-0011). Un build sin la variable es de producción.

- **PR:** sube una versión de preview del Worker y comenta la URL en el PR.
- **Push a `main`:** deploy a staging.
- **Tag `v*` o `workflow_dispatch`:** environment `production` → `check:placeholders --strict` → deploy → smoke test de headers.
- El deploy usa la CLI de Cloudflare. El adapter 15 de Astro migró a la nueva CLI `cf` con `cloudflare.config.ts`. Un sitio estático sin adapter igual se puede desplegar como Worker con static assets. **En F0-03 se fija el comando exacto** según la documentación vigente.
- El token es una API token con permiso de Workers solo para esta cuenta y zona, con vencimiento, guardada en el environment.
- _Alternativa:_ Workers Builds (la integración git de Cloudflare) evita el token en GitHub, pero builda por separado de lo que testeó CI. Prefiero "lo que se testeó es lo que se despliega".

**`scheduled.yml`** (semanal): LHCI contra producción, test de headers, lychee externos y `osv-scanner`.

**`dependabot.yml`:** npm y github-actions, semanal, agrupado (minor y patch juntos, major por separado) y con `cooldown`.

**Rollback:** volver a la versión anterior del Worker desde la CLI o el dashboard (instantáneo), o revert del commit y nuevo deploy.

**Repo privado o público.** Privado era el default (negocio de un cliente). La contra: en el plan Free de GitHub los repos privados no tienen secret scanning, push protection ni CodeQL, y tampoco branch protection. **Decisión (F0-03, 2026-12-21): público.** Sin branch protection no se podían exigir los checks en `main`, y no hay nada secreto en un sitio estático. gitleaks y osv-scanner se quedan igual.

---

## 12. Roadmap por fases

Movido a [`roadmap.md`](roadmap.md) en F0-02 (2026-12-20): es la fuente de verdad de las tareas, con IDs, sesiones, SDD y criterios de aceptación. Los prompts de cada sesión están en [`session-prompts.md`](session-prompts.md).

---

## 13. Runbook de mantenimiento mensual

### 13.1 Automático (sin intervención)

- **Dependabot:** PRs semanales. Si CI está verde, merge.
- **`scheduled.yml` semanal:** LHCI contra producción, headers, links externos y `osv-scanner`. Si algo falla, abre un issue.
- **UptimeRobot:** 5 minutos, gratis y con uso comercial permitido. Alerta si se cae el sitio y antes de que venzan el certificado o el dominio.
- Auto-renew del dominio y certificados automáticos de Cloudflare.

### 13.2 Mensual (≈ 1.5 a 2.5 h)

| #   | Tarea                                                                                              | Herramienta                   | Salida                                  |
| --- | -------------------------------------------------------------------------------------------------- | ----------------------------- | --------------------------------------- |
| 1   | Mergear PRs de Dependabot. Los **major** van en una sesión dedicada con Claude Code.               | GitHub                        | PRs cerrados                            |
| 2   | Revisar `osv-scanner` y `pnpm audit`; corregir lo alto o crítico en ≤ 7 días                       | CI                            | Issue o PR                              |
| 3   | Revisar Security Events y WAF de Cloudflare (picos, países, reglas)                                | Dashboard                     | Notas                                   |
| 4   | Uptime del mes e incidentes                                                                        | UptimeRobot                   | % para el reporte                       |
| 5   | Analytics: visitas, contactos por canal, tasa de contacto, top de páginas, Google Business Profile | Umami                         | KPIs                                    |
| 6   | CWV de campo (p75) y tendencia de LHCI                                                             | Cloudflare Web Analytics y CI | Semáforo                                |
| 7   | Search Console: errores de indexación, consultas principales, CWV                                  | Search Console                | Notas                                   |
| 8   | Cambios de contenido que pidió Vero, todos juntos en una sesión                                    | Claude Code (`do-task`)       | PR y deploy                             |
| 9   | Backups (ver abajo)                                                                                | Script                        | Verificación                            |
| 10  | Generar el reporte mensual                                                                         | Skill `/monthly-report`       | `reports/AAAA-MM.md` y un PDF para Vero |

**Backups:**

- El código y el contenido están en GitHub más tu clon local. Una vez por mes se hace un `git bundle` a un almacenamiento aparte (OneDrive).
- La zona DNS se exporta a `infra/dns/zone-AAAA-MM.txt`. No tiene secretos.
- La configuración de Cloudflare está documentada en el repo.
- En la Fase 2 no hay datos que respaldar, porque los leads no se guardan.
- En la Fase 3, si hay base de datos en Railway, se activan los backups programados y se prueba una restauración por trimestre.

### 13.3 Trimestral

- Revisión de accesos: miembros, 2FA y tokens activos. Rotar el token de deploy y, en la Fase 2, la API key de Resend.
- Auditoría completa con `/audit` más una pasada manual de accesibilidad.
- MDN HTTP Observatory y revisión de la CSP.
- Planificar upgrades major (Astro, Node, Tailwind).
- Simulacro: deploy desde un clon limpio a preview y rollback.

### 13.4 Anual

- Dominio: revisar el medio de pago 60 días antes y la exactitud de los datos del titular (CIRA lo exige).
- Renovar la fecha de `security.txt`.
- Revisar la política de privacidad, siguiendo la reforma federal de privacidad (el proyecto C-27 cayó en 2025 y puede volver otro).
- Revisar costos y el acuerdo de mantenimiento con Vero.

### 13.5 Incidentes (resumen de `docs/runbook/incident.md`)

1. **Sitio caído:** revisar cloudflarestatus.com y el último deploy, y hacer rollback a la versión anterior del Worker.
2. **Defacement o compromiso:** rollback; revocar tokens y sesiones (GitHub y Cloudflare); rotar secretos; revisar los audit logs; desplegar desde un commit verificado.
3. **Brecha con datos personales (Fase 2 en adelante):** contener; evaluar el riesgo real de daño significativo (PIPEDA); si corresponde, reportar a la OPC y avisar a los afectados; registrar el incidente. Vero es la responsable legal y vos el técnico.

### 13.6 Reporte mensual para Vero (plantilla, en español)

```markdown
# Reporte del sitio · <Mes AAAA>

**Estado general:** 🟢 / 🟡 / 🔴

|                                              | Este mes | Mes anterior |
| -------------------------------------------- | -------- | ------------ |
| Visitas                                      |          |              |
| Contactos (llamada / SMS / WhatsApp / email) |          |              |
| Tasa de contacto                             |          |              |
| Visitas desde Google Business Profile        |          |              |
| Disponibilidad                               | 99.9x %  |              |
| Velocidad (CWV)                              | 🟢       |              |

**Qué hicimos:** actualizaciones de seguridad (N), cambios de contenido (...)
**Para mejorar el mes que viene:** (ej. pedir 3 reseñas, subir fotos reales a Google)
```

### 13.7 Propuesta de acuerdo de mantenimiento (para definir el fee)

- **Incluye:** hosting e infraestructura (costos de §14), monitoreo, actualizaciones de seguridad, backups, el reporte mensual, hasta _N_ cambios menores por mes (texto, fotos, servicios), respuesta a caídas en ≤ 24 h y renovación del dominio.
- **No incluye** (se cotiza aparte): features nuevas de las Fases 2 y 3, rediseños, sesiones de fotos y publicidad.
- **Traspaso:** `docs/runbook/handover.md` documenta cómo transferir dominios, Cloudflare y el repo a Vero o a otra persona. También define un acceso de emergencia para que ella no dependa de una sola persona.

---

## 14. Costos mensuales

Precios verificados el 2026-12-19 (Anexo B). Montos en su moneda original; referencia aproximada de 1 USD ≈ 1.4 CAD.

| Concepto                                                                                                 | MVP (Fase 0–1)               | Fase 2        | Fase 3 (si se activa)                          |
| -------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------- | ---------------------------------------------- |
| Cloudflare: DNS, CDN, WAF Free Managed Ruleset, Turnstile, Access (≤ 50 usuarios), Email Routing         | USD 0                        | USD 0         | USD 0                                          |
| Cloudflare Workers Free (assets ilimitados; 100K requests dinámicos por día)                             | USD 0                        | USD 0         | USD 0 (o Workers Paid USD 5/mes si hace falta) |
| Dominio `.ca` (Cloudflare Registrar a costo, ~USD 9/año; alternativas: Porkbun ~USD 11, Hover USD 16.99) | ~USD 0.75/mes                | =             | =                                              |
| Dominio `.com` (~USD 11.17/año a costo)                                                                  | ~USD 0.93/mes                | =             | =                                              |
| Umami Cloud Hobby (1 sitio, 100K eventos/mes, 6 meses de retención)                                      | USD 0                        | USD 0         | USD 0 (Pro: USD 20/mes)                        |
| Cloudflare Web Analytics                                                                                 | USD 0                        | USD 0         | USD 0                                          |
| Resend Free (3.000/mes, 100/día)                                                                         | —                            | USD 0         | USD 0 (Pro: USD 20/mes)                        |
| UptimeRobot Free                                                                                         | USD 0                        | USD 0         | USD 0                                          |
| GitHub Free (repo público, Actions sin límite de minutos)                                                | USD 0                        | USD 0         | USD 0                                          |
| Railway (Free con sleep: USD 0; Hobby: USD 5/mes con USD 5 de uso incluido)                              | —                            | —             | USD 0–5+                                       |
| **Total de infraestructura**                                                                             | **≈ USD 1.7/mes (~CAD 2.4)** | **≈ CAD 2.4** | **≈ CAD 2.4–10**                               |

**Opcionales que no son infraestructura:**

- **Casilla con dominio para Vero:** Google Workspace Business Starter cuesta CAD 9.20 por usuario por mes en plan anual (CAD 11.00 en plan flexible). Zoho Mail Forever Free (hasta 5 usuarios, solo web y app, sin IMAP) es la alternativa gratis, pero falta confirmar si está disponible en el datacenter de Canadá. Mientras tanto alcanza con Email Routing hacia su Gmail.
- **Generación de imágenes con IA:** costo único, según la herramienta.

**Previsibilidad:** el plan Free de Workers tiene tope duro (no factura excedentes) y los assets estáticos no consumen cuota. El costo variable real aparece recién con Railway en la Fase 3.

---

## 15. Riesgos y preguntas abiertas

### 15.1 Riesgos

| Riesgo                                                                     | Prob. | Impacto                              | Mitigación                                                                                         |
| -------------------------------------------------------------------------- | ----- | ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Se publica con datos de muestra                                            | Media | Alto (credibilidad, Competition Act) | `check:placeholders --strict` como gate de producción y `DevPlaceholderBadge`                      |
| Las imágenes de IA se perciben falsas o genéricas                          | Media | Medio                                | Reglas de §4.6, curaduría y reemplazo progresivo por fotos reales; el showcase real llega en F2-06 |
| Tagline o logo de baja calidad (JPG recortado de Instagram)                | Alta  | Medio                                | Recreación en SVG (F1-02) y confirmar el texto; opcionalmente un refresh del logo                  |
| **Bus factor:** todo en tu cuenta                                          | Media | Alto para Vero                       | `handover.md`, acceso de emergencia documentado y `.ca` a nombre de ella (CIRA)                    |
| Pocas reseñas o sin Google Business Profile, el SEO local no despega       | Alta  | Alto                                 | Priorizar Google Business Profile y reseñas (§9.3), que pesan más que el sitio                     |
| Navegadores viejos sin scroll-driven animations o View Transitions         | Baja  | Bajo                                 | Mejora progresiva; el contenido es completo sin efectos                                            |
| Productos de Cloudflare en beta (Email Service) o CLI nueva (`cf`)         | Media | Bajo                                 | Resend como default; fijar versiones y comandos en F0-03                                           |
| Bot Fight Mode o Turnstile bloquean usuarios o monitores                   | Baja  | Medio                                | BFM apagado; Turnstile en modo managed; monitorear la tasa de fallos                               |
| Cambios de planes gratuitos (Umami, UptimeRobot, Resend)                   | Media | Bajo                                 | Todas tienen alternativa gratis o barata; las integraciones están aisladas detrás de un helper     |
| Lighthouse dentro del presupuesto pero con lentitud en un dispositivo real | Baja  | Medio                                | Prueba en un Android de gama media (F1-15) y RUM de Cloudflare Web Analytics                       |
| Política de privacidad hecha por IA sin revisión legal                     | Media | Medio                                | Revisión profesional antes de F1-16                                                                |

### 15.2 Preguntas abiertas (no bloquean empezar la Fase 0)

**Para Vero, antes de F1-16:**

1. ~~Tagline completo del logo y archivo original en buena resolución.~~ Resuelto en F1-02: "Advanced Cleaning and Sanitization"; no hay archivo mejor.
2. Razón social y figura legal.
3. Teléfono; si usa SMS y/o WhatsApp; email real; horarios; tiempo de respuesta que puede prometer.
4. Lista real de servicios con qué incluye y qué no; cuál quiere vender más.
5. Ciudades y barrios que cubre.
6. Diferenciales y credenciales comprobables (seguro, WorkSafeBC, checks).
7. Años en el rubro, equipo y si quiere aparecer en About.
8. URLs de redes; si tiene Google Business Profile y cuántas reseñas.
9. Qué software usa para agenda y clientes (define F2-08, F3-03 y F3-07).
10. Quién figura como responsable de privacidad y qué contacto se publica.

**Para vos:** 11. ¿Cumplís los Canadian Presence Requirements de CIRA, o el titular del `.ca` es Vero? 12. ~~¿Repo privado o público?~~ Público (F0-03). 13. Disponibilidad de `veroscleaning.ca` y `.com` (no la consulté). 14. Fee y alcance del acuerdo de mantenimiento (§13.7).

---

## Anexo A: datos de muestra (`src/config/business.ts`, extracto)

```ts
import { P } from "./placeholders.ts";

export const business = {
  name: "Vero's Cleaning",
  legalName: P("LEGAL_NAME", "Vero's Cleaning"),
  tagline: "Advanced Cleaning and Sanitization", // texto definido con Vero (F1-02)
  phoneE164: P("PHONE", "+16045550123"), // 555-01XX: rango reservado para ficción
  whatsappE164: P("WHATSAPP", "+16045550123"),
  email: P("EMAIL", "hello@veroscleaning.ca"),
  responseTime: P("RESPONSE_TIME", "We usually reply within 2 hours"),
  hours: P("HOURS", [
    { days: ["Mo", "Tu", "We", "Th", "Fr"], opens: "08:00", closes: "18:00" },
    { days: ["Sa"], opens: "09:00", closes: "15:00" },
  ]),
  address: { locality: "Langley", region: "BC", country: "CA" }, // service-area business, sin calle
  // las áreas están en src/content/areas/ (F1-05)
  socials: P("SOCIALS", {
    instagram: "https://www.instagram.com/", // sin usuario inventado: podría ser de alguien
    facebook: "",
  }),
  credentials: [] as Credential[], // vacío hasta tener comprobante: nunca con datos de muestra en producción
  // valueProps: los 4 motivos de "Why Vero's", cada uno con su P() (F1-06)
} as const;
```

`P(key, sample)` devuelve el valor de muestra y lo registra. `check:placeholders --strict` falla si queda alguna llamada a `P()` o una entrada de `src/content/` con `placeholder: true`.

## Anexo B: versiones y servicios verificados (2026-12-19)

| Componente                                                                 | Versión o estado                                                                                                                               | Fuente                                      |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Astro                                                                      | 7.5.2. `security.csp` y la Fonts API son estables desde 6.0. Cloudflare compró Astro (16-ene-2026); sigue siendo MIT.                          | npm, docs.astro.build, cloudflare.com/press |
| @astrojs/cloudflare                                                        | 15.0.0: solo Workers, nueva CLI `cf` y `cloudflare.config.ts`. No hace falta en un sitio estático.                                             | docs.astro.build                            |
| Tailwind CSS                                                               | 4.3.5, con `@theme` CSS-first                                                                                                                  | npm, tailwindcss.com                        |
| Motion                                                                     | 15.0.3: `animate` mini 3.2 KB · `inView` 0.5 KB · `scroll` 3.8 KB                                                                              | motion.dev                                  |
| GSAP                                                                       | 3.15.1, 100 % gratis (incluye SplitText y ScrollTrigger) desde 2025                                                                            | gsap.com/standard-license                   |
| Scroll-driven animations                                                   | Baseline _newly available_ desde el 27-oct-2026 (Chrome 115, Safari 26, Firefox 159)                                                           | webstatus.dev                               |
| View Transitions cross-document                                            | Baseline _newly available_ desde el 8-dic-2026 (Chrome 126, Safari 18.2, Firefox 162)                                                          | MDN                                         |
| Node.js                                                                    | 26 "Lithium" Active LTS (desde el 28-oct-2026). Desde la v27, un major por año y todos LTS.                                                    | nodejs.org                                  |
| pnpm                                                                       | 12.30.1: `minimumReleaseAge` en minutos (default 1440), `allowBuilds`, `strictDepBuilds`                                                       | pnpm.io                                     |
| Vitest · Playwright · LHCI · axe · ESLint · eslint-plugin-astro · Prettier | 5.1.2 · 1.66.1 · 0.18.0 · 4.14.1 · 10.17.0 · 3.2.3 · 3.10.3                                                                                    | npm                                         |
| chrome-devtools-mcp · @playwright/mcp                                      | 1.17.0 · 0.0.88                                                                                                                                | GitHub                                      |
| schema.org                                                                 | No existe `HouseCleaning`; se usa `HomeAndConstructionBusiness`                                                                                | schema.org, Google Search Central           |
| Cloudflare Workers Free                                                    | 100K requests por día; static assets gratis e ilimitados; `_headers` hasta 100 reglas (no aplican a respuestas del Worker)                     | developers.cloudflare.com                   |
| Cloudflare Free (seguridad)                                                | Free Managed Ruleset; 1 regla de rate limiting; Turnstile gratis; Web Analytics sin cookies y **sin eventos**; Access gratis hasta 50 usuarios | developers.cloudflare.com                   |
| Cloudflare Email Service                                                   | Beta pública. En el plan Free solo envía a direcciones verificadas.                                                                            | developers.cloudflare.com/email-service     |
| Cloudflare Registrar                                                       | Soporta `.ca` (a costo); `.com` ~USD 11.17/año                                                                                                 | cloudflare.com/tld-policies                 |
| Railway                                                                    | Free (USD 0, USD 5/mes de uso, con sleep) · Hobby USD 5 · Pro USD 20                                                                           | railway.com/pricing                         |
| Resend                                                                     | Free 3.000/mes y 100/día · Pro USD 20 por 50K                                                                                                  | resend.com/pricing                          |
| Umami Cloud                                                                | Hobby gratis: 1 sitio, 100K eventos, 6 meses                                                                                                   | umami.is/pricing                            |
| UptimeRobot                                                                | Free con 50 monitores cada 5 min; uso comercial permitido                                                                                      | uptimerobot.com                             |
| GitHub Free (público)                                                      | Actions sin límite de minutos; Dependabot, branch protection, secret scanning, push protection y CodeQL sí (en privado no)                     | docs.github.com                             |
| Google Workspace (CA)                                                      | Business Starter: CAD 9.20 anual / CAD 11.00 flexible                                                                                          | workspace.google.com                        |

**Quedaron sin confirmar:** el precio exacto del `.ca` en Cloudflare (solo hay datos de un tracker de terceros), si Zoho Free está disponible en el datacenter de Canadá, y el comando exacto de la nueva CLI `cf` para desplegar un sitio estático (se resuelve en F0-03).
