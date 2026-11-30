import type { UserRole } from "@/types/database";

export function canManageAcademy(role: UserRole): boolean {
  return role === "super_admin";
}

export function canMarkAttendance(role: UserRole): boolean {
  return role === "super_admin" || role === "teacher";
}

export function canAssignHomework(role: UserRole): boolean {
  return role === "super_admin" || role === "teacher";
}

export function canViewPayments(role: UserRole): boolean {
  return role === "super_admin" || role === "parent" || role === "student";
}

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "super_admin":
      return "/admin";
    case "teacher":
      return "/teacher";
    case "parent":
      return "/parent";
    case "student":
    default:
      return "/student";
  }
}
