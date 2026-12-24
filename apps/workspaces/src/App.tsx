import { MotionConfig } from "framer-motion";
import { RouterProvider } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppErrorBoundary } from "./components/common/AppErrorBoundary";
import { SessionProvider } from "./core/session";
import { PenyediaProfil } from "./lib/profile";
import { getRouter } from "./router";

const queryClient = new QueryClient();
const router = getRouter(queryClient);

export default function App() {
  return (
    <AppErrorBoundary>
      <SessionProvider queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <PenyediaProfil>
            <MotionConfig reducedMotion="user">
              <RouterProvider router={router} />
            </MotionConfig>
          </PenyediaProfil>
        </QueryClientProvider>
      </SessionProvider>
    </AppErrorBoundary>
  );
}
