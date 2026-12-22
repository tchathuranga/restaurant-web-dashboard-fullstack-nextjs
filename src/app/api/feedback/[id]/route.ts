import { NextRequest, NextResponse } from 'next/server';
import { prisma, withLegacyId } from '@/server/prisma';
import { errorMessage, isNotFound } from '@/server/http';
import { FEEDBACK_STATUS_VALUES, STAFF_NOTE_MAX } from '@/constants/feedback';

// PUT change the status and/or the staff note. The guest's own words are never edited.
export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const data: { status?: string; staffNote?: string | null } = {};

    if (body.status !== undefined) {
      if (!FEEDBACK_STATUS_VALUES.includes(body.status)) {
        return NextResponse.json({ success: false, error: 'Unknown status' }, { status: 400 });
      }
      data.status = body.status;
    }
    if (body.staffNote !== undefined) {
      if (body.staffNote !== null && typeof body.staffNote !== 'string') {
        return NextResponse.json({ success: false, error: 'Note must be text' }, { status: 400 });
      }
      const note = (body.staffNote ?? '').trim();
      if (note.length > STAFF_NOTE_MAX) {
        return NextResponse.json({ success: false, error: 'Note is too long' }, { status: 400 });
      }
      data.staffNote = note || null;
    }
    if (Object.keys(data).length === 0) {
      return NextResponse.json({ success: false, error: 'Nothing to update' }, { status: 400 });
    }

    const feedback = await prisma.feedback.update({ where: { id }, data });
    return NextResponse.json(
      { success: true, data: withLegacyId(feedback), message: 'Feedback updated' },
      { status: 200 }
    );
  } catch (error) {
    if (isNotFound(error)) {
      return NextResponse.json({ success: false, error: 'Feedback not found' }, { status: 404 });
    }
    return NextResponse.json(
      { success: false, error: errorMessage(error, 'Failed to update feedback') },
      { status: 500 }
    );
  }
}

// DELETE a piece of feedback
export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const feedback = await prisma.feedback.delete({ where: { id } });
    return NextResponse.json(
      { success: true, data: withLegacyId(feedback), message: 'Feedback deleted' },
      { status: 200 }
    );
  } catch (error) {
    if (isNotFound(error)) {
      return NextResponse.json({ success: false, error: 'Feedback not found' }, { status: 404 });
    }
    return NextResponse.json(
      { success: false, error: errorMessage(error, 'Failed to delete feedback') },
      { status: 500 }
    );
  }
}
