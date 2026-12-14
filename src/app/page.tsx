import { Suspense } from "react";
import { DashboardClient } from "@/components/DashboardClient";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading OrbitHire Command Center...
        </div>
      }
    >
      <DashboardClient />
    </Suspense>
  );
}
