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
  
  const listings = await prisma.bookListing.findMany({
    include: { user: { select: { rollNumber: true, name: true } } },
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json(listings);
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if(!id) return NextResponse.json({ message: 'Missing id' }, { status: 400 });
  
  await prisma.bookListing.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
