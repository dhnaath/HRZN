import { beforeEach, describe, expect, it } from "vitest";
import { buildLauncherBookComponents } from "@/hooks/useLauncherViewMode";
import {
  findLauncherPageIndexForRoute,
  getLastActiveApp,
  getLastLauncherPage,
  recordActiveApp,
  setLastLauncherPage,
} from "@/utils/launcherCategoryMapper";
import { sanitizeHttpUrl, sanitizeImageSrc } from "@/utils/safeUrl";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe("launcher navigation & book component mapping", () => {
  beforeEach(() => {
    const storage = createMemoryStorage();
    Object.defineProperty(globalThis, "localStorage", {
      value: storage,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: storage },
      configurable: true,
      writable: true,
    });
  });

  it("normalizes and deduplicates module components across all 10 categories", () => {
    const components = buildLauncherBookComponents({
      categoryGroups: [
        {
          name: "Tools",
          items: [
            { title: "SWOT Analysis", to: "/swot" },
            { title: "swot analysis", to: "/swot-dup" },
            { title: "Upcoming Tool", to: "/upcoming", inverted: true },
          ],
        },
        {
          name: "Analytics",
          items: [{ title: "PESTEL Analysis", to: "/pestel" }],
        },
      ],
      fallbackTo: "/fallback",
    });

    expect(components.tools).toHaveLength(1);
    expect(components.tools[0]).toMatchObject({
      title: "SWOT Analysis",
      to: "/swot",
    });
    expect(components.analytics).toHaveLength(1);
    expect(components.dashboards).toHaveLength(0);
    expect(components.settings).toHaveLength(0);
  });

  it("returns -1 for root or unknown routes and never overwrites origin launcher slide on recordActiveApp", () => {
    expect(findLauncherPageIndexForRoute("/")).toBe(-1);
    expect(findLauncherPageIndexForRoute("/home")).toBe(-1);
    expect(findLauncherPageIndexForRoute("/non-existent-route-xyz")).toBe(-1);

    setLastLauncherPage(4);
    expect(getLastLauncherPage()).toBe(4);

    recordActiveApp("/ansoff");
    expect(getLastActiveApp()).toBe("/ansoff");
    expect(getLastLauncherPage()).toBe(4);
  });
});

describe("safeUrl validation", () => {
  it("allows only http and https external URLs", () => {
    expect(sanitizeHttpUrl("https://example.com/path?a=1")).toBe(
      "https://example.com/path?a=1",
    );
    expect(sanitizeHttpUrl("http://example.com")).toBe("http://example.com/");
    expect(sanitizeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeHttpUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeHttpUrl("vbscript:msgbox(1)")).toBeNull();
    expect(sanitizeHttpUrl("not a url")).toBeNull();
  });

  it("allows only safe image sources and blocks scriptable schemes", () => {
    expect(sanitizeImageSrc("/assets/logo.png")).toBe("/assets/logo.png");
    expect(sanitizeImageSrc("https://cdn.example.com/icon.webp")).toBe(
      "https://cdn.example.com/icon.webp",
    );
    expect(sanitizeImageSrc("data:image/png;base64,iVBORw0KGgo=")).toBe(
      "data:image/png;base64,iVBORw0KGgo=",
    );
    expect(sanitizeImageSrc("//evil.example.com/x.png")).toBeNull();
    expect(sanitizeImageSrc("javascript:alert(1)")).toBeNull();
    expect(sanitizeImageSrc("data:image/svg+xml;base64,PHN2Zz4=")).toBeNull();
    expect(sanitizeImageSrc("data:text/html;base64,PHNjcmlwdD4=")).toBeNull();
  });
});
