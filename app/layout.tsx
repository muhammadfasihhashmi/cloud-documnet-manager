import type { Metadata } from "next";
import { Geist } from "next/font/google";
import NextTopLoader from "nextjs-toploader";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from "@/lib/providers";
import { cn } from "@/lib/utils";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Cloud Document Manager",
  description: "Manage your documents in the cloud.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("h-full", "font-sans", geist.variable)}>
      <body className="min-h-full flex flex-col">
        <QueryClientProvider>
          <TooltipProvider>
            <NextTopLoader color="#7dd3fc" showSpinner={false} />
            {children}
          </TooltipProvider>
          <Toaster position="top-center" />
        </QueryClientProvider>
      </body>
    </html>
  );
}
