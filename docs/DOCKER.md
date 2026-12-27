# Docker — bloody-manual

Guía para construir y ejecutar el tutorial Bloody Manual en contenedor con Docker y Docker
Compose.

## Requisitos

- Docker Engine 24+ con el daemon accesible (`docker info`).
- Docker Compose v2 (`docker compose version`) para el flujo con `docker-compose.yml`.
- Acceso a red durante el `docker build` (descarga de paquetes Debian, toolchain Blood 0.0.24
  y dependencias de `package.lock`).
- Puerto local libre para el mapeo (por defecto `8080`).

La imagen es **multi-stage**:

- **builder** (`node:22-bookworm`): instala Clang 16+ y lld (`clang-16`/`lld-16`, ya que
  bookworm trae clang 14 por defecto), Python 3, curl, git y `xz-utils`; instala Blood 0.0.24
  con el instalador oficial; ejecuta `blood pkg fetch`, `./scripts/odd.sh validate all` y
  `./scripts/build.sh`; genera `target/bloody-manual` y
  `web/assets/playground.wasm`.
- **runtime** (`debian:bookworm-slim`): solo copia el binario, `web/` y `content/` en `/app`,
  ejecuta como usuario no-root (`appuser`, UID 10001), expone el puerto `8080` y declara un
  `HEALTHCHECK` contra `/healthz`.

## Construcción

```sh
docker build -t bloody-manual:local .
```

El build compila el motor WebAssembly y el servidor Blood dentro de la etapa builder y
descarta las herramientas de compilación en la imagen final.

## Ejecución directa

```sh
docker run --rm --name bloody-manual -p 8080:8080 bloody-manual:local
```

Abre http://127.0.0.1:8080/ (redirige a `/es/`). Para escuchar solo en loopback del host:

```sh
docker run --rm --name bloody-manual -p 127.0.0.1:8080:8080 bloody-manual:local
```

El contenedor arranca con:

```text
./bloody-manual --host 0.0.0.0 --port 8080
```

`--host 0.0.0.0` es necesario dentro del contenedor para aceptar conexiones desde fuera del
namespace de red; en local sin contenedor el binario usa `127.0.0.1` por defecto.

## Docker Compose

```sh
docker compose up --build -d
docker compose ps
docker compose logs -f web
# parar y eliminar:
docker compose down
```

El servicio `web` publica `8080:8080`, usa `restart: unless-stopped`, declara el mismo
`healthcheck` y define las variables de entorno de la aplicación.

## Healthcheck

Dentro del contenedor se comprueba:

```sh
curl -fsS http://127.0.0.1:8080/healthz
```

La imagen declara un `HEALTHCHECK` cada 30 s (timeout 3 s, 3 reintentos, periodo inicial 5 s)
con `curl`; el estado se ve con `docker ps` (`healthy`/`unhealthy`) o `docker inspect`.

## Variables de entorno

| Variable | Valor por defecto en la imagen | Uso |
|----------|--------------------------------|-----|
| `HOST` | `0.0.0.0` | Interfaz de escucha del servidor |
| `PORT` | `8080` | Puerto HTTP interno |
| `BLOODY_MANUAL_CONTENT_DIR` | `/app/content` | Directorio de lecciones `.lesson` |
| `BLOODY_MANUAL_WEB_DIR` | `/app/web` | Directorio de assets estáticos (`assets/` incluido) |

> **Precedencia de `--host`/`--port` sobre el entorno**: el `CMD` de la imagen pasa
> explícitamente `--host 0.0.0.0 --port 8080`; los flags del CLI prevalecen sobre `HOST` y
> `PORT` del entorno. Para cambiar el puerto interno hay que sobrescribir el comando (por
> ejemplo, `--port 9090`) y mapear ese puerto; para cambiar solo el puerto publicado en el host
> basta con `-p 9090:8080`.

También se puede sobrescribir el comando de arranque, por ejemplo:

```sh
docker run --rm -p 9090:9090 bloody-manual:local --host 0.0.0.0 --port 9090
```

## Validación manual

Con el contenedor en marcha:

```sh
curl -fsS -i http://127.0.0.1:8080/healthz
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/es/
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/en/
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/es/ruta
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/es/lab
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/es/playground
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/styles.css
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/lab-presets.json
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/fonts/Anton-400.woff2
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/playground.wasm
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/media/hero-loop.mp4
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/media/hero-poster.jpg
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/media/level-0.jpg
curl -sS http://127.0.0.1:8080/es/ | grep -o 'site-footer__version">[^<]*'
curl -sS http://127.0.0.1:8080/es/ | grep -o 'v2\.0\.0 · MIT'
```

Resultados esperados: `/healthz` → `200` con cuerpo `ok\n` (dos bytes `ok` + salto de línea);
`/` → `302` a `/es/`; `/es/`, `/en/`, `/es/ruta`, `/es/lab` y `/es/playground` → `200` HTML;
`/assets/styles.css` → `200` `text/css`; `/assets/lab-presets.json` → `200` `application/json`;
`/assets/fonts/Anton-400.woff2` → `200` `font/woff2`; `/assets/playground.wasm` → `200`
`application/wasm`; `/assets/media/hero-loop.mp4` → `200` `video/mp4`;
`/assets/media/hero-poster.jpg` y `level-0.jpg` → `200` `image/jpeg`; assets inexistentes o
rutas sin idioma como `/ruta` o `/lab` → `404` localizada. El footer muestra
`<p class="site-footer__version">v2.0.0 · MIT</p>` en las páginas ES/EN. Los assets anidados
de `web/assets/` (`fonts/`, `media/`) se copian completos en `/app/web`.

Para probar el playground en navegador abre `/es/lab` o `/es/playground`, pulsa **Ejecutar**
y comprueba que aparece la salida del motor (`ok ...` / `summary`).

### Evidencia de verificación (build v2.0.0 final con QA y fixes #27/#28/#29)

Comandos ejecutados con Docker 29 sobre Linux `amd64` (el puerto 18080 estaba ocupado por
un proceso local, se usó 18084 como puerto libre en la reconstrucción final):

```sh
docker build -t bloody-manual:v2 .
docker run --rm --entrypoint ./bloody-manual bloody-manual:v2 --version
docker run -d --name bm-v2-final2 -p 127.0.0.1:18084:8080 bloody-manual:v2
docker inspect --format '{{.State.Health.Status}}' bm-v2-final2
docker exec bm-v2-final2 id
docker image ls bloody-manual:v2
curl -sS http://127.0.0.1:18084/es/ | grep -o 'site-footer__version">[^<]*'
```

Resultados observados (v2.0.0 final):

- `blood pkg fetch` → `pkg: 7 verified dependencies`; build completo OK; el binario del
  contenedor responde `bloody-manual 2.0.0` con `--version`.
- Contenedor `healthy` (healthcheck `curl /healthz` con `ExitCode: 0`, salida `ok\n`) y
  proceso como `uid=10001(appuser) gid=10001(appgroup)`.
- `docker image ls bloody-manual:v2`: **~158 MB de uso en disco / 44.4 MB de contenido**
  (`158 280 845` bytes en `docker image inspect`), con los 13 archivos de
  `web/assets/media/` y las 5 fuentes woff2 incluidos en `/app/web/assets/`.
- Curls en `127.0.0.1:18084`: `/healthz` → `200 text/plain` (`ok`); `/es/` → `200 text/html`
  (8302 bytes); `/en/` → `200 text/html` (8111 bytes); `/es/ruta` → `200 text/html`
  (12 827 bytes); `/es/lab` → `200 text/html` (5664 bytes); `/es/playground` → `200`;
  `/ruta` y `/lab` → `404` localizada;
  `/assets/fonts/Anton-400.woff2` → `200 font/woff2` (18 612 bytes);
  `/assets/lab-presets.json` → `200 application/json` (2900 bytes);
  `/assets/media/hero-loop.mp4` → `200 video/mp4` (1 054 800 bytes);
  `/assets/media/lab-poster.jpg` → `200 image/jpeg` (152 411 bytes);
  `/assets/media/level-0.jpg` → `200 image/jpeg` (259 017 bytes);
  `/assets/media/hero-poster.jpg` → `200 image/jpeg` (245 414 bytes);
  `/assets/styles.css` → `200 text/css` (57 574 bytes); `/assets/playground.wasm` →
  `200 application/wasm` (134 822 bytes).
- Footer en `/es/`, `/es/lab` y `/es/ruta`: `<p class="site-footer__version">v2.0.0 · MIT</p>`.
- `/es/lab` incluye `<figure class="lab__poster" aria-hidden="true">` con
  `src="/assets/media/lab-poster.jpg"` y el enlace de topbar
  `<a class="topbar__link" href="/es/lab" aria-current="page">Laboratorio</a>`;
  `/es/ruta` marca `aria-current="page"` en Ruta.
- Cabeceras: CSP con `media-src 'self'`, `nosniff`, `Referrer-Policy`,
  `Permissions-Policy` y `Cache-Control` (`no-store` HTML, `no-cache` estáticos).
- Playwright (Chromium headless) contra el contenedor: `/es/` carga fuente Anton (`fonts:
  loaded`), `video` con `hero-loop.mp4` (`readyState: 4`, petición de rango `206`), póster
  `hero-poster.jpg` 200 y `level-1.jpg` 200; `/es/lab` ejecuta el preset y devuelve
  `dbg: 42 / ok suma básica / summary: 1 passed, 0 failed` sin errores de página/consola.
- Precedencia verificada: con `-e PORT=9999`, el contenedor sigue escuchando en 8080 porque el
  `CMD` pasa `--port 8080`; `/proc/1/cmdline` es
  `./bloody-manual --host 0.0.0.0 --port 8080`.

## Tamaño y limpieza

- La etapa builder incluye Node, Clang/LLVM y la toolchain Blood, por lo que es grande; la
  imagen final parte de `debian:bookworm-slim` y solo conserva binario, `web/` y `content/`.
- Medición de referencia del build v2.0.0 final con medios Bloodshot y fixes de QA
  (`docker image ls` con Docker 29): **~158 MB de uso en disco** (~44.4 MB de contenido;
  `158 280 845` bytes). Consulta el valor actual con `docker image ls bloody-manual:local` y
  libera espacio con `docker image rm bloody-manual:local` o `docker builder prune`.

## Troubleshooting

- **`Cannot connect to the Docker daemon`**: arranca/activa Docker (`docker info` debe
  responder) y comprueba permisos del usuario sobre el socket.
- **`port is already allocated` / puerto 8080 ocupado**: publica otro puerto del host con
  `-p 9090:8080` (el contenedor sigue escuchando en 8080); si cambias también el puerto
  interno, sobrescribe el comando con `--port 9090` y mapea `-p 9090:9090` (el `--port` del
  `CMD` prevalece sobre `PORT`).
- **`--host` no reconocido**: el binario del backend debe incluir soporte para `--host`
  (backend v2); actualiza la rama antes de construir la imagen.
- **Fallo en `blood pkg fetch`**: revisa conectividad y la integridad de `package.lock`; el
  paso verifica los recibos de procedencia de dependencias antes de validar.
- **Build lento o agotado**: la primera construcción descarga imágenes base, paquetes y
  toolchain Blood; reintenta con más tiempo/red estable. Usa BuildKit si está disponible.
- **Healthcheck `unhealthy`**: revisa `docker logs bloody-manual`; comprueba que el proceso
  escucha en `0.0.0.0`/8080 dentro del contenedor y que `/healthz` responde con `curl`.
- **Permisos de escritura**: el proceso corre como `appuser` (UID 10001); `content/` y `web/`
  se copian al build y no requieren escritura en runtime.
