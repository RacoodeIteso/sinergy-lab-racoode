# REFACTOR: replicate PR #18 pipeline (Biome, mutation, slop, Docker) — sinergy-lab

Esta rama replica, adaptada a este repo, la pipeline del PR #18 de `proyecto-sociedad-ids`.
Objetivo: estabilizar la calidad con cambios mínimos, documentar la deuda restante y facilitar el onboarding (humano y con agentes de IA). No reconstruye el repo.

## 1. ESLint → Biome
`npm run lint` ejecuta Biome; `lint:fix` corrige lo seguro. Reglas de código muerto como error; complejidad/a11y heredadas como warning (ver §8). Se eliminaron `eslint.config.mjs` y las dependencias de ESLint.

## 2. Gates automáticos por PR
- Biome + TypeScript (`typecheck`) + tests afectados en PRs / cobertura completa (≥80%) en push (`tests.yml`).
- QA gate: ast-grep + jscpd, cobertura y mutación con Stryker (`qa-gate.yml`, score 88% en `src/utils/**`, umbral break 50).
- OWASP ZAP baseline y k6 (workflows existentes; ZAP ya no usa `npx wait-on`).
- Convención de commits `TIPO: descripción` (`commit-convention.yml` + `.github/scripts/validate-commit.mjs`).
- Playwright smoke (`e2e-tests.yml`): solo verifica que el shell carga y que las APIs protegidas rechazan anónimos. La UI necesita correcciones (selectores/flujos), documentado en `docs/issues-known.md`; no se endurecen hasta corregirla.

## 3. Anti-slop / calidad de código generado por IA
Reglas ast-grep en `rules/ai-slop/` (catchs vacíos/solo-log como warning por patrones intencionales, aserciones inseguras como error en `src/`), presupuesto de duplicación jscpd (5%), y `aislop` disponible vía `npm run lint:aislop`. Estándares para agentes: `.opencode/skills/pipeline-standards/SKILL.md`.

## 4. Pruebas
Tests de propiedades con fast-check para `src/utils` (uuid, email institucional, números positivos, `readUpdateBody` sin campos inmutables) además de la suite existente (304 tests, cobertura ~91%). Las propiedades afirmaron el contrato real (`isValidPositiveNumber` exige entero).

## 5. Docker
Imagen multi-stage con salida standalone, usuario no-root, sin secretos (`.dockerignore`). Guía en `docs/docker.md`. Variables de build: `DATABASE_URL`, `PUBLISHABLE_KEY`.

## 6. Graphify
Hook pre-commit (`.githooks/pre-commit`, instalado con `npm prepare`) refresca el grafo; `graphify-out/` está en `.gitignore`.

## 7. Validación realizada
- `npm run lint` ✅ · `npm run typecheck` ✅ · `npm run test:coverage` ✅ (~91%, ≥80%)
- `npm run lint:slop` ✅ · `npm run test:mutation` ✅ (88%) · `npm run build` ✅
- Docker build: no verificado localmente (daemon no disponible en el entorno de desarrollo); verificar en CI.

## 8. Qué debe hacerse antes de mergear
1. Confirmar SonarCloud conectado (integración de GitHub, sin workflow nuevo).
2. Escribir commits como `TIPO: descripción` (el workflow de convención lo validará).
3. Revisar la deuda documentada en `docs/issues-known.md`: auth con cuentas Outlook/Microsoft (proveedores y redirect URLs en Supabase), políticas RLS, rate-limiter en memoria con IP spoofeable, y flujos de usuario pendientes de corrección de UI.

## 9. Fuera de alcance
Despliegue en Kubernetes, endurecimiento de Playwright a flujos completos, y refactors de las rutas/API repetitivas (jscpd) o de complejidad heredada.
