# Sistema visual y UX — bloody-manual

> Referencias: ver `odd.config.json` → `design.references`.
> Este archivo es la fuente de verdad de tokens y principios visuales del proyecto.

## Principios

- Claridad antes que decoración.
- Jerarquía explícita (títulos, regiones, separadores, espaciado).
- Accesibilidad y contraste en todos los temas/entornos.
- Consistencia entre pantallas/vistas; los tokens viven en un único lugar.

## Tokens

Define aquí la paleta, tipografía, espaciado, radios, sombras y estados. Si el proyecto tiene un
archivo de tokens en código, enlázalo y evita duplicar valores a mano.

| Token | Valor | Uso |
|-------|-------|-----|
| `color.background` | `#...` | fondo principal |
| `color.foreground` | `#...` | texto principal |
| `color.muted` | `#...` | texto secundario |
| `color.accent` | `#...` | acciones/énfasis |
| `color.danger` | `#...` | errores/alertas |
| `color.success` | `#...` | estados correctos |
| `space.1` | `...` | espaciado base |

## Tipografía

- Familia(s), tamaños, pesos y usos (títulos, cuerpo, datos, código).
- Reglas de mayúsculas/truncado/alineación numérica.

## Componentes y regiones

- Contenedores/tarjetas: borde, título, divisor, padding y separación.
- Botones/controles/inputs y estados (hover, focus, disabled, error).
- Tablas/listas y estados vacíos/carga/error.
- Gráficos/indicadores: tipos, escalas, umbrales de color y leyendas.

## Movimiento y transiciones

- Duraciones, curvas y cuándo animar. Respeta preferencias de movimiento reducido.

## Accesibilidad

- Contraste mínimo, foco visible, navegación por teclado, textos alternativos y tamaños mínimos.

## Referencias y capturas

- Enlaces/referencias externas de `odd.config.json` → `design.references`.
- Capturas de referencia en `docs/screenshots/`.

## Checklist de diseño para PRs

- [ ] Usa tokens existentes (sin colores/tamaños hardcodeados).
- [ ] Regiones delimitadas y con jerarquía clara.
- [ ] Estados vacío/error/carga definidos.
- [ ] Probado en los tamaños/entornos de `docs/QA.md`.
- [ ] Captura actualizada si afecta a README/QA.
