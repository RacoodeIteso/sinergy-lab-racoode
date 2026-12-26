# Docker
Multi-stage build ships the Next.js standalone output (`output: "standalone"`), non-root user, no secrets in the image.
```bash
docker build --build-arg DATABASE_URL=https://<project>.supabase.co --build-arg PUBLISHABLE_KEY=<anon-key> -t sinergy-lab .
docker run -p 3000:3000 -e DATABASE_URL=... -e PUBLISHABLE_KEY=... sinergy-lab
```
`DATABASE_URL`/`PUBLISHABLE_KEY` are build args because `next.config.ts` inlines `env:` at build time; runtime `-e` still required by server code. Never commit `.env*` (see `.dockerignore`).
