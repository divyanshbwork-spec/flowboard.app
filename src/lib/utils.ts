import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .substring(0, 50);
}

export function generateInviteToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
}

export const LABEL_COLORS = [
  { id: "red", label: "Red", bg: "bg-red-100", text: "text-red-700", hex: "#fee2e2" },
  { id: "orange", label: "Orange", bg: "bg-orange-100", text: "text-orange-700", hex: "#ffedd5" },
  { id: "yellow", label: "Yellow", bg: "bg-yellow-100", text: "text-yellow-700", hex: "#fef9c3" },
  { id: "green", label: "Green", bg: "bg-green-100", text: "text-green-700", hex: "#dcfce7" },
  { id: "blue", label: "Blue", bg: "bg-blue-100", text: "text-blue-700", hex: "#dbeafe" },
  { id: "purple", label: "Purple", bg: "bg-purple-100", text: "text-purple-700", hex: "#f3e8ff" },
  { id: "pink", label: "Pink", bg: "bg-pink-100", text: "text-pink-700", hex: "#fce7f3" },
];

export const PRIORITY_CONFIG = {
  none: { label: "No Priority", color: "text-gray-400", bg: "bg-gray-100" },
  low: { label: "Low", color: "text-blue-600", bg: "bg-blue-50" },
  medium: { label: "Medium", color: "text-yellow-600", bg: "bg-yellow-50" },
  high: { label: "High", color: "text-orange-600", bg: "bg-orange-50" },
  urgent: { label: "Urgent", color: "text-red-600", bg: "bg-red-50" },
};

export const BOARD_COLORS = [
  "#4f46e5", "#7c3aed", "#db2777", "#dc2626",
  "#d97706", "#16a34a", "#0891b2", "#0284c7",
];
