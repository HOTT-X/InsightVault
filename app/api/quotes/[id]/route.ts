import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

function getUserId(req: NextRequest): number | null {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;
  const payload = verifyToken(token);
  return payload?.userId || null;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserId(req);
  if (!userId) {
    return NextResponse.json({ error: '未登录' }, { status: 401 });
  }

  const { id } = await params;
  const { content, author, tags } = await req.json();

  const quote = await prisma.quote.findUnique({ where: { id: parseInt(id) } });
  if (!quote || quote.userId !== userId) {
    return NextResponse.json({ error: '无权操作' }, { status: 403 });
  }

  // 处理标签
  const tagNames = tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t: string) => t.trim()).filter(Boolean)) : [];
  
  // 先删除旧的标签
  await prisma.quoteTag.deleteMany({
    where: { quoteId: parseInt(id) }
  });

  const updated = await prisma.quote.update({
    where: { id: parseInt(id) },
    data: { 
      content, 
      author,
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

  return NextResponse.json({ quote: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserId(req);
  if (!userId) {
    return NextResponse.json({ error: '未登录' }, { status: 401 });
  }

  const { id } = await params;
  const quote = await prisma.quote.findUnique({ where: { id: parseInt(id) } });
  if (!quote || quote.userId !== userId) {
    return NextResponse.json({ error: '无权操作' }, { status: 403 });
  }

  await prisma.quote.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ success: true });
}

