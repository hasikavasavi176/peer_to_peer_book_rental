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

    const { content, listingId, receiverId } = await req.json();

    if (!content || !listingId || !receiverId) {
      return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
    }

    const message = await prisma.message.create({
      data: {
        content,
        listingId,
        receiverId,
        senderId: session.user.id
      }
    });

    return NextResponse.json({ message: 'Message sent', data: message }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const listingId = url.searchParams.get('listingId');
    const partnerId = url.searchParams.get('partnerId');

    // If listingId and partnerId are provided, fetch specific chat
    if (listingId && partnerId) {
      const messages = await prisma.message.findMany({
        where: {
          listingId,
          OR: [
            { senderId: session.user.id, receiverId: partnerId },
            { senderId: partnerId, receiverId: session.user.id }
          ]
        },
        orderBy: { timestamp: 'asc' },
        include: {
          sender: { select: { name: true, rollNumber: true } }
        }
      });
      return NextResponse.json(messages);
    }
    
    // Otherwise fetch all distinct chats the user is involved in
    // SQLite doesn't support distinct on fields well with Prisma, so we fetch all and group in JS.
    const allMessages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: session.user.id },
          { receiverId: session.user.id }
        ]
      },
      orderBy: { timestamp: 'desc' },
      include: {
        listing: { select: { title: true } },
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } }
      }
    });

    const uniqueChatsMap = new Map();
    allMessages.forEach(m => {
      const isSender = m.senderId === session.user.id;
      const partnerId = isSender ? m.receiverId : m.senderId;
      const partnerObj = isSender ? m.receiver : m.sender;
      
      const key = `${m.listingId}_${partnerId}`;
      if (!uniqueChatsMap.has(key)) {
        uniqueChatsMap.set(key, {
          listingId: m.listingId,
          listingTitle: m.listing.title,
          partnerId,
          partnerName: partnerObj.name,
          latestMessage: m.content,
          timestamp: m.timestamp
        });
      }
    });

    return NextResponse.json(Array.from(uniqueChatsMap.values()));
  } catch (error: any) {
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}
