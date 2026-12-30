import { describe, expect, it } from "vitest";
import { normalizeMultilingual } from "../apps/web/src/lib/multilingual-search";

describe("normalizeMultilingual (EN/AR/FR/DE/ES/HY+)", () => {
  it("normalizes Arabic hamza, ta marbuta, alif maqsura, tashkil, and tatwil", () => {
    expect(normalizeMultilingual("أحمد مُرْسِى")).toBe(normalizeMultilingual("احمد مرسي"));
    expect(normalizeMultilingual("كليّة")).toBe(normalizeMultilingual("كلية"));
    expect(normalizeMultilingual("الســـلام")).toBe("السلام");
  });

  it("normalizes French, German, Spanish diacritics and ligatures", () => {
    expect(normalizeMultilingual("Pédiatrie")).toBe("pediatrie");
    expect(normalizeMultilingual("Straße")).toBe("strasse");
    expect(normalizeMultilingual("Oftalmología")).toBe("oftalmologia");
    expect(normalizeMultilingual("Cœur")).toBe("coeur");
  });

  it("preserves Armenian Unicode cleanly and expands opth alias", () => {
    expect(normalizeMultilingual("Հալիբյան")).toBe("հալիբյան");
    expect(normalizeMultilingual("opth")).toContain("ophthalmology");
  });
});
