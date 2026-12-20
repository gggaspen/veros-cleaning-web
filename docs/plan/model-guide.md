# Guía rápida: qué modelo y qué effort usar en cada sesión

> Verificada contra la documentación oficial de Claude Code y de los modelos el 2026-12-19.
> Vive en el repo como `docs/plan/model-guide.md` desde F0-02 (2026-12-20); el original de `_veritoito` quedó archivado. `/close-task` la mantiene sincronizada con [`session-prompts.md`](session-prompts.md).

## 1. Los 4 perfiles

| Perfil          | Modelo · effort       | Comando para arrancar la sesión         | Para qué                                                                                                       |
| --------------- | --------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 🔴 **Crítico**  | Fable 5.2 · `high`    | `claude --model fable --effort high`    | Specs con threat model, seguridad, backend con datos personales, el momento "wow" (hero), QA final, incidentes |
| 🟠 **Estándar** | Opus 5.5 · `high`     | `claude --model opus --effort high`     | La mayoría de la implementación: componentes con lógica, CI/CD, harness, upgrades                              |
| 🟡 **Liviano**  | Sonnet 5.5 · `medium` | `claude --model sonnet --effort medium` | Páginas de contenido, SEO, checklists de configuración, mantenimiento mensual                                  |
| 🟢 **Mecánico** | Haiku 5.5 · `low`     | `claude --model haiku --effort low`     | Reportes con datos que ya tenés, cambios de un dato puntual (teléfono, horario)                                |

- **Modo plan:** cuando el prompt dice "plan mode al inicio", agregá `--permission-mode plan` al comando, o cambiá de modo con `Shift+Tab` dentro de la sesión. Claude propone un plan, vos lo aprobás y recién ahí edita.
- **Si no tenés Fable o no querés gastar créditos extra:** usá 🔴 Crítico con **Opus 5.5 · `xhigh`** (`claude --model opus --effort xhigh`). Es el mejor sustituto.

## 2. Cómo se configura y qué conviene evitar

- **`claude --model X --effort Y` al arrancar** aplica solo a esa sesión. Es la forma recomendada.
- **Dentro de la sesión:**
  - `/effort low|medium|high|xhigh|max` cambia el esfuerzo (`/effort auto` vuelve al default).
  - `/model` abre el selector; apretando `s` el cambio vale solo para la sesión.
  - ⚠️ **`/model opus` (con argumento) guarda el modelo en tus settings de usuario** y queda para todas las sesiones siguientes.
- **El default de Claude Code es effort `medium`** para Fable 5.2, Opus 5.5, Sonnet 5.5 y Haiku 5.5. Por eso los perfiles 🔴 y 🟠 tienen que pedir `high` de forma explícita.
- ⚠️ **No definas `CLAUDE_CODE_EFFORT_LEVEL`** como variable de entorno global: tiene prioridad sobre todo lo demás y anula los perfiles.
- **No uses `/fast`** salvo en un incidente urgente. En los planes de suscripción se paga solo con _usage credits_, no entra en los límites incluidos, y activarlo a mitad de una conversación la vuelve a facturar completa.
- **Evitá `max`.** La documentación avisa que rinde poco más que `xhigh` y tiende a sobrepensar. Reservalo para un problema que `xhigh` no resolvió.
- **`opusplan`** (`claude --model opusplan`) usa Opus en plan mode y Sonnet para ejecutar. Es un 🟠 "económico": sirve si estás cerca del límite semanal y la tarea es de implementación directa.

## 3. Costo relativo y límites

| Modelo     | Precio de API, por millón de tokens (input / output) | Relativo a Opus |
| ---------- | ---------------------------------------------------- | --------------- |
| Fable 5.2  | USD 8 / 40                                           | ×2              |
| Opus 5.5   | USD 4 / 20                                           | ×1              |
| Sonnet 5.5 | USD 2 / 10                                           | ×0.5            |
| Haiku 5.5  | USD 0.10 / 0.50                                      | ×0.025          |

- **En suscripción** (Pro, Max, Team y otros) no pagás por token: consumís un **límite de sesión y uno semanal compartidos entre todos los modelos**. Cambiar de modelo no resetea el límite, pero un modelo más barato lo consume más lento. Si aparece un aviso de límite _de un modelo_ ("You've hit your Opus limit"), podés pasar a otra familia.
- **Fable 5.2:** según el plan y el tipo de asiento, su uso **puede cobrarse de usage credits en vez de los límites incluidos**, y no es el modelo por defecto en ningún plan. Antes de la primera sesión 🔴, abrí `/model` para confirmar que lo tenés y cómo se cobra en tu cuenta. Si se cobra aparte y no querés pagarlo, usá el sustituto (Opus 5.5 · `xhigh`).
- **Mayor effort = más tokens = más consumo de límite.** Por eso el default de los perfiles es `high` y no `xhigh`.

## 4. Cuándo subir o bajar de perfil

**Subí un escalón** (o subí el effort un nivel dentro del mismo modelo) si:

- el mismo test o error falla **2 veces** por la misma causa;
- Claude da vueltas en círculo, deshace su propio trabajo o propone cambios que contradicen la spec;
- la tarea resultó tocar seguridad, datos personales o pagos aunque no lo pareciera;
- el resultado visual o de copy es mediocre después de una iteración.

**Bajá un escalón** si:

- la tarea resultó ser solo texto, datos o configuración guiada;
- es una continuación con el plan ya resuelto (un 🔴 de spec se implementa con 🟠).

**Cambiar dentro de la sesión:** `/model` (apretando `s`) y `/effort`. El contexto se mantiene, pero cambiar de modelo invalida la caché, así que hacelo pocas veces.

**Si el cambio de perfil es permanente** para esa tarea, que `/close-task` lo actualice en la tabla de abajo y en el encabezado del prompt.

## 5. Tabla por sesión

| ID           | Tarea                           | Perfil                              | Modelo · effort     | Plan mode              |
| ------------ | ------------------------------- | ----------------------------------- | ------------------- | ---------------------- |
| F0-01        | Cuentas, dominio, DNS           | 🟡                                  | Sonnet 5.5 · medium | —                      |
| F0-02        | Scaffold y harness              | 🟠                                  | Opus 5.5 · high     | Sí                     |
| F0-03        | CI/CD y entornos                | 🟠                                  | Opus 5.5 · high     | Sí                     |
| F0-04a       | Seguridad: spec                 | 🔴                                  | Fable 5.2 · high    | — (la spec es el plan) |
| F0-04b       | Seguridad: implementación       | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-01        | Tokens y tipografías            | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-02        | Logo SVG                        | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-03        | Layout                          | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-04        | Sistema de contacto             | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-05        | Contenido y placeholders        | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-06        | Home sin motion                 | 🟠                                  | Opus 5.5 · high     | Sí                     |
| F1-07        | Motion y Swirl Reveal           | 🔴                                  | Fable 5.2 · high    | Sí                     |
| F1-08        | Servicios y view transitions    | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-09        | About, Areas, Contact, 404      | 🟡                                  | Sonnet 5.5 · medium | —                      |
| F1-10        | Privacidad                      | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-11        | Microinteracciones              | 🟠                                  | Opus 5.5 · high     | —                      |
| F1-12        | Imágenes con IA                 | 🟡                                  | Sonnet 5.5 · medium | —                      |
| F1-13        | SEO técnico                     | 🟡                                  | Sonnet 5.5 · medium | —                      |
| F1-14        | Analytics                       | 🟡                                  | Sonnet 5.5 · medium | —                      |
| F1-15        | QA integral                     | 🔴                                  | Fable 5.2 · high    | —                      |
| F1-16        | Lanzamiento                     | 🟠                                  | Opus 5.5 · high     | —                      |
| F2-01        | Cotización: spec                | 🔴                                  | Fable 5.2 · high    | —                      |
| F2-02        | Formulario: UI                  | 🟠                                  | Opus 5.5 · high     | —                      |
| F2-03        | Formulario: backend             | 🔴                                  | Fable 5.2 · high    | —                      |
| F2-04        | SPF, DKIM, DMARC                | 🟡                                  | Sonnet 5.5 · medium | —                      |
| F2-05        | Reseñas reales                  | 🟡                                  | Sonnet 5.5 · medium | —                      |
| F2-06        | Galería antes/después           | 🟠                                  | Opus 5.5 · high     | —                      |
| F2-07        | Páginas por ciudad              | 🟡                                  | Sonnet 5.5 · medium | —                      |
| F2-08        | Routing de leads                | 🟠 (spec 🔴 si hay datos sensibles) | Opus 5.5 · high     | —                      |
| F3-0Xa       | Spec de una extensión           | 🔴                                  | Fable 5.2 · high    | —                      |
| F3-0Xb+      | Implementación de una extensión | 🟠                                  | Opus 5.5 · high     | Sí                     |
| OP-M         | Mantenimiento mensual           | 🟡                                  | Sonnet 5.5 · medium | —                      |
| OP-R         | Reporte mensual                 | 🟢                                  | Haiku 5.5 · low     | —                      |
| OP-U         | Upgrade de versión major        | 🟠                                  | Opus 5.5 · high     | Sí                     |
| OP-C         | Cambio de contenido             | 🟡 (🟢 si es un dato puntual)       | Sonnet 5.5 · medium | —                      |
| OP-I         | Incidente                       | 🔴 (o Opus 5.5 · xhigh)             | Fable 5.2 · high    | —                      |
| OP-P         | Revisión trimestral             | 🟠                                  | Opus 5.5 · high     | —                      |
| Continuación | Retomar una tarea               | El de la tarea                      | —                   | —                      |

**Uso estimado hasta el MVP (Fase 0 y 1, unas 21 sesiones):** 3 🔴, 13 🟠 y 5 🟡. El 🔴 se concentra donde un error es caro: seguridad, el hero y la QA final.

## 6. Subagentes y skills del repo

Se configuran en el frontmatter de `.claude/agents/*.md` o de `SKILL.md`, con los campos `model` y `effort`. Pisan lo que tenga la sesión.

| Archivo                          | `model`               | `effort` | Por qué                                                          |
| -------------------------------- | --------------------- | -------- | ---------------------------------------------------------------- |
| `agents/security-reviewer.md`    | `opus`                | `high`   | Encontrar problemas sutiles vale el costo                        |
| `agents/a11y-reviewer.md`        | `sonnet`              | `high`   | Checklist amplio, razonamiento moderado                          |
| `agents/perf-reviewer.md`        | `sonnet`              | `medium` | Comparar contra el presupuesto es mecánico                       |
| `skills/monthly-report/SKILL.md` | `haiku`               | `low`    | Formatear datos que ya están                                     |
| `skills/close-task/SKILL.md`     | `inherit` (sin fijar) | —        | Usa el modelo de la sesión, que ya tiene el contexto de la tarea |
| `skills/audit/SKILL.md`          | `inherit`             | —        | Corre herramientas; el análisis lo hacen los subagentes          |

## 7. Higiene de sesión (vale más que elegir bien el modelo)

- **Una tarea por sesión.** Contexto limpio significa menos errores y menos consumo.
- **Dale el plan entero de entrada.** Los prompts ya apuntan a las secciones justas; no los recortes.
- **Si el contexto se llena:** hacé un cierre parcial (§2.2 de los prompts) y abrí una sesión nueva con el prompt de Continuación, en lugar de seguir arrastrando.
- **Sin pedidos sueltos fuera del prompt a mitad de tarea.** Si surge algo nuevo, que `/close-task` lo registre como tarea nueva.

---

**Sin confirmar en la documentación:**

- qué planes incluyen Fable 5.2 y si se cobra de credits (verificalo con `/model` en tu cuenta);
- si `max` se acepta en la clave `effortLevel` de settings (no lo necesitamos: usamos flags).
