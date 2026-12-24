import { describe, test, expect } from "vitest";
import { PRODUCT, IS_MRDN, ownsProductRoute, switchDestination } from "../product";
import { WORKSPACE_PAGES } from "@/config/workspacePages";
import { LAUNCHER_PAGE_OPTIONS } from "@/config/launcherPageOptions";
import { navKonsultan } from "@/config/nav";
import { WORK_APPS } from "@/features/work-productivity/WorkProductivityPage";
import { getHierarchyPages } from "@/core/hierarchyRegistry";

describe("Sphere product profile", () => {
  test("catalog and launcher expose the same root workspace set", () => {
    const expected = IS_MRDN
      ? ["mode_phase_side", "mode_employment", "mode_creative", "mode_personal", "mode_networks"]
      : ["financial", "mode_business", "mode_public_affairs", "mode_employment", "mode_research", "mode_sharia"];
    expect(WORKSPACE_PAGES.map(w => w.id)).toEqual(expected);
    expect(LAUNCHER_PAGE_OPTIONS.map(w => w.id)).toEqual(expected);
    expect(getHierarchyPages().map(w => w.id)).toEqual(expected);
  });
  test("household and corporate risk are not merged together", () => {
    const work = WORKSPACE_PAGES.find(p => p.id === "mode_employment")!;
    const ids = work.modules.map(m => m.id);
    const apps = WORK_APPS.map(m => m.id);
    expect(ids.includes("fam-emergency-prep")).toBe(IS_MRDN);
    expect(apps.includes("emergency-preparedness")).toBe(IS_MRDN);
    expect(ids.some(id => id.startsWith("emp-"))).toBe(!IS_MRDN);
    expect(apps.includes("risk-management")).toBe(!IS_MRDN);
  });
  test("every hierarchy module and active component belongs to its product", () => {
    for (const page of getHierarchyPages()) for (const category of page.categories) for (const module of category.modules) {
      expect(ownsProductRoute(module.routePath), module.routePath).toBe(true);
      for (const key of module.activeComponentKeys) {
        const route = module.components[key].routePath;
        expect(ownsProductRoute(route), route).toBe(true);
      }
    }
  });
  test("navigation excludes other product and generic native-only routes", () => {
    expect(navKonsultan.flatMap(g => g.items).every(item => ownsProductRoute(item.to))).toBe(true);
    expect(ownsProductRoute("/personal/finance-os")).toBe(IS_MRDN);
    expect(ownsProductRoute("/klien")).toBe(!IS_MRDN);
    expect(ownsProductRoute("/pomodoro")).toBe(false);
    expect(switchDestination("/pomodoro")).toContain("4173/#/waktu");
    expect(PRODUCT).toBe(IS_MRDN ? "mrdn" : "hrzn");
  });
});
