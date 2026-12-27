#!/usr/bin/env bash
# odd.sh — herramienta del proyecto para el flujo Organic Driven Development (ODD).
# Lee la configuración de odd.config.json y expone validación, estado, worktrees y briefs.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONFIG="${ODD_CONFIG:-$ROOT/odd.config.json}"

die() { printf 'odd: %s\n' "$*" >&2; exit 1; }
need_python() { command -v python3 >/dev/null 2>&1 || die "se requiere python3 para leer odd.config.json"; }

usage() {
  cat <<'EOF'
Uso: scripts/odd.sh <comando> [argumentos]

Comandos:
  status                          Resume la configuración ODD del proyecto.
  validate [all|check|test|lint|build|run|format|install]
                                  Ejecuta los comandos definidos en odd.config.json.
  worktree <nombre> [rama] [base]
                                  Crea un git worktree para un agente/workstream
                                  en la carpeta configurada (por defecto ../<slug>-wt/<nombre>).
  worktrees                       Lista los worktrees de git.
  remove-worktree <nombre>        Elimina el worktree correspondiente.
  brief <rol> <archivo-tarea|->   Genera el brief completo para un agente:
                                  odd/prompts/<rol>.md + tarea, con variables de la config.
                                  Usa '-' para leer la tarea de stdin.
  help                            Muestra esta ayuda.

Variables de entorno:
  ODD_CONFIG                      Ruta alternativa a odd.config.json.
EOF
}

config_value() {
  local key="$1" default="${2-}"
  need_python
  python3 - "$CONFIG" "$key" "$default" <<'PY'
import json, sys
path, key, default = sys.argv[1], sys.argv[2], sys.argv[3]
try:
    data = json.load(open(path, encoding="utf-8"))
except Exception:
    print(default)
    sys.exit(0)
cur = data
for part in key.split("."):
    if isinstance(cur, dict) and part in cur:
        cur = cur[part]
    else:
        cur = None
        break
if cur is None:
    cur = default
if isinstance(cur, bool):
    print("true" if cur else "false")
elif isinstance(cur, (dict, list)):
    print(json.dumps(cur, ensure_ascii=False))
else:
    print(cur)
PY
}

cmd_status() {
  need_python
  python3 - "$CONFIG" <<'PY'
import json, sys
try:
    c = json.load(open(sys.argv[1], encoding="utf-8"))
except Exception as e:
    print(f"odd: no se pudo leer {sys.argv[1]}: {e}")
    sys.exit(1)
p = c.get("project", {})
w = c.get("workflow", {})
s = c.get("stack", {})
cmd = c.get("commands", {})
print(f"Proyecto : {p.get('name','?')} ({p.get('slug','?')})")
print(f"Descripción: {p.get('description','')}")
print(f"Ramas    : {w.get('integration_branch','dev')} -> {w.get('default_branch','main')} (PRs a {w.get('pr_base','dev')})")
print(f"Stack    : {', '.join(s.get('languages', [])) or '-'} · toolchain {s.get('toolchain',{}).get('name','-')}")
print("Comandos :")
for k in ("install", "check", "test", "lint", "build", "run", "format"):
    v = cmd.get(k, "")
    print(f"  {k:8} {v if v else '(sin definir)'}")
ms = c.get("milestones", [])
print("Hitos    :")
for m in ms:
    print(f"  {m.get('version','?'):8} {m.get('name','')} — {', '.join(m.get('deliverables', []))}")
PY
}

run_command() {
  local key="$1" cmd
  cmd="$(config_value "commands.$key" "")"
  if [ -z "$cmd" ] || [ "$cmd" = "null" ]; then
    printf 'odd: %-7s omitido (sin definir en commands.%s)\n' "$key" "$key"
    return 0
  fi
  printf '== odd validate: %s — %s\n' "$key" "$cmd"
  (cd "$ROOT" && PATH="$PATH:$HOME/.blood/bin" bash -c "$cmd")
}

cmd_validate() {
  local what="${1:-all}"
  case "$what" in
    all)
      local ran=0 key
      for key in check test lint build; do
        local c
        c="$(config_value "commands.$key" "")"
        if [ -n "$c" ] && [ "$c" != "null" ]; then
          run_command "$key"
          ran=1
        fi
      done
      if [ "$ran" = "0" ]; then
        printf 'odd: no hay comandos de validación definidos en odd.config.json (commands)\n'
      fi
      ;;
    check|test|lint|build|run|format|install)
      run_command "$what"
      ;;
    *)
      die "modo de validación desconocido: $what (usa all|check|test|lint|build|run|format|install)"
      ;;
  esac
}

cmd_worktree() {
  local name="${1:-}" branch="${2:-}" base="${3:-}"
  [ -n "$name" ] || die "falta <nombre> para worktree (ej.: scripts/odd.sh worktree api feat/api-core)"
  [ -n "$branch" ] || branch="feat/$name"
  [ -n "$base" ] || base="$(config_value workflow.integration_branch dev)"
  local parent slug parent_abs
  slug="$(config_value project.slug "$(basename "$ROOT")")"
  parent="$(config_value workflow.worktree_parent "../${slug}-wt")"
  case "$parent" in
    *"{{"*|"") parent="../${slug}-wt" ;;
  esac
  case "$parent" in
    /*) parent_abs="$parent" ;;
    *) parent_abs="$ROOT/$parent" ;;
  esac
  mkdir -p "$parent_abs"
  local dest="$parent_abs/$name"
  [ -e "$dest" ] && die "ya existe $dest"
  (cd "$ROOT" && git fetch -q origin 2>/dev/null || true)
  if (cd "$ROOT" && git show-ref --verify --quiet "refs/heads/$branch"); then
    git -C "$ROOT" worktree add "$dest" "$branch"
  else
    git -C "$ROOT" worktree add -b "$branch" "$dest" "$base"
  fi
  printf '%s\n' "$dest"
}

cmd_brief() {
  local role="${1:-}" taskfile="${2:-}"
  [ -n "$role" ] || die "falta <rol> (implementer, reviewer, qa, docs, orchestrator)"
  [ -n "$taskfile" ] || die "falta <archivo-tarea> (o '-' para stdin)"
  need_python
  python3 - "$ROOT" "$CONFIG" "$role" "$taskfile" <<'PY'
import json, pathlib, sys
root = pathlib.Path(sys.argv[1])
cfg_path = pathlib.Path(sys.argv[2])
role = sys.argv[3]
taskfile = sys.argv[4]
try:
    cfg = json.load(open(cfg_path, encoding="utf-8"))
except Exception as e:
    print(f"odd: no se pudo leer {cfg_path}: {e}", file=sys.stderr)
    sys.exit(1)
prompt_path = root / "odd" / "prompts" / f"{role}.md"
if not prompt_path.exists():
    print(f"odd: no existe el prompt para el rol '{role}': {prompt_path}", file=sys.stderr)
    sys.exit(1)
if taskfile == "-":
    task = sys.stdin.read()
else:
    tp = pathlib.Path(taskfile)
    if not tp.is_absolute():
        tp = pathlib.Path.cwd() / tp
    if not tp.exists():
        print(f"odd: no existe la tarea {tp}", file=sys.stderr)
        sys.exit(1)
    task = tp.read_text(encoding="utf-8")

flat = {}
def walk(prefix, obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            walk(f"{prefix}_{k}" if prefix else k, v)
    elif isinstance(obj, list):
        flat[prefix.upper()] = ", ".join(str(x) for x in obj)
    elif isinstance(obj, bool):
        flat[prefix.upper()] = "true" if obj else "false"
    elif obj is None:
        flat[prefix.upper()] = ""
    else:
        flat[prefix.upper()] = str(obj)
walk("", cfg)
flat["ORCH_TERMINAL"] = flat.get("AGENTS_ORCHESTRATOR_TERMINAL", "t1")
flat["SLUG"] = flat.get("PROJECT_SLUG", "")
flat["BRANCH"] = flat.get("TASK_BRANCH", "")
# Alias y valores por defecto para briefs.
cmds = cfg.get("commands", {}) if isinstance(cfg.get("commands"), dict) else {}
for ck in ("install", "check", "test", "lint", "build", "run", "format"):
    raw = str(cmds.get(ck, "") or "").strip()
    flat[f"COMMAND_{ck.upper()}"] = raw if raw else f"# define commands.{ck} en odd.config.json"
    flat[f"COMMANDS_{ck.upper()}"] = raw if raw else "(sin definir)"
milestones = cfg.get("milestones", [])
if not flat.get("PROJECT_VERSION"):
    flat["PROJECT_VERSION"] = str(milestones[0].get("version", "v0.0.1")) if milestones else "v0.0.1"
flat["ORCH_TERMINAL"] = flat.get("AGENTS_ORCHESTRATOR_TERMINAL", "t1")
common_path = root / "odd" / "prompts" / "_common.md"
text = ""
if common_path.exists():
    text += common_path.read_text(encoding="utf-8").rstrip() + "\n\n"
text += prompt_path.read_text(encoding="utf-8")
for k, v in flat.items():
    text = text.replace("{{" + k + "}}", v)
# La tarea puede contener variables de la config y {{BRANCH}}; sustitúyelas también.
for k, v in flat.items():
    task = task.replace("{{" + k + "}}", v)
print(text.rstrip())
print("\n---\n")
print(task.rstrip())
print()
PY
}

main() {
  local sub="${1:-help}"
  shift || true
  case "$sub" in
    help|-h|--help) usage ;;
    status) cmd_status ;;
    validate) cmd_validate "${1:-all}" ;;
    worktree) cmd_worktree "${1:-}" "${2:-}" "${3:-}" ;;
    worktrees) git -C "$ROOT" worktree list ;;
    remove-worktree)
      local name="${1:-}"
      [ -n "$name" ] || die "falta <nombre> para remove-worktree"
      local slug parent
      slug="$(config_value project.slug "$(basename "$ROOT")")"
      parent="$(config_value workflow.worktree_parent "../${slug}-wt")"
      case "$parent" in *"{{"*|"") parent="../${slug}-wt" ;; esac
      case "$parent" in /*) ;; *) parent="$ROOT/$parent" ;; esac
      git -C "$ROOT" worktree remove "$parent/$name" ;;
    brief) cmd_brief "${1:-}" "${2:-}" ;;
    *) die "comando desconocido: $sub (usa 'scripts/odd.sh help')" ;;
  esac
}

main "$@"
