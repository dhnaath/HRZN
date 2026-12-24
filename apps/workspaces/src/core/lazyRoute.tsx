import React, { Suspense } from "react";

export function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-[240px] w-full items-center justify-center p-8"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5 text-xs font-medium text-muted-foreground">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        <span>Memuat modul...</span>
      </div>
    </div>
  );
}

/**
 * Lazily loads a named React component export with a shared Suspense boundary.
 */
export function lazyNamed<
  TModule extends Record<string, unknown>,
  TKey extends keyof TModule,
  TProps extends object = TModule[TKey] extends React.ComponentType<infer P>
    ? P extends object
      ? P
      : Record<string, never>
    : Record<string, never>,
>(
  loader: () => Promise<TModule>,
  exportName: TKey,
): React.FC<TProps> {
  const LazyComponent = React.lazy(async () => {
    const mod = await loader();
    return {
      default: mod[exportName] as React.ComponentType<TProps>,
    };
  });

  function LazyRouteWrapper(props: TProps) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        {React.createElement(LazyComponent, props)}
      </Suspense>
    );
  }

  LazyRouteWrapper.displayName = `Lazy(${String(exportName)})`;
  return LazyRouteWrapper;
}

/**
 * Lazily loads a default React component export with a shared Suspense boundary.
 */
export function lazyDefault<TProps extends object = Record<string, never>>(
  loader: () => Promise<{ default: React.ComponentType<TProps> }>,
  displayName = "Default",
): React.FC<TProps> {
  const LazyComponent = React.lazy(loader);

  function LazyDefaultWrapper(props: TProps) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        {React.createElement(LazyComponent, props)}
      </Suspense>
    );
  }

  LazyDefaultWrapper.displayName = `Lazy(${displayName})`;
  return LazyDefaultWrapper;
}
