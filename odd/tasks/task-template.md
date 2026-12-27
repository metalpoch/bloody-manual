# Tarea — <título corto>

- **Rol**: implementer | reviewer | qa | docs | orchestrator
- **Rama**: `<tipo>/<area>-<descripcion>` (base: `dev`)
- **Worktree / panel**: `<nombre>` / `mb-<N>`
- **Hito / issue**: `docs/PLAN.md` → `<vX.Y.Z>` / `#<issue>`

## Alcance de archivos

Puedes tocar:
- `ruta/1`
- `ruta/2`

NO toques (otros agentes los tienen asignados):
- `ruta/3`
- `ruta/4`

## Contexto

<Qué existe hoy, qué problema resuelve esta tarea, enlaces a docs/código relevantes.>

## Requisitos

1. <Requisito funcional concreto>
2. <Comportamiento en errores/vacíos/límites>
3. <Pruebas necesarias>
4. <Documentación a actualizar si está en tu alcance>

## Criterios de aceptación

- [ ] <Criterio verificable 1>
- [ ] <Criterio verificable 2>
- [ ] Sin cambios fuera del alcance ni archivos temporales
- [ ] `./scripts/odd.sh validate all` en verde (o comandos indicados)

## Verificación sugerida

```sh
./scripts/odd.sh validate all
# comandos concretos / prueba manual / tamaños o entornos:
```

## Entrega

- Commits en conventional-commits (`es`), rama pusheada.
- PR a `dev` con `gh pr create` y cuerpo detallado.
- Reporte al orquestador: `hc send t1 "resumen breve + URL del PR (o bloqueo concreto)"`.
