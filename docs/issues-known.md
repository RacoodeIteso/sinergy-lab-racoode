# Known issues (documented, not fixed by the pipeline replication PR)
Pipeline was stabilized with minimal code changes; the items below are tracked debt. Fixing them is out of scope and must not be smuggled into unrelated PRs.

## Auth
- Supabase Auth via `@supabase/ssr` + `src/proxy.ts` session refresh. Institutional-email restriction (`@iteso.mx`, `isInstitutionalEmail`) is enforced in app validation only.
- Outlook/personal Microsoft accounts: sign-in depends on the Supabase project's enabled providers and redirect URL allow-list. If an Outlook account is rejected, check Supabase Auth providers + Site URL/redirect URLs before changing app code. Do not add a second auth path for one provider.
- `src/utils/rate-limiter.ts`: in-memory, IP taken from `x-forwarded-for` (spoofable behind proxies) with unbounded growth. Needs a bounded store / trusted-proxy IP before any public brute-force-sensitive endpoint relies on it.
- RLS: direct PostgREST/anon-key access relies on Supabase Row Level Security policies being enabled and correct for every table. Audit policies in the Supabase dashboard; this repo cannot verify them. Treat anon key as public, service-role key must never reach the client.

## User flow (needs UI work, Playwright specs are smoke-only until fixed)
- `/registro` -> session -> `/perfil/editar` and `/perfil` flows, vacancy application (`/vacantes/[id]`), and project creation (`/proyectos/nuevo`) were reviewed only at route/API level. Tighten `tests/e2e/smoke.spec.ts` (add selectors/flows) once the UI exposes stable labels/roles; do not assert on brittle class names.
- Several pages swallow fetch errors with empty/console-only catches (Biome/ast-grep warnings). Users may see empty states instead of errors. Surface errors per page as separate fixes.

## Code quality debt (warnings, not errors)
- Cognitive complexity >15 in legacy pages/services, `useButtonType`/`noSvgWithoutTitle` a11y warnings, `useIterableCallbackReturn` in callbacks. Tracked here; new code must not add warnings (`npm run lint` shows them).
- ast-grep `no-empty-catch`/`no-console-only-catch` are `warning` (some are intentional, e.g. Supabase cookie writes in Server Components); `no-unsafe-type-assertion` stays `error` for `src/`.
- jscpd duplication ~2% (threshold 5%): clone candidates are the API route boilerplate; extracting shared route helpers is a refactor PR, not a pipeline fix.

## Tests
- Unit coverage gate is 80% on `src/**` excluding `src/app/**` and types (Vitest config). Route handlers under `src/app/api/**` are covered indirectly by route tests in `tests/`.
- Mutation gate (Stryker) is scoped to `src/utils/**` (the pure helpers with property tests). Expanding scope requires tests first.
- Playwright runs in `e2e-tests.yml`; if the UI shell changes, update selectors in the same PR as the UI change.

## Infra
- SonarCloud runs via the GitHub app integration (no workflow needed); local SonarQube compose files remain for manual scans.
- SonarCloud project `WaffleAtomico_sinergy-lab-racoode` is ALM-bound to the pre-transfer repo path. After the move to `RacoodeIteso/sinergy-lab-racoode`, PR scans fail with `Something went wrong while trying to get the pullrequest`. Fix in SonarCloud (project administration): rebind the project to `RacoodeIteso/sinergy-lab-racoode`. Keeping the project key preserves history; no code change can fix the binding.
- Kubernetes deployment is out of scope; the standalone Docker image is the prerequisite.
