# Alcance — bloody-manual

> Resumen estructurado en `odd.config.json` → `scope`. Este documento amplía el contexto.

## Problema

Blood es un lenguaje nuevo, pre-alpha y en evolución rápida. Su documentación oficial está en
inglés, dispersa entre `blood guide`, el repositorio y ejemplos, y no existe un recorrido
guiado en español (ni bilingüe) con ejemplos ejecutables que permita a un desarrollador pasar
de cero a construir aplicaciones reales. Las alternativas actuales (leer el README, saltar
entre guías y copiar fragmentos sin contexto) no dan una ruta progresiva ni verificación
inmediata de lo aprendido.

## Objetivos

- Enseñar Blood desde la instalación hasta aplicaciones reales (CLI, servidor HTTP, app de
  escritorio y código de bajo nivel/ASM/WASM) con tutoriales claros y ejemplos.
- Organizar el contenido en 4 niveles (Fundamentos, Esenciales, Sistemas, Aplicaciones) con
  16 lecciones y ejercicios prácticos con resultados esperados.
- Ofrecer una aplicación web propia, en Blood + HTML5 + CSS, con identidad visual de Blood,
  navegación por niveles, progreso local, selector de idioma ES/EN y diseño responsive y
  accesible.
- Permitir ejecutar ejemplos de Blood en el navegador en tiempo real de forma segura y
  aislada mediante un intérprete didáctico compilado a WebAssembly (Web Worker, cero imports
  de host, límites de pasos y salida; sin acceso a filesystem, red ni DOM).
- Usar Blood como lenguaje principal del proyecto (servidor HTTP, parser de contenido y motor
  del playground), apoyándose en su librería estándar y paquetes oficiales (`http`, `md`).

## No-objetivos

- Ejecutar código malicioso de Blood u otro lenguaje, o funcionalidades no relacionadas con el
  tutorial.
- Ejecutar el compilador completo de Blood en el navegador ni código arbitrario con acceso al
  host, filesystem o red.
- Autenticación, cuentas de usuario, backend de telemetría o base de datos.
- Publicación en producción de Blood o de su criptografía/TLS (pre-alpha, no auditados).

## Usuarios / consumidores

- **Desarrolladores de software** que quieren aprender Blood desde cero o venir de otro
  lenguaje y necesitan ejemplos verificables.
- **Vibe coders** que buscan una guía práctica en español/inglés con fragmentos ejecutables.
- **Estudiantes de sistemas y carreras afines** que necesitan entender la sintaxis, el modelo
  de ownership/efectos y cómo se construyen aplicaciones reales con Blood.
- **Contribuidores** del repositorio: usan los contratos (`docs/CONTRACTS.md`,
  `docs/CONTENT.md`) y el flujo ODD para mantener y ampliar el manual.

## Restricciones

- Plataformas: `linux`, `web` (`odd.config.json` → `stack.platforms`); navegadores de
  escritorio Chromium y Firefox.
- Toolchain mínimo: Blood `0.0.24` (Clang 16+ para binarios nativos/WASM, Python 3 para
  `scripts/odd.sh`, Node para pruebas JS opcionales).
- Enlaces externos permitidos únicamente: `https://blood-lang.org/`,
  `https://github.com/anomalyco/blood`, `https://keiberup.dev/` y
  `https://github.com/metalpoch/bloody-manual`.
- Dependencias: solo librería estándar de Blood, paquetes oficiales (`http`, `md`) y assets
  propios; sin CDNs, fuentes externas ni paquetes npm en runtime.
- Seguridad del playground: el código del usuario nunca se ejecuta como JS nativo; corre en un
  Web Worker + WebAssembly sin imports, con CSP estricta (`default-src 'none'`), presupuesto
  de pasos y timeout.
- Licencia MIT.

## Criterios de éxito / Definición de hecho

- [ ] Comportamiento principal implementado y documentado (16 lecciones ES/EN, servidor,
      frontend y playground).
- [ ] Pruebas automáticas y validación (`./scripts/odd.sh validate all`) en verde.
- [ ] QA real/visual completada y registrada en `docs/QA.md`, con capturas en
      `docs/screenshots/`.
- [ ] Release usable fusionada en `main` y etiquetada (`v0.1.0`, `v0.2.0`, `v0.3.0`, `v1.0.0`).
- [ ] Documentación sincronizada con la versión publicada (README, arquitectura, diseño, QA,
      plan).

## Riesgos y supuestos

| Riesgo / supuesto | Impacto | Mitigación |
|-------------------|---------|------------|
| Blood 0.0.24 cambia APIs o sintaxis | Ejemplos rotos, compilación fallida | Fijar toolchain `0.0.24` en `workspace.blood`, validar ejemplos con `blood test` real |
| El intérprete didáctico no cubre todo Blood | Confusión en usuarios | Documentar subconjunto exacto (`docs/CONTENT.md` §6) y mostrar el código real de Blood fuera del sandbox; avisar que no sustituye al compilador |
| Dependencia de `pkg/http`/`pkg/md` no disponible o incompatible | Build bloqueado | Fijar `package.lock`, usar paquetes oficiales del release 0.0.24 |
| Chromium/Firefox no disponibles en el entorno para QA visual | Sin capturas/QA visual | Instalar/usar navegador headless del sistema; si falta, documentar bloqueo y usar herramientas disponibles |
| Contenido ES/EN diverge | Navegación/selector de idioma incoherente | Contrato de slugs fijos y revisión de paridad en QA/docs |

## Fuera de alcance para hitos futuros

- Sandbox con compilador Blood completo vía WASI (evaluar cuando Blood ofrezca toolchain WASM
  estable).
- Búsqueda full-text del contenido o comentarios de usuarios.
- Traducciones adicionales más allá de ES/EN.
- Despliegue público continuo (CI/CD de hosting) más allá de la ejecución local.
