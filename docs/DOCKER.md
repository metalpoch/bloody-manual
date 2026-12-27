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
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/fonts/Anton-400.woff2
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/assets/playground.wasm
```

Resultados esperados: `/healthz` → `200` con cuerpo `ok
`; `/` → `302` a `/es/`; `/es/`,
`/en/`, `/es/ruta`, `/es/lab` y `/es/playground` → `200` HTML; `/assets/styles.css` → `200`
`text/css`; `/assets/fonts/Anton-400.woff2` → `200` `font/woff2`;
`/assets/playground.wasm` → `200` con `Content-Type: application/wasm`; assets inexistentes o
rutas sin idioma como `/ruta` o `/lab` → `404` localizada. Los assets anidados de
`web/assets/` (`fonts/`, `media/` cuando existan) se copian completos en `/app/web`.

Para probar el playground en navegador abre `/es/lab` o `/es/playground`, pulsa **Ejecutar**
y comprueba que aparece la salida del motor (`ok ...` / `summary`).

## Tamaño y limpieza

- La etapa builder incluye Node, Clang/LLVM y la toolchain Blood, por lo que es grande; la
  imagen final parte de `debian:bookworm-slim` y solo conserva binario, `web/` y `content/`.
- Medición de referencia del build v2 sin medios Bloodshot todavía (`docker image ls` con
  Docker 29): **~141 MB de uso en disco** (~36 MB de contenido), y crecerá ligeramente al
  incorporar `web/assets/media/`. Consulta el valor actual con
  `docker image ls bloody-manual:local` y libera espacio con `docker image rm
  bloody-manual:local` o `docker builder prune`.

## Troubleshooting

- **`Cannot connect to the Docker daemon`**: arranca/activa Docker (`docker info` debe
  responder) y comprueba permisos del usuario sobre el socket.
- **`port is already allocated` / puerto 8080 ocupado**: usa otro mapeo, por ejemplo
  `-p 9090:8080` (o `PORT`/`--port` si cambias también el puerto interno).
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
