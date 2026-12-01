import { auth } from "@/auth";
import { SidebarAccountMenu } from "@/components/layout/sidebar-account-menu";

export async function SidebarAccount() {
  const session = await auth();

  return (
    <SidebarAccountMenu
      name={session?.user?.name ?? null}
      email={session?.user?.email ?? null}
    />
  );
}
