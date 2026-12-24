# Estándar

## Relación con las reglas que ya existen

Este estándar ordena y registra. No reemplaza lo que ya funciona.

| Tema | Regla vigente |
|---|---|
| Endurecimiento y control previo a publicar | [Seguridad Avanzada V3](../../skills/advanced-security-v3/SKILL.md) |
| Control de salida a producción y puntaje | [Prompt 09](../../texto/09-produccion-y-seguridad.txt) y skill `hws-production-readiness` |
| Diseño y experiencia | [Prompt 08, estándar global de diseño](../../texto/08-estandar-global-diseno-ux.txt) |
| Coste y profundidad del trabajo | Skill `modo-stark` |
| Controles de seguridad, pruebas externas e informe | [Skill hws-security-standard](../../skills/hws-security-standard/SKILL.md) |
| Anti clonación, política de rastreadores y abuso de costos | [Skill hws-website-protection](../../skills/hws-website-protection/SKILL.md) |

Si dos reglas chocan, mandan los documentos del proyecto, después las reglas globales de HWS y después este estándar. Ninguna autoriza por sí sola a publicar, gastar, enviar mensajes o cambiar un diseño aprobado.

## Tipos de control

| Tipo | Significado |
|---|---|
| `HWS` | Control interno que HWS decidió aplicar |
| `REC` | Recomendación técnica con apoyo en OWASP, WCAG, NIST o Web Vitals |
| `NORMATIVO` | Requisito leído en el texto de la norma, con su fuente |

La versión 1.0.0 no tiene controles `NORMATIVO`. HWS consultó las fichas públicas de ISO, no los textos completos. Para agregar uno hace falta acceso legítimo a la norma y completar el campo `fuente` sin copiar el texto.

## Etapas

| Etapa | Qué se decide | Salida mínima | Prompts |
|---|---|---|---|
| 1. Diagnóstico y requisitos | Perfil, alcance, datos y usuarios | Alcance aprobado e inventario de datos | 10, 11 |
| 2. Arquitectura y riesgos | Amenazas, entornos y recuperación | Registro de riesgos | 20, 23 |
| 3. Diseño y experiencia | Tareas, estados y accesibilidad | Diseño aprobado | 08, 12 |
| 4. Desarrollo seguro | Validación, permisos y secretos | Cambio revisable | 14, 21 |
| 5. Pruebas | Flujos críticos y regresiones | Resultados fechados | 00, 19, 29 |
| 6. Auditoría previa | Bloqueos y excepciones | Reporte | 09, 20 |
| 7. Publicación | Autorización y vuelta atrás | Lista de publicación completa | 24, 31 |
| 8. Monitoreo y mantenimiento | Alertas, incidentes y solicitudes | Registro de servicio | 25 |
| 9. Mejora continua | Causas y prioridades | Acción correctiva con responsable | 25, 40 |

Cada control indica su etapa en `controls.json`.

## Estados

| Estado | Cuándo usarlo |
|---|---|
| PASS | Se verificó y hay evidencia fechada de la revisión evaluada |
| FAIL | Se probó y no cumple |
| PARTIAL | Cumple una parte. La evidencia dice cuál falta |
| NOT TESTED | No se verificó. Nunca cuenta como aprobado |
| N/A | No aplica, con motivo |
| HUMAN REVIEW | Necesita una persona: legal, contable, comercial o titular |

## Severidad y bloqueo

- **Crítica:** bloquea la publicación mientras no sea PASS o N/A justificado.
- **Alta:** se corrige antes de publicar o se acepta con una excepción aprobada.
- **Media:** se corrige con fecha y responsable.
- **Baja:** entra en la mejora continua.

Una excepción necesita motivo, mitigación, una persona que la apruebe y fecha de vencimiento. Un agente puede redactarla, pero no aprobarla.

## Indicador interno

`report.mjs` suma los controles aplicables con peso 8, 4, 2 y 1 según severidad. PASS vale completo, PARTIAL la mitad y el resto cero. Mide cuánto se verificó según HWS. No es un porcentaje de cumplimiento ISO y no levanta un bloqueo. El puntaje de salida a producción sigue siendo el de `hws-production-readiness`.

## Profundidad según el cambio

| Cambio | Qué revisar |
|---|---|
| Texto, foto o dato | Secretos, compilación y página afectada |
| Componente o estilo | Lo anterior, accesibilidad y tamaños de pantalla |
| Formulario, API, cuenta, pago o dato personal | 27001, 27002, 27034, 27701 y pruebas de integración |
| Función de IA | Lo que corresponda y 42001 |
| Primera publicación o cambio de arquitectura | Perfil completo |
