import { describe, expect, it } from "vitest";
import {
  DEFAULT_FEATURE_PILL_CLASS,
  MVP_BASE_PATHS,
  MVP_EXACT_ROUTES,
  NON_MVP_FEATURE_PILL_CLASS,
  MVP_STANDARD_CRITERIA,
  classifyFeatureMaturity,
  getFeaturePillClassName,
  getFeaturePillTitle,
  isMvpRoute,
} from "../mvpStandard";

describe("core/mvpStandard", () => {
  it("defines 5 objective mandatory criteria (M1–M5)", () => {
    expect(MVP_STANDARD_CRITERIA).toHaveLength(5);
    expect(MVP_STANDARD_CRITERIA.map((c) => c.code)).toEqual([
      "M1",
      "M2",
      "M3",
      "M4",
      "M5",
    ]);
  });

  it("identifies verified dedicated MVP routes including sub-tabs and trailing slashes", () => {
    expect(isMvpRoute("/task-manager")).toBe(true);
    expect(isMvpRoute("/proyek/")).toBe(true);
    expect(isMvpRoute("/proyek?view=portfolio")).toBe(true);
    expect(isMvpRoute("/health?tab=sleep")).toBe(true);
    expect(isMvpRoute("/personal/finance-os")).toBe(true);
    expect(isMvpRoute("/records/vault")).toBe(true);
    expect(isMvpRoute("/tows")).toBe(true);
    expect(isMvpRoute("/surety?tab=cat_dana")).toBe(true);
    expect(isMvpRoute("/development")).toBe(true);
    expect(isMvpRoute("/lainnya?app=ticket-desk")).toBe(true);
    expect(isMvpRoute("/lainnya?app=incident-log")).toBe(true);
    expect(isMvpRoute("/lainnya?app=retro")).toBe(true);
    expect(MVP_BASE_PATHS.size).toBeGreaterThan(80);
    expect(MVP_EXACT_ROUTES.size).toBe(5);
  });

  it("excludes template suite tabs, memory-only matrices, static guides, and calculators", () => {
    expect(isMvpRoute("")).toBe(false);
    expect(isMvpRoute(undefined)).toBe(false);
    expect(isMvpRoute("/productivity-workspace-and-workflow-systems?module=goal-planning&tab=goal-alignment")).toBe(false);
    expect(isMvpRoute("/research-foundations-and-reference-frameworks?module=market-research&tab=market-sizing-calculator")).toBe(false);
    expect(isMvpRoute("/lainnya")).toBe(false);
    expect(isMvpRoute("/lainnya?app=unknown")).toBe(false);
    expect(isMvpRoute("/swot")).toBe(false);
    expect(isMvpRoute("/asset")).toBe(false);
    expect(isMvpRoute("/bcg")).toBe(false);
    expect(isMvpRoute("/framework/press-release-canvas")).toBe(false);
    expect(isMvpRoute("/incoterms")).toBe(false);
    expect(isMvpRoute("/kurasi/ekonomi")).toBe(false);
    expect(isMvpRoute("/valuasi")).toBe(false);
    expect(isMvpRoute("/water")).toBe(false);
    expect(isMvpRoute("/klien")).toBe(false);
  });

  it("classifies maturity tiers accurately", () => {
    expect(classifyFeatureMaturity("/task-manager")).toBe("mvp");
    expect(classifyFeatureMaturity("/swot")).toBe("memory_matrix");
    expect(classifyFeatureMaturity("/valuasi")).toBe("calculator_utility");
    expect(classifyFeatureMaturity("/water")).toBe("calculator_utility");
    expect(classifyFeatureMaturity("/incoterms")).toBe("reference_guide");
    expect(classifyFeatureMaturity("/kurasi/ekonomi")).toBe("reference_guide");
    expect(classifyFeatureMaturity("/bcg")).toBe("framework_viewer");
    expect(classifyFeatureMaturity("/framework/unit-economics-clvcac")).toBe("framework_viewer");
    expect(classifyFeatureMaturity("/klien")).toBe("portal_readonly");
    expect(classifyFeatureMaturity("/personal-life-management?module=mental-wellbeing")).toBe("template_suite");
  });

  it("returns black inverted pill class and Belum MVP tooltip only for non-MVP routes", () => {
    expect(getFeaturePillClassName("/task-manager")).toBe(DEFAULT_FEATURE_PILL_CLASS);
    expect(getFeaturePillClassName("/bcg")).toBe(NON_MVP_FEATURE_PILL_CLASS);
    expect(NON_MVP_FEATURE_PILL_CLASS).toContain("bg-black");
    expect(NON_MVP_FEATURE_PILL_CLASS).toContain("text-white");
    expect(getFeaturePillTitle("Task Manager", "Kelola tugas", "/task-manager")).toBe("Kelola tugas");
    expect(getFeaturePillTitle("BCG Matrix", "Analisis portofolio", "/bcg")).toBe("Analisis portofolio · Belum MVP");
  });
});
