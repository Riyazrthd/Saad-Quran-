"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Bell,
  Clock,
  Menu,
  X,
  CheckCheck,
  Home,
} from "lucide-react";
import { BrandCrest } from "@/components/ui/IslamicPattern";
import { createClient } from "@/lib/supabase/client";
import type { NotificationItem, Profile } from "@/types/database";
import { getTimezoneOffsetLabel } from "@/lib/timezone";

export interface NavTab {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface DashboardShellProps {
  profile: Profile;
  roleLabel: string;
  tabs: NavTab[];
  activeTab: string;
  onTabChange: (id: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead?: () => void;
  children: React.ReactNode;
}

export function DashboardShell({
  profile,
  roleLabel,
  tabs,
  activeTab,
  onTabChange,
  notifications,
  onMarkAllRead,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#FAF8F0] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#123D32] text-[#FAF8F0] px-4 py-3 flex items-center justify-between border-b border-[#C6A15B]/30">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-[#185B45]"
            aria-label="Toggle Sidebar"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <BrandCrest className="w-8 h-8" />
          <span className="font-serif-display font-bold text-lg">Saad Quran</span>
        </div>
        <button
          type="button"
          onClick={() => setNotifOpen(!notifOpen)}
          className="relative p-2 rounded-lg hover:bg-[#185B45]"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5 text-[#C6A15B]" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-400" />
          )}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "fixed inset-y-0 left-0 z-50 w-72" : "hidden"
        } lg:block lg:w-68 shrink-0 bg-[#123D32] text-[#FAF8F0] border-r border-[#C6A15B]/30 flex flex-col justify-between`}
      >
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandCrest className="w-9 h-9" />
              <div>
                <span className="font-serif-display font-bold text-lg block leading-none">
                  SAAD QURAN
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C6A15B]">
                  {roleLabel}
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-[#FAF8F0]/70"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onTabChange(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#C6A15B] text-[#123D32] font-bold"
                      : "text-[#FAF8F0]/85 hover:bg-[#185B45]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        active
                          ? "bg-[#123D32] text-[#FAF8F0]"
                          : "bg-[#C6A15B]/25 text-[#C6A15B]"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-[#C6A15B]/20 space-y-3">
          <div className="text-xs text-[#FAF8F0]/75 space-y-1">
            <p className="font-semibold text-[#FAF8F0] truncate">{profile.full_name}</p>
            <p className="truncate opacity-75">{profile.email}</p>
            <p className="flex items-center gap-1.5 text-[#C6A15B] pt-1">
              <Clock className="w-3.5 h-3.5" />
              <span className="truncate">
                {profile.timezone} ({getTimezoneOffsetLabel(profile.timezone)})
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#C6A15B]/30 text-xs font-semibold hover:bg-[#185B45]"
            >
              <Home className="w-3.5 h-3.5" /> Website
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-900/40 border border-red-400/30 text-xs font-semibold hover:bg-red-900/60 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Top Bar */}
        <header className="hidden lg:flex items-center justify-between px-8 py-4 bg-white border-b border-[#C6A15B]/25">
          <div>
            <h1 className="font-serif-display text-2xl font-bold text-[#123D32]">
              Assalamu Alaikum, {profile.full_name}
            </h1>
            <p className="text-xs text-[#242A27]/65">
              Saad Quran Academy • {roleLabel} • Local Timezone: {profile.timezone}
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#C6A15B]/35 text-xs font-semibold text-[#123D32] hover:bg-[#FAF8F0] cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#C6A15B]" />
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#123D32] text-[#FAF8F0] text-[10px]">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#C6A15B]/40 shadow-xl z-40 p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#C6A15B]/20 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#123D32]">
                    Recent Notifications
                  </span>
                  {onMarkAllRead && unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs text-[#185B45] font-semibold inline-flex items-center gap-1 hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#242A27]/60 py-4 text-center">
                    No notifications yet.
                  </p>
                ) : (
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl text-xs border ${
                          n.is_read
                            ? "bg-[#FAF8F0]/50 border-transparent"
                            : "bg-[#123D32]/5 border-[#C6A15B]/30"
                        }`}
                      >
                        <p className="font-semibold text-[#123D32]">{n.title}</p>
                        <p className="text-[#242A27]/80 mt-0.5">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
