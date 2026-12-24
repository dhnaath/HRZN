import { useEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { AppShell } from "@/app/app-shell";
import {
  StandaloneProhibitedApp,
  PROHIBITED_DATA,
  resolveProhibitedId,
} from "@/features/syariah/components/ProhibitedStandaloneViews";

function getSearchParam(searchStr: string | undefined, key: string): string | undefined {
  if (!searchStr) return undefined;
  try {
    const raw = searchStr.startsWith("?") ? searchStr.slice(1) : searchStr;
    return new URLSearchParams(raw).get(key) ?? undefined;
  } catch {
    return undefined;
  }
}

function SafeRedirect({ to }: { to: string }) {
  const navigate = useNavigate();
  const redirectedRef = useRef<string | null>(null);

  useEffect(() => {
    if (redirectedRef.current === to) return;
    redirectedRef.current = to;
    navigate({ to: to as any, replace: true });
  }, [navigate, to]);

  return null;
}

export function ShariaTerlarangRouteView({ appOverride }: { appOverride?: string } = {}) {
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const rawApp = appOverride ?? getSearchParam(searchStr, "app");
  const prohibitedId = resolveProhibitedId(rawApp);
  const navigate = useNavigate();

  if (!prohibitedId) {
    return <SafeRedirect to="/islamic-principles-and-sharia-values" />;
  }

  const info = PROHIBITED_DATA[prohibitedId];

  return (
    <AppShell title={info.title} subtitle={info.tagline}>
      <div className="w-full">
        <StandaloneProhibitedApp
          prohibitedId={prohibitedId}
          onSelectProhibited={(newItem) => {
            navigate({
              to: "/syariah/terlarang",
              search: { app: newItem },
            } as any);
          }}
        />
      </div>
    </AppShell>
  );
}
