import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";

export interface CreateUserInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface UserResult {
  id: string;
  name: string | null;
  email: string;
  role: Role;
}

export async function createUser(input: CreateUserInput): Promise<UserResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new Error("Email already registered");
  }

  const hashed = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      password: hashed,
      role: "USER",
    },
    select: { id: true, name: true, email: true, role: true },
  });

  return user;
}

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true },
  });
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true },
  });
}
