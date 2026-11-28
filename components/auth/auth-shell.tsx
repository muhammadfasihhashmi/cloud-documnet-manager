import Link from "next/link";
import { Cloud } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Cloud className="size-4" />
            </div>
            CloudDesk
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">{children}</div>
        </div>
      </div>
      <div className="relative hidden bg-sidebar text-sidebar-foreground lg:block">
        <div className="flex h-full flex-col justify-end p-10">
          <p className="max-w-sm text-2xl font-semibold tracking-tight">
            Your documents, in one place.
          </p>
          <p className="mt-2 max-w-sm text-sm text-sidebar-foreground/70">
            Upload, organize, and manage your documents in the cloud.
          </p>
        </div>
      </div>
    </div>
  );
}
