import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isEmpty, isInstitutionalEmail, isValidEmail, isValidPositiveNumber, isValidUuid } from "../../src/utils/validation";
import { readUpdateBody } from "../../src/utils/http";

describe("validation property tests", () => {
  it("uuid accepts only canonical v-any form produced by fc.uuid", () => {
    fc.assert(fc.property(fc.uuid(), (u) => isValidUuid(u)));
    fc.assert(fc.property(fc.uuid().map((u) => `${u}x`), (u) => !isValidUuid(u)));
  });
  it("email/institutional invariants hold for arbitrary strings", () => {
    fc.assert(fc.property(fc.string(), (s) => {
      if (!isValidEmail(s)) return true;
      return s.includes("@") && !s.includes(" ");
    }));
    fc.assert(fc.property(fc.string(), (s) => !isInstitutionalEmail(s) || isValidEmail(s)));
  });
  it("positive number iff >0 and finite", () => {
    fc.assert(fc.property(fc.double(), (n) => isValidPositiveNumber(n) === (Number.isInteger(n) && n > 0)));
  });
  it("isEmpty is consistent on generated JSON-ish values", () => {
    fc.assert(fc.property(fc.anything(), (v) => {
      if (v === null || v === undefined || v === "") return isEmpty(v);
      if (typeof v === "string") return isEmpty(v) === (v.trim() === "");
      return true;
    }));
  });
  it("readUpdateBody never returns immutable fields", async () => {
    await fc.assert(fc.asyncProperty(fc.dictionary(fc.string(), fc.jsonValue()), async (body) => {
      const req = new Request("http://x", { method: "PATCH", body: JSON.stringify(body) });
      const out = await readUpdateBody(req as never, ["id", "createdAt"]);
      if (out) { expect(out).not.toHaveProperty("id"); expect(out).not.toHaveProperty("createdAt"); }
    }));
  });
});
