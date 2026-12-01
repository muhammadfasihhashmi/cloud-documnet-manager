import { Suspense, type CSSProperties, type ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarAccount } from "@/components/layout/sidebar-account";
import { SidebarAccountMenu } from "@/components/layout/sidebar-account-menu";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "20rem",
        } as CSSProperties
      }
    >
      <AppSidebar
        account={
          <Suspense fallback={<SidebarAccountMenu pending />}>
            <SidebarAccount />
          </Suspense>
        }
      />
      <SidebarInset className="min-w-0 bg-slate-50/70">
        <div className="min-h-svh">
          <AppHeader />
          <main className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
            {children}
            <p className="pt-1 text-center text-xs text-slate-400">
              CloudDesk · Student Cloud Computing Project · Demo workspace
            </p>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
