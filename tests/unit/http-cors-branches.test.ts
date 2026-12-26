import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cors } from "../../src/middleware/cors";
import { readUpdateBody } from "../../src/utils/http";

const req = (body: string) =>
  new NextRequest("http://localhost/api/x", { method: "PATCH", body, headers: { "content-type": "application/json" } });

describe("readUpdateBody edge cases", () => {
  it("returns null on invalid JSON", async () => {
    await expect(readUpdateBody(req("{not json"), [])).resolves.toBeNull();
  });
  it("returns null on array/scalar bodies", async () => {
    await expect(readUpdateBody(req("[1,2]"), [])).resolves.toBeNull();
    await expect(readUpdateBody(req('"hi"'), [])).resolves.toBeNull();
    await expect(readUpdateBody(req("42"), [])).resolves.toBeNull();
  });
  it("returns null when only immutable fields remain", async () => {
    await expect(readUpdateBody(req('{"id":"1","createdAt":"x"}'), ["createdAt"])).resolves.toBeNull();
  });
});

describe("cors ALLOWed_ORIGINS env branch", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("reflects a configured origin and rejects others", () => {
    vi.stubEnv("ALLOWED_ORIGINS", "https://ok.example, https://also.example");
    const ok = new NextRequest("http://localhost/api", { headers: { origin: "https://ok.example" } });
    expect(cors(ok).headers.get("Access-Control-Allow-Origin")).toBe("https://ok.example");
    const bad = new NextRequest("http://localhost/api", { headers: { origin: "https://evil.example" } });
    expect(cors(bad).headers.get("Access-Control-Allow-Origin")).toBeNull();
  });
  it("falls back to localhost defaults when env is empty", () => {
    vi.stubEnv("ALLOWED_ORIGINS", " , ");
    const r = new NextRequest("http://localhost/api", { headers: { origin: "http://localhost:3000" } });
    expect(cors(r).headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:3000");
  });
  it("answers OPTIONS preflight only for allowed origins", () => {
    const r = new NextRequest("http://localhost/api", { method: "OPTIONS", headers: { origin: "http://localhost:3000" } });
    const res = cors(r);
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:3000");
  });
});
