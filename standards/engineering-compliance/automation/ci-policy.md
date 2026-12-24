# Uso en GitHub Actions

El flujo reutilizable está en `.github/workflows/hws-quality-gates.yml`. Cada proyecto lo llama con un commit fijo:

```yaml
name: Calidad
on:
  pull_request:
permissions:
  contents: read
jobs:
  hws:
    uses: DecqantsnewME2026/hws-prompt-library/.github/workflows/hws-quality-gates.yml@COMMIT_COMPLETO
    with:
      standard-ref: COMMIT_COMPLETO
      working-directory: .
```

Reemplaza `COMMIT_COMPLETO` por el mismo commit de 40 caracteres en los dos lugares.

## Reglas

- Permiso de solo lectura y sin secretos del proyecto.
- Acciones fijadas por commit y gitleaks comprobado con su huella SHA-256.
- No publica, no fusiona y no comenta.
- Para que bloquee la fusión, el titular debe marcarlo como control obligatorio en la rama principal.
- Los repositorios privados consumen los minutos incluidos en su plan de GitHub. Revisa el límite antes de activarlo.
- Las pruebas de navegador necesitan que el proyecto instale sus navegadores. Si no lo hace, ese paso falla y se corrige en el proyecto.
