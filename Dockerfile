# syntax=docker/dockerfile:1

# Etapa 1: compilar el motor WebAssembly y el servidor Blood, y ejecutar la validación completa.
FROM node:22-bookworm AS builder

ENV DEBIAN_FRONTEND=noninteractive

# Debian bookworm trae clang 14 por defecto; el proyecto exige Clang 16+.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        clang-16 \
        curl \
        git \
        lld-16 \
        python3 \
        xz-utils \
    && ln -sf /usr/bin/clang-16 /usr/local/bin/clang \
    && ln -sf /usr/bin/clang++-16 /usr/local/bin/clang++ \
    && ln -sf /usr/bin/lld-16 /usr/local/bin/lld \
    && ln -sf /usr/bin/wasm-ld-16 /usr/local/bin/wasm-ld \
    && if [ -e /usr/bin/ld.lld-16 ]; then ln -sf /usr/bin/ld.lld-16 /usr/local/bin/ld.lld; fi \
    && rm -rf /var/lib/apt/lists/*
ENV BLOOD_CC=/usr/bin/clang-16

# Toolchain fijada del proyecto: Blood 0.0.24 con el instalador oficial.
RUN curl -fsSL https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.sh -o /tmp/blood-install.sh \
    && sh /tmp/blood-install.sh --version 0.0.24 \
    && /root/.blood/bin/blood --version
ENV PATH="/root/.blood/bin:${PATH}"

WORKDIR /src
COPY . .

# Verifica los recibos de procedencia de package.lock, valida y genera los artefactos.
RUN blood pkg fetch \
    && ./scripts/odd.sh validate all \
    && ./scripts/build.sh

# Etapa 2: imagen mínima de ejecución (glibc; el binario solo enlaza libc/libm).
FROM debian:bookworm-slim AS runtime

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        passwd \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 10001 appgroup \
    && useradd --system --uid 10001 --gid appgroup --home-dir /app --shell /usr/sbin/nologin appuser

WORKDIR /app

COPY --from=builder /src/target/bloody-manual /app/bloody-manual
COPY --from=builder /src/web /app/web
COPY --from=builder /src/content /app/content

RUN chown -R appuser:appgroup /app \
    && chmod 0755 /app/bloody-manual

USER appuser

ENV HOST=0.0.0.0 \
    PORT=8080 \
    BLOODY_MANUAL_CONTENT_DIR=/app/content \
    BLOODY_MANUAL_WEB_DIR=/app/web

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -fsS http://127.0.0.1:8080/healthz || exit 1

ENTRYPOINT ["./bloody-manual"]
CMD ["--host", "0.0.0.0", "--port", "8080"]
