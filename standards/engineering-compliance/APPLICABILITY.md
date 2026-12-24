# Aplicabilidad

## Elegir el perfil

| Perfil | Plan de HWS | Úsalo cuando |
|---|---|---|
| [Essential](./profiles/essential.md) | Esencial | El sitio informa y recibe contactos |
| [Professional](./profiles/professional.md) | Profesional | Hay más páginas, integraciones o mantenimiento |
| [Signature](./profiles/signature.md) | Superior | El proyecto necesita regresión, resiliencia y revisión avanzada |
| [Custom Software](./profiles/custom-software.md) | Proyecto propio | Hay cuentas, datos, pagos u operaciones a medida |
| [Módulo AI](./profiles/ai-module.md) | Cualquiera | Hay agentes, chatbots o contenido generado para clientes |

El riesgo manda sobre el precio. Un sitio Esencial que guarda datos personales cumple los mismos controles críticos que un proyecto propio. Si un control no corresponde, se marca N/A con su motivo.

Cada perfil incluye los controles del anterior. El módulo AI se suma con `"ia": true` en el registro de evidencias.

## Normas según la situación

| Situación | Checklists |
|---|---|
| Todo proyecto | [25010](./checklists/iso-25010.md), [27002](./checklists/iso-27002.md), [29119](./checklists/iso-29119.md), [12207](./checklists/iso-12207.md) |
| Interfaz nueva o rediseño | [9241-210](./checklists/iso-9241-210.md) |
| Código propio | [5055](./checklists/iso-5055.md), [27034](./checklists/iso-27034.md) |
| Datos personales o medición | [27701](./checklists/iso-27701.md) |
| Cuentas, proveedores o accesos | [27001](./checklists/iso-27001.md), [27017](./checklists/iso-27017.md) |
| Riesgos y excepciones | [31000](./checklists/iso-31000.md) |
| Soporte, caídas y respaldo | [20000-1](./checklists/iso-20000-1.md), [22301](./checklists/iso-22301.md) |
| Entrega y reclamos | [9001](./checklists/iso-9001.md) |
| Inteligencia artificial | [42001](./checklists/iso-42001.md) |

Esta tabla ayuda a cargar solo lo necesario. La lista exacta por perfil sale de `controls.json`.
