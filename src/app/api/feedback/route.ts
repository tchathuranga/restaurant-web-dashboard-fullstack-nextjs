import { NextResponse } from 'next/server';
import { errorMessage } from '@/server/http';
import { prisma, withLegacyId } from '@/server/prisma';

export const dynamic = 'force-dynamic';

// GET all guest feedback, newest first. Guests send it from the website, so there is no POST here.
export async function GET() {
  try {
    const rows = await prisma.feedback.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json({ success: true, data: rows.map(withLegacyId) }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: errorMessage(error, 'Failed to fetch feedback') },
      { status: 500 }
    );
  }
}
