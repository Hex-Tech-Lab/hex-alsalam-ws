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

  it("assigns accurate PT/Dental degrees, explicit PhD metadata, and lightweight summaries", () => {
    for (const id of [746, 747, 748, 749, 750, 751, 752, 753, 754]) {
      expect(jsonHospitalRepository.getDoctor(id)?.credentials?.degreeLabel.en).toBe(
        "Physical Therapy Degree"
      );
    }
    for (const id of [46, 247, 279, 549, 695, 775]) {
      expect(jsonHospitalRepository.getDoctor(id)?.credentials?.degreeLabel.en).toBe(
        "Dental Degree (BDS)"
      );
    }
    expect(jsonHospitalRepository.getDoctor(66)?.credentials?.degreeLabel.en).toBe(
      "MSc Oral & Maxillofacial Surgery"
    );
    expect(jsonHospitalRepository.getDoctor(539)?.credentials?.academicDegree).toBe("MD_PhD");
    expect(jsonHospitalRepository.getDoctor(539)?.credentials?.university).toBe("Cairo University");
    expect(jsonHospitalRepository.getDoctor(251)?.credentials?.university).toBe("Paris University");
    expect(jsonHospitalRepository.getDoctor(200)?.structuredBio?.languages).toEqual([
      "Arabic",
      "English",
      "French",
      "Armenian",
    ]);
    expect(jsonHospitalRepository.getDoctor(364)?.structuredBio?.languages).toContain("German");
    expect(jsonHospitalRepository.getDoctor(555)?.structuredBio?.languages).toContain("Italian");

    const summaries = jsonHospitalRepository.listDoctorSummaries();
    expect(summaries).toHaveLength(200);
    expect("bioLines" in summaries[0]).toBe(false);
    expect("scheduleRows" in summaries[0]).toBe(false);
    expect(typeof summaries[0].hasSchedule).toBe("boolean");

    const deptSummaries = jsonHospitalRepository.listDepartmentSummaries("clinic");
    expect(deptSummaries).toHaveLength(41);
    expect("description" in deptSummaries[0]).toBe(false);
    expect(typeof deptSummaries[0].linkedDocCount).toBe("number");
  });

  it("never leaves academicDegree Unspecified when a verified bio cites PhD, MD, Fellowship, or MSc", () => {
    const docs = jsonHospitalRepository.listDoctors({ deepOnly: true });
    const offenders: string[] = [];
    for (const d of docs) {
      if (d.credentials?.academicDegree !== "Unspecified") continue;
      const text = [
        d.title.en,
        d.title.ar,
        ...d.bioLines.en,
        ...d.bioLines.ar,
        d.structuredBio?.summary.en ?? "",
        d.structuredBio?.summary.ar ?? "",
      ].join(" ");
      if (
        /\b(ph\.?d\.?|doctorate|m\.?d\.?|doctor\s+of\s+medicine|mrcp|frcs|frcp|frcpedin|mrcog|fipp|febot|ebopras|fecsm|ffsted|m\.?sc\.?|master'?s?\s+(degree|in|of))\b|دكتوراه|دكتوراة|ماجستير|زمالة|الزمالة|بورد\s+(طبي|عربي|أوروبي)/i.test(
          text
        )
      ) {
        offenders.push(`${d.docCd}:${d.name.en}`);
      }
    }
    expect(offenders).toEqual([]);
    expect(jsonHospitalRepository.getDoctor(513)?.credentials?.academicDegree).toBe("MD_PhD");
    expect(jsonHospitalRepository.getDoctor(513)?.credentials?.degreeLabel.ar).toContain("دكتوراه");
  });

  it("enforces unique IDs within every entity list (clinics, services, doctors, contractors)", () => {
    const clinics = jsonHospitalRepository.listDepartments("clinic");
    const services = jsonHospitalRepository.listDepartments("service");
    const doctors = jsonHospitalRepository.listDoctors({ deepOnly: false });
    const deepDoctors = jsonHospitalRepository.listDoctors({ deepOnly: true });
    const contractors = jsonHospitalRepository.listContractors();

    expect(new Set(clinics.map((c) => c.depCd)).size).toBe(clinics.length);
    expect(new Set(services.map((s) => s.depCd)).size).toBe(services.length);
    expect(new Set(doctors.map((d) => d.docCd)).size).toBe(doctors.length);
    expect(new Set(deepDoctors.map((d) => d.docCd)).size).toBe(deepDoctors.length);
    expect(new Set(contractors.map((c) => c.slug)).size).toBe(contractors.length);
  });

  it("maintains exact EN/AR/FR bioLines parity and zero UI noise across all 200 doctors", () => {
    const docs = jsonHospitalRepository.listDoctors({ deepOnly: true });
    const parityOffenders: string[] = [];
    const noiseOffenders: string[] = [];
    const uiNoise = /(book an appointment|doctor appointments|حجز موعد|احجز موعد|prendre rendez-vous|مواعيد الطبيب)/i;

    for (const d of docs) {
      const en = d.bioLines.en ?? [];
      const ar = d.bioLines.ar ?? [];
      const fr = d.bioLines.fr ?? [];
      if (en.length !== ar.length || en.length !== fr.length) {
        parityOffenders.push(`${d.docCd}:${en.length}/${ar.length}/${fr.length}`);
      }
      for (const line of [...en, ...ar, ...fr]) {
        if (uiNoise.test(line)) {
          noiseOffenders.push(`${d.docCd}:${line}`);
        }
      }
    }

    expect(parityOffenders).toEqual([]);
    expect(noiseOffenders).toEqual([]);
  });

  it("wires verified hospital leadership into org-structure.seed.json and enriches Doc_Cd=148", () => {
    const positions = jsonHospitalRepository.listOrgPositions();
    const byId = new Map(positions.map((p) => [p.id, p]));

    expect(byId.get("board-executive")?.holderDocCd).toBe(148);
    expect(byId.get("medical-director")?.holderDocCd).toBe(233);
    expect(byId.get("board-member-renal")?.holderDocCd).toBe(203);
    expect(byId.get("head-radiology")?.holderDocCd).toBe(148);
    expect(byId.get("head-dermatology")?.holderDocCd).toBe(28);

    const d148 = jsonHospitalRepository.getDoctor(148);
    expect(d148?.name.ar).toBe("د. عماد شنودة نجيب");
    expect(d148?.credentials?.university).toContain("Kasr Al-Ainy");
    expect(d148?.credentials?.degreeLabel.en).toContain("MBA");
    expect(d148?.bioLines.en.join(" ")).toContain("General Manager");
    expect(d148?.bioLines.en.join(" ")).toContain("Board Member");
    expect(d148?.bioLines.ar.join(" ")).toContain("المدير العام");
    expect(d148?.bioLines.ar.join(" ")).toContain("مجلس الإدارة");
    expect(d148?.bioLines.fr?.join(" ")).toContain("Directeur général");
    expect(jsonHospitalRepository.getDoctorOrgPositions(148)).toHaveLength(2);
  });
});
