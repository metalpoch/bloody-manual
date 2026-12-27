# Tarea — Comparador Go ↔ Blood: backend Blood

- **Rol**: implementer
- **Rama**: `feat/go-compare-backend` (base: `dev`)
- **Panel**: `mb-2`
- **Contrato**: `docs/GO-COMPARE.md`

## Alcance

Puedes tocar: `app/**` (nuevo `app/src/go_compare.blood`, `view.blood`, `site.blood`, `i18n.blood`, `site_tests.blood` y tests).
NO toques: `web/**`, `docs/**` (salvo nada), `content/**`, `engine/**`, `motion/**`, `scripts/**`, `odd.config.json`, `workspace.blood`.

## Requisitos

1. Implementar `/{lang}/go` según `docs/GO-COMPARE.md`: 14 casos bilingües ES/EN completos y
   verificados, página `data-page="go"`, índice de anchors, grid Go/Blood, notas y veredicto.
2. Enlace `Go` en topbar (entre Ruta y Laboratorio, `aria-current="page"` en /go), selector de
   idioma conserva /go, banner `.go-banner` en `/ruta` y CTA `.btn--ghost` a `/go` en
   `.closing-band` de landing. Textos i18n ES/EN.
3. **Verificar cada ejemplo**:
   - Blood: valida sintaxis/compilación con `blood check`/`blood test` real 0.0.24 en un paquete
     temporal fuera del repo (TMPDIR=$HOME/.tmp; puedes borrar el temp después); usa APIs
     reales (`blood show`, `blood guide`, contenido existente). Marca `bloodrun` solo si cumple
     `docs/CONTENT.md` §6 y ejecuta en el motor; si no, `language-blood`.
   - Go: el compilador está en `$HOME/.g/go/bin/go` (añade `$HOME/.g/go/bin` al PATH; `go version`
     debe dar 1.26+). Valida con `gofmt -w`/`go vet`/`go test` en un temporal de `$HOME/.tmp`
     (fuera del repo); si el binario no estuviera disponible, repórtalo como bloqueo con evidencia
     en lugar de inventar resultados. Snippets idiomáticos de Go 1.22+.
   - Escapa `<>&"` en el HTML de los codeblocks.
4. Tests en `app/src/site_tests.blood`: ruta /es/go y /en/go 200, 14 artículos/ids/anchor,
   code classes Go/Blood/bloodrun, escape, títulos y textos ES/EN, topbar Go aria-current,
   language switch, banner ruta, CTA landing, 404. Mantén el resto de tests verde.
5. `./scripts/odd.sh validate all` verde (TMPDIR=$HOME/.tmp). Commits conventional-commits
   (`es`), push, PR a `dev`, reporte `hc send t10x "resumen + URL PR"`. No subagentes.
