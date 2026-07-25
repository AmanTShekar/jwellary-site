import { prisma } from "@/lib/prisma";

export interface CreateContactMessageInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export async function createContactMessage(input: CreateContactMessageInput) {
  return prisma.contactMessage.create({
    data: input,
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      message: true,
      createdAt: true,
    },
  });
}

export async function getAllContactMessages(page = 1, limit = 20) {
  const [data, total] = await Promise.all([
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        subject: true,
        message: true,
        read: true,
        createdAt: true,
      },
    }),
    prisma.contactMessage.count(),
  ]);
  return { data, total, page, limit };
}

export async function markContactMessageRead(id: string) {
  return prisma.contactMessage.update({
    where: { id },
    data: { read: true },
  });
}

export async function deleteContactMessage(id: string) {
  return prisma.contactMessage.delete({ where: { id } });
}
