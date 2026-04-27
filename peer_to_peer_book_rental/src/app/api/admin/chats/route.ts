import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  
  const messages = await prisma.message.findMany({
    include: {
      sender: { select: { rollNumber: true, name: true } },
      receiver: { select: { rollNumber: true, name: true } },
      listing: { select: { title: true } }
    },
    orderBy: { timestamp: 'desc' }
  });
  
  return NextResponse.json(messages);
}
