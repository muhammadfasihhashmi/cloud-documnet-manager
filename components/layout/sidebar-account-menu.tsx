"use client";

import { useRouter } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSignOut } from "@/hooks/use-sign-out";

type SidebarAccountMenuProps = {
  pending?: boolean;
  name?: string | null;
  email?: string | null;
};

export function SidebarAccountMenu({
  pending = false,
  name = null,
  email = null,
}: SidebarAccountMenuProps) {
  const router = useRouter();
  const { mutate: logOut, isPending: isLoggingOut } = useSignOut();
  const profile = accountProfile(name, email);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open user menu"
        aria-busy={pending || undefined}
        disabled={pending}
        className="flex w-full items-center gap-2 rounded-md p-1 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring disabled:pointer-events-none"
      >
        <Avatar>
          <AvatarFallback
            className={
              pending
                ? "animate-pulse bg-sky-300/70 text-xs font-semibold text-slate-950"
                : "bg-sky-300 text-xs font-semibold text-slate-950"
            }
          >
            {pending ? "" : profile.initials}
          </AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
          <span className="block truncate text-sm font-medium">
            {pending ? "Loading account…" : profile.name}
          </span>
          <span
            className="block truncate text-xs text-sidebar-foreground/60"
            title={pending ? undefined : profile.email}
          >
            {pending ? "Checking session" : profile.email}
          </span>
        </span>
        <MoreHorizontal className="size-4 text-sidebar-foreground/60 group-data-[collapsible=icon]:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem disabled>Settings</DropdownMenuItem>
        <DropdownMenuItem disabled>Help &amp; support</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={pending || isLoggingOut}
          onClick={() => {
            if (pending || isLoggingOut) {
              return;
            }

            logOut(undefined, {
              onSuccess: () => {
                toast.success("Logged out.", { id: "logout-status" });
                router.push("/login");
                router.refresh();
              },
              onError: (logoutError) => {
                toast.error(logoutError.message, { id: "logout-status" });
              },
            });
          }}
        >
          {isLoggingOut ? "Logging out..." : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function accountProfile(name: string | null, email: string | null) {
  const trimmedName = name?.trim() ?? "";
  const trimmedEmail = email?.trim() ?? "";

  if (trimmedName) {
    return {
      name: trimmedName,
      email: trimmedEmail || "No email",
      initials: initialsFrom(trimmedName),
    };
  }

  if (trimmedEmail) {
    const localPart = trimmedEmail.split("@")[0] ?? "";
    const words = localPart.replace(/[._+-]+/g, " ").trim();
    const derived = words ? titleCase(words) : "Account";

    return {
      name: derived,
      email: trimmedEmail,
      initials: initialsFrom(derived),
    };
  }

  return {
    name: "Account",
    email: "No email",
    initials: "AC",
  };
}

function initialsFrom(value: string) {
  const parts = value
    .split(/\s+/)
    .map((part) => [...part].filter((character) => letterOrNumber(character)).join(""))
    .filter((part) => part.length > 0);

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .map((word) => {
      const characters = [...word];
      const first = characters.findIndex((character) => letterOrNumber(character));

      if (first === -1) {
        return word;
      }

      characters[first] = characters[first].toUpperCase();
      return characters.join("");
    })
    .join(" ");
}

function letterOrNumber(character: string) {
  return /[\p{L}\p{N}]/u.test(character);
}
