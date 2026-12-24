# Solicitud de excepción

- **Control y severidad:**
- **Motivo:**
- **Riesgo si se acepta:**
- **Mitigación mientras dure:**
- **Vence:**
- **Persona que aprueba y fecha:**

Para un bloqueo automático, agrega la excepción a `.hws/exceptions.json` del proyecto:

```json
[
  {
    "control": "dependencias",
    "motivo": "No hay versión corregida",
    "mitigacion": "La función afectada está desactivada",
    "aprobadoPor": "Nombre de la persona responsable",
    "vence": "2027-01-31"
  }
]
```

El campo `control` usa el nombre que muestra `run-gates.mjs`. Al vencer, el bloqueo vuelve. Un agente no puede aprobar.
