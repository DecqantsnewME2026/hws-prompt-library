# Biblioteca global de HWS

Repositorio público con los prompts, skills y estándares de HWS Soluciones. Nunca guardes aquí claves, datos de clientes, evidencias ni hallazgos de un proyecto.

## Estándar de ingeniería y cumplimiento

Aplica `standards/engineering-compliance/` a los proyectos de HWS:

1. Identifica el perfil con `APPLICABILITY.md`. Si hay IA, suma el módulo AI.
2. Lee la tabla «Profundidad según el cambio» de `STANDARD.md` y abre solo los checklists que indique. No hagas una auditoría completa por un cambio menor.
3. Corre `automation/run-gates.mjs` con las herramientas que ya tenga el proyecto.
4. Registra evidencias reales en el repositorio del proyecto. Sin verificación, el estado es NOT TESTED.
5. Usa HUMAN REVIEW para decisiones legales, contables, comerciales o del titular.
6. No apruebes excepciones, no publiques y no afirmes que HWS o un sitio cumple o tiene certificación ISO.

## Al editar este repositorio

- `controls.json` es la fuente de los checklists. No los edites a mano.
- Antes de proponer un cambio corre `node standards/engineering-compliance/automation/build-checklists.mjs --check` y `node --test standards/engineering-compliance/automation/standard.test.mjs`.
- Trabaja en una rama y abre un Pull Request. No fusiones sin aprobación.
