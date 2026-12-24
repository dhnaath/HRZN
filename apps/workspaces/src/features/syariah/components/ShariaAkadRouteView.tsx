import { useEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { AppShell } from "@/app/app-shell";
import {
  StandaloneAkadApp,
  AKAD_DATA,
  resolveAkadId,
} from "@/features/syariah/components/AkadStandaloneViews";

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

export function ShariaAkadRouteView({ appOverride }: { appOverride?: string } = {}) {
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const rawApp = appOverride ?? getSearchParam(searchStr, "app");
  const akadId = resolveAkadId(rawApp);
  const navigate = useNavigate();

  if (!akadId) {
    return <SafeRedirect to="/islamic-principles-and-sharia-values" />;
  }

  const info = AKAD_DATA[akadId];

  return (
    <AppShell title={info.title} subtitle={info.tagline}>
      <div className="w-full">
        <StandaloneAkadApp
          akadId={akadId}
          onSelectAkad={(newAkad) => {
            navigate({
              to: "/syariah/akad",
              search: { app: newAkad },
            } as any);
          }}
        />
      </div>
    </AppShell>
  );
}
