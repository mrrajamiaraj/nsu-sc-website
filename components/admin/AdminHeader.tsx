import { LogOut, Menu } from "lucide-react";
import { logoutAction } from "@/lib/auth-actions";

export function AdminHeader({
  email,
  menuOpen,
  onMenuClick,
}: {
  email: string;
  menuOpen: boolean;
  onMenuClick: () => void;
}) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-hi/10 bg-surface/40 px-4 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open dashboard menu"
          aria-expanded={menuOpen}
          aria-controls="admin-menu"
          className="rounded-full p-2 text-ink/75 hover:text-hi md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <p className="truncate text-sm text-ink/60">
          Signed in as <span className="text-hi">{email}</span>
        </p>
      </div>
      <form action={logoutAction} className="shrink-0">
        <button
          type="submit"
          className="flex items-center gap-2 rounded-full border border-hi/15 bg-hi/5 px-4 py-2 text-sm text-ink/75 transition-colors hover:bg-hi/10 hover:text-hi"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </form>
    </header>
  );
}
