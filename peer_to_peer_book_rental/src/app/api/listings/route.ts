import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { title, description, condition, price, duration, photoUrl } = await req.json();

    if (!title || !description || !condition || !price || !duration) {
      return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
    }

    const listing = await prisma.bookListing.create({
      data: {
        title,
        description,
        condition,
        price,
        duration,
        photoUrl,
        userId: session.user.id
      }
    });

    return NextResponse.json({ message: 'Listing created successfully', listing }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    if (id) {
       const listing = await prisma.bookListing.findUnique({
         where: { id },
         include: { user: { select: { name: true, rollNumber: true, branch: true } } }
       });
       return NextResponse.json(listing);
    }

    const listings = await prisma.bookListing.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, branch: true } }
      }
    });

    return NextResponse.json(listings);
  } catch (error: any) {
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}
