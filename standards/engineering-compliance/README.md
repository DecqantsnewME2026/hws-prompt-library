# Estándar de ingeniería y cumplimiento de HWS

Versión 1.0.0. Controles propios de HWS, ordenados según 15 normas ISO y seis referencias abiertas. Sirve para cualquier proyecto y para Claude Code, Codex u otros agentes.

HWS no está certificada en estas normas. Este material no acredita cumplimiento ISO.

## Por dónde empezar

1. Elige el perfil en [APPLICABILITY.md](./APPLICABILITY.md).
2. Lee [STANDARD.md](./STANDARD.md): etapas, estados y bloqueos.
3. Abre solo los checklists que correspondan al cambio.
4. Corre los controles automáticos desde la carpeta del proyecto:

```powershell
node C:\ruta\hws-prompt-library\standards\engineering-compliance\automation\run-gates.mjs
```

5. Registra evidencias con [evidence-register.md](./templates/evidence-register.md) y genera el reporte con `automation/report.mjs`.

## Qué hay en cada archivo

| Ruta | Contenido |
|---|---|
| [REFERENCES.md](./REFERENCES.md) | Ediciones consultadas, enlaces oficiales y límites |
| `controls.json` | Fuente única de los 65 controles |
| `checklists/` | Un archivo por norma, generado desde `controls.json` |
| `profiles/` | Essential, Professional, Signature, Custom Software y módulo AI |
| `templates/` | Reporte, riesgos, publicación, evidencias, incidente y excepción |
| `automation/` | [Bloqueos](./automation/quality-gates.md), [uso en GitHub Actions](./automation/ci-policy.md) y pruebas |

## Cambiar un control

Edita `controls.json`, corre `node automation/build-checklists.mjs` y después `node --test automation/standard.test.mjs`. Anota el cambio en [CHANGELOG.md](./CHANGELOG.md).
