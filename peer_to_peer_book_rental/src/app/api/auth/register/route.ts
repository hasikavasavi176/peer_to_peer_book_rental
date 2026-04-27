import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { rollNumber, email, name, section, branch, phone, password } = await req.json();

    if (!rollNumber || !email || !name || !section || !branch || !phone || !password) {
      return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
    }

    // Check existing
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { rollNumber },
          { email }
        ]
      }
    });

    if (existing) {
      return NextResponse.json({ message: 'User with this roll number or email already exists' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // If first user, make them ADMIN
    const userCount = await prisma.user.count();
    const role = userCount === 0 ? 'ADMIN' : 'STUDENT';

    const user = await prisma.user.create({
      data: {
        rollNumber,
        email,
        name,
        section,
        branch,
        phone,
        password: hashedPassword,
        role
      }
    });

    return NextResponse.json({ message: 'User created successfully', user: { id: user.id } }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}
