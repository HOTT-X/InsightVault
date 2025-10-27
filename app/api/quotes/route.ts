import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

function getUserId(req: NextRequest): number | null {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;
  const payload = verifyToken(token);
  return payload?.userId || null;
}

export async function GET(req: NextRequest) {
  const quotes = await prisma.quote.findMany({
    include: { 
      user: true,
      tags: {
        include: {
          tag: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ quotes });
}

export async function POST(req: NextRequest) {
  const userId = getUserId(req);
  if (!userId) {
    return NextResponse.json({ error: '未登录' }, { status: 401 });
  }

  const { content, author, tags } = await req.json();
  
  // 处理标签
  const tagNames = tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t: string) => t.trim()).filter(Boolean)) : [];
  
  const quote = await prisma.quote.create({
    data: { 
      content, 
      author: author || '', 
      userId,
      tags: {
        create: tagNames.map((tagName: string) => ({
          tag: {
            connectOrCreate: {
              where: { name: tagName },
              create: { name: tagName }
            }
          }
        }))
      }
    },
    include: { 
      user: true,
      tags: {
        include: {
          tag: true
        }
      }
    },
  });

  return NextResponse.json({ quote });
}

