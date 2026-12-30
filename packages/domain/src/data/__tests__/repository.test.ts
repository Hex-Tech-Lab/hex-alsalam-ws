import { describe, expect, it } from "vitest";
import { jsonHospitalRepository } from "../repository";

describe("jsonHospitalRepository", () => {
  it("loads 100% complete extracted hospital counts", () => {
    const site = jsonHospitalRepository.getSiteContent();
    expect(jsonHospitalRepository.listDepartments("clinic")).toHaveLength(41);
    expect(jsonHospitalRepository.listDepartments("service")).toHaveLength(10);
    expect(jsonHospitalRepository.listContractors()).toHaveLength(78);
    expect(jsonHospitalRepository.listDoctors()).toHaveLength(200);
    expect(jsonHospitalRepository.listDoctors({ deepOnly: true })).toHaveLength(200);
    expect(site.hotline).toBe("15745");
    expect((site.faqsLocalized ?? []).length).toBeGreaterThanOrEqual(6);
    expect((site.history ?? []).length).toBeGreaterThanOrEqual(4);
    expect((site.labPrepGuides ?? []).length).toBeGreaterThanOrEqual(4);
  });

  it("populates real FR translations and academic degree metadata across records", () => {
    const deps = jsonHospitalRepository.listDepartments();
    const docs = jsonHospitalRepository.listDoctors();
    expect(deps.every((d) => Boolean(d.title.fr))).toBe(true);
    expect(docs.every((d) => Boolean(d.name.fr) && Boolean(d.credentials?.academicRank))).toBe(true);
  });

  it("links real doctors to departments from live Depart_One pages", () => {
    const ophDocs = jsonHospitalRepository.listDepartmentDoctors(3);
    expect(ophDocs.length).toBeGreaterThanOrEqual(1);
    expect(ophDocs.some((d) => d.docCd === 169 || d.docCd === 177 || d.docCd === 322)).toBe(true);
  });

  it("strips Lorem Ipsum from localized FAQs and bio noise from Dr. Eva 754", () => {
    const site = jsonHospitalRepository.getSiteContent();
    const faqDump = JSON.stringify(site.faqsLocalized ?? []).toLowerCase();
    expect(faqDump).not.toContain("lorem");
    expect(faqDump).not.toContain("donec ullamcorper");

    const d754 = jsonHospitalRepository.getDoctor(754);
    expect(d754?.bioLines.en.join(" ").toLowerCase()).not.toContain("doctor appointments");
    expect(d754?.bioLines.en.join(" ").toLowerCase()).not.toContain("book an appointment");
  });

  it("enriches Dr. Sherif Sobhy Fam (Doc_Cd=233) with org role and external clinics", () => {
    const d233 = jsonHospitalRepository.getDoctor(233);
    expect(d233?.name.en).toContain("Sherif Fam");
    expect(d233?.structuredBio?.externalClinics.length).toBeGreaterThanOrEqual(1);
    const tree = jsonHospitalRepository.getOrgTree();
    const mdNode = tree[0].children.find((n) => n.id === "medical-director");
    expect(mdNode?.holderDocCd).toBe(233);
    expect(jsonHospitalRepository.getDoctorOrgPositions(233)).toHaveLength(1);
  });

  it("enforces LocalizedText shape on externalClinics and consistent Dr./Arabic spacing", () => {
    const docs = jsonHospitalRepository.listDoctors({ deepOnly: true });
    for (const d of docs) {
      expect(d.name.en).not.toMatch(/\b(Dr|Prof)\s+[A-Z]/);
      expect(d.name.ar).not.toMatch(/(أ\.د|أ\.م\.د|د)\.[^\s.]/);
      for (const cl of d.structuredBio?.externalClinics ?? []) {
        expect(typeof cl.label).toBe("object");
        expect(typeof cl.address).toBe("object");
        expect(cl.label.en.length).toBeGreaterThan(0);
      }
    }
  });
});
