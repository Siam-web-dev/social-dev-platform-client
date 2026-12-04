"use client";

import { Avatar, Button, Dropdown, Label, Separator } from "@heroui/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  LuCalendarCheck,
  LuCalendarPlus,
  LuChevronDown,
  LuLayoutList,
  LuLogOut,
} from "react-icons/lu";
import { clearAuthTokenCache } from "@/lib/api";
import { setSigningOut, signOut } from "@/lib/auth-client";

function getInitials(name, email) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileDropdown({ user }) {
  const router = useRouter();
  const initials = getInitials(user?.name, user?.email);

  async function handleAction(key) {
    if (key === "create-event") {
      router.push("/create-event");
      return;
    }
    if (key === "manage-events") {
      router.push("/manage-events");
      return;
    }
    if (key === "joined-events") {
      router.push("/joined-events");
      return;
    }
    if (key === "logout") {
      try {
        setSigningOut(true);
        clearAuthTokenCache();
        await signOut();
        toast.success("Logged out successfully.");
        router.push("/");
        router.refresh();
      } catch {
        toast.error("Failed to sign out. Please try again.");
      } finally {
        setTimeout(() => setSigningOut(false), 1000);
      }
    }
  }

  return (
    <Dropdown>
      <Button
        variant="ghost"
        size="sm"
        aria-label="Open profile menu"
        className="h-10 gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 pr-3 text-[var(--text-main)] hover:bg-[var(--surface-secondary)]"
      >
        <Avatar size="sm" className="h-7 w-7 bg-[var(--brand-primary)] text-white">
          {user?.image ? <Avatar.Image alt={user?.name || "User"} src={user.image} /> : null}
          <Avatar.Fallback className="bg-[var(--brand-primary)] text-xs font-semibold text-white">
            {initials}
          </Avatar.Fallback>
        </Avatar>
        <span className="hidden max-w-[130px] truncate text-sm font-medium sm:inline">
          {user?.name || user?.email || "Account"}
        </span>
        <LuChevronDown className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
      </Button>

      <Dropdown.Popover placement="bottom end" className="min-w-[230px]">
        <div className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">
          <p className="truncate text-sm font-semibold text-[var(--text-main)]">
            {user?.name || "Community Member"}
          </p>
          {user?.email ? (
            <p className="truncate text-xs text-[var(--text-muted)]">{user.email}</p>
          ) : null}
        </div>
        <Dropdown.Menu onAction={handleAction}>
          <Dropdown.Item id="create-event" textValue="Create Event">
            <LuCalendarPlus className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            <Label>Create Event</Label>
          </Dropdown.Item>
          <Dropdown.Item id="manage-events" textValue="Manage Events">
            <LuLayoutList className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            <Label>Manage Events</Label>
          </Dropdown.Item>
          <Dropdown.Item id="joined-events" textValue="Joined Events">
            <LuCalendarCheck className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            <Label>Joined Events</Label>
          </Dropdown.Item>
          <Separator />
          <Dropdown.Item id="logout" textValue="Logout" variant="danger">
            <LuLogOut className="h-4 w-4 shrink-0 text-danger" />
            <Label>Logout</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
