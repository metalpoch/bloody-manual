# Plan de QA — bloody-manual

> Configuración: `odd.config.json` → `qa`. Este documento registra el plan y los resultados
> reales de cada hito/release.

## Validación automática

```sh
./scripts/odd.sh validate all
```

| Comando | Definición en `odd.config.json` |
|---------|----------------------------------|
| check | `(sin definir)` |
| test | `(sin definir)` |
| lint | `(sin definir)` |
| build | `(sin definir)` |

## Entornos

- `qa.environments`: <entornos/sistemas/tamaños donde se prueba>.
- Requisitos previos: <toolchain, servicios, datos de prueba>.

## Matriz de pruebas

| ID | Caso | Tipo | Entorno | Esperado | Resultado | Evidencia |
|----|------|------|---------|----------|-----------|-----------|
| E1 | Arranque desde cero | humo | local | inicia sin errores | pendiente | ... |
| F1 | Flujo principal | funcional | local | completa el recorrido | pendiente | ... |
| N1 | Entrada inválida / vacío | límites | local | error/vacío controlado | pendiente | ... |
| V1 | Revisión visual | visual | <tamaños/entornos> | según `docs/DESIGN.md` | pendiente | captura `docs/screenshots/...` |

> Añade los casos concretos de tu proyecto. Marca cada uno como `OK`, `FALLA` o `NO PROBADO`
> (con motivo).

## Checklist de interfaz (si aplica)

- [ ] Regiones delimitadas y títulos legibles.
- [ ] Sin desbordes/truncados feos en los tamaños objetivo.
- [ ] Estados vacío/error/carga correctos.
- [ ] Colores/umbrales según `docs/DESIGN.md`.
- [ ] Captura real guardada en `docs/screenshots/` y referenciada en README/QA.

## Capturas

Las capturas viven en `docs/screenshots/`. Usa nombres descriptivos (`dashboard.png`,
`flujo-principal.png`) y evita rutas temporales en documentación.

## Incidencias

| ID | Severidad | Descripción | Estado | PR/enlace |
|----|-----------|-------------|--------|-----------|
| I1 | bloqueante/mayor/menor/cosmética | ... | abierta/resuelta | ... |

## Resultados por release

### v0.1.0 — <fecha>

- Validación automática: <resultado>.
- Casos ejecutados: <n>/<total>; incidencias bloqueantes: <n> (resueltas: <sí/no>).
- Capturas: <enlaces>.
- Veredicto QA: <APTO / APTO CON RESERVAS / NO APTO>.
