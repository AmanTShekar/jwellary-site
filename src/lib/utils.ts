import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return email || "—";
  const [name, domain] = email.split("@");
  const maskedName = name.length <= 1 ? name : name[0] + "***";
  const domainParts = domain.split(".");
  const domainName = domainParts[0];
  const maskedDomain = domainName.length <= 1 ? domainName : domainName[0] + "***";
  return `${maskedName}@${maskedDomain}.${domainParts.slice(1).join(".")}`;
}


