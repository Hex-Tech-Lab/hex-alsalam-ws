import { describe, expect, it } from "vitest";
import { jsonHospitalRepository } from "../repository";

describe("jsonHospitalRepository", () => {
  it("loads extracted hospital counts accurately", () => {
    const site = jsonHospitalRepository.getSiteContent();
    expect(jsonHospitalRepository.listDepartments("clinic")).toHaveLength(41);
    expect(jsonHospitalRepository.listDepartments("service")).toHaveLength(10);
    expect(jsonHospitalRepository.listContractors()).toHaveLength(78);
    expect(jsonHospitalRepository.listDoctors()).toHaveLength(200);
    expect(jsonHospitalRepository.listDoctors({ deepOnly: true })).toHaveLength(36);
    expect(site.hotline).toBe("15745");
  });

  it("pins reference doctor 754, edge case 0, and Medical Director 233", () => {
    const d754 = jsonHospitalRepository.getDoctor(754);
    const d0 = jsonHospitalRepository.getDoctor(0);
    const d233 = jsonHospitalRepository.getDoctor(233);
    expect(d754?.isDeepScraped).toBe(true);
    expect(d754?.pinned).toBe(true);
    expect(d0?.isDeepScraped).toBe(true);
    expect(d233?.name.en).toContain("Sherif Fam");
    expect(d233?.isDeepScraped).toBe(true);
  });

  it("exposes twofold org structure tree with founder-provided provenance", () => {
    const tree = jsonHospitalRepository.getOrgTree();
    expect(tree).toHaveLength(1);
    const mdNode = tree[0].children.find((n) => n.id === "medical-director");
    expect(mdNode).toBeDefined();
    expect(mdNode?.holderDocCd).toBe(233);
    expect(mdNode?.holder?.name.en).toContain("Sherif Fam");
    expect(mdNode?.provenance).toBe("founder_provided");
    expect(jsonHospitalRepository.getDoctorOrgPositions(233)).toHaveLength(1);
  });
});
