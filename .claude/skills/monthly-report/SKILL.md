---
name: monthly-report
description: Build the monthly website report for Vero in Spanish (reports/YYYY-MM.md) from the numbers the developer pastes (Umami, Cloudflare Web Analytics, UptimeRobot, list of changes), compared with last month's report. Use for task OP-R or when asked for the monthly report.
argument-hint: <YYYY-MM>
model: haiku
effort: low
---

# Monthly report $ARGUMENTS

Write in simple Spanish for a small-business owner: no jargon, one page at most. Never invent numbers.

## Inputs

- The numbers the developer pasted in the conversation: visits, contacts by channel (call / SMS / WhatsApp / email), Google Business Profile visits, uptime, Core Web Vitals (p75), changes made this month.
- The previous report in `reports/` (the latest `YYYY-MM.md` before $ARGUMENTS), for the "Mes anterior" column. If there is none, write "—".
- Template: `docs/runbook/monthly.md` if it exists; otherwise the one below (plan §13.6).

If a number is missing, write "sin dato" and list it at the end under "Datos faltantes". Do not estimate.

## Calculations

- Tasa de contacto = contactos totales / visitas, as a percentage with one decimal.
- Estado general: 🟢 if uptime ≥ 99.9 % and CWV green and no open incidents; 🟡 if one of them fails; 🔴 if the site was down > 1 h or there was a security incident.

## Template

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

## Output

Save to `reports/$ARGUMENTS.md`, show it to the developer, and remind them that the PDF for Vero is exported from that file.
