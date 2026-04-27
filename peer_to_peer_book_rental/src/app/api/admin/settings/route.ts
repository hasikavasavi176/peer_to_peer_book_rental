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
  
  const setting = await prisma.appSetting.findUnique({ where: { id: "global" }});
  return NextResponse.json(setting);
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  
  const { backgroundColor, accentColor } = await req.json();
  
  const setting = await prisma.appSetting.upsert({
    where: { id: "global" },
    update: { backgroundColor, accentColor },
    create: { id: "global", backgroundColor, accentColor, appTitle: "Pragati Peer Rentals" }
  });
  
  return NextResponse.json(setting);
}
