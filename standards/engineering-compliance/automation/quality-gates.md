# Bloqueos de calidad

`run-gates.mjs` usa los scripts de `package.json` y no instala nada.

| Control | Qué corre | Si falla |
|---|---|---|
| `secretos` | gitleaks sobre el historial. Sin gitleaks, busca patrones conocidos en los archivos y queda PARTIAL | Bloquea |
| `dependencias` | `npm audit` | Bloquea con vulnerabilidades críticas. Las altas quedan PARTIAL |
| `build` | `build` | Bloquea |
| `tipos` | `typecheck`, `type-check` o `check-types` | Bloquea |
| `lint` | `lint` | Avisa |
| `unitarias` | `test:unit` o `test` | Bloquea |
| `integracion` | `test:integration` | Bloquea |
| `e2e` | `test:e2e`, `e2e` o `test:web` | Bloquea |
| `accesibilidad` | `test:a11y` | Avisa |
| `rendimiento` | `test:perf` o `lhci` | Avisa |

Un script que no existe aparece como NOT TESTED. No bloquea solo, pero la persona que aprueba debe verlo.

Para correr una parte:

```powershell
node automation\run-gates.mjs --dir C:\ruta\proyecto --only secretos,build
```

El resultado automático no reemplaza la revisión de permisos, privacidad, textos ni diseño. Una alerta de secretos o dependencias se confirma antes de reportarla como vulnerabilidad.

## Límites conocidos

- La auditoría de dependencias cubre npm. Otros lenguajes necesitan su propia herramienta.
- `npm audit` consulta el registro de npm y envía la lista de paquetes instalados.
- El análisis estático depende del linter del proyecto.
