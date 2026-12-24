# Registro de evidencias

`report.mjs` lee un archivo JSON con este formato:

```json
{
  "proyecto": "Nombre del proyecto",
  "fecha": "2026-12-24",
  "perfil": "essential",
  "ia": false,
  "revision": "commit o versión",
  "evidencias": [
    {
      "id": "HWS-27002-01",
      "estado": "PASS",
      "evidencia": "gitleaks sobre código e historial, sin hallazgos",
      "fecha": "2026-12-24",
      "responsable": "Nombre o rol",
      "correccion": "Solo si falta algo"
    }
  ]
}
```

- PASS, FAIL y PARTIAL exigen evidencia y fecha. N/A y HUMAN REVIEW exigen motivo.
- Lo que no aparece queda en NOT TESTED.
- No guardes claves, datos personales ni capturas con información de clientes.
- La evidencia de un proyecto se guarda en su repositorio, nunca en esta biblioteca pública.
