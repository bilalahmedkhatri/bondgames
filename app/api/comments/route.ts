import { NextRequest, NextResponse } from 'next/server';
import { getCommentsByTarget, addComment } from '@/lib/db/comments';
import { choiceInput, inputErrorResponse, readJsonInput, textInput } from '@/lib/api-input';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const targetId = textInput(searchParams.get('targetId'), 'Target ID', 128);
    const targetType = choiceInput(searchParams.get('targetType') ?? 'article', 'target type', ['game', 'article']);
    const comments = await getCommentsByTarget(targetId, targetType);
    return NextResponse.json(comments.map(c => ({
      id: c.id,
      author: c.authorName,
      authorAvatar: c.authorAvatar,
      content: c.content,
      createdAt: c.createdAt,
      upvotes: c.upvotes,
      downvotes: c.downvotes,
    })));
  } catch (error) {
    return inputErrorResponse(error, 'Could not load comments.');
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await readJsonInput(req);
    const targetId = textInput(
      typeof body.targetId === 'number' && Number.isSafeInteger(body.targetId) && body.targetId > 0
        ? String(body.targetId)
        : body.targetId,
      'Target ID',
      128,
    );
    const targetType = choiceInput(body.targetType ?? 'article', 'target type', ['game', 'article']);
    const name = textInput(body.author || body.authorName, 'Author name', 128);
    const content = textInput(body.content, 'Comment', 5000);

    const saved = await addComment(targetId, targetType, name, content);
    return NextResponse.json({
      id: saved.id,
      author: saved.authorName,
      authorAvatar: saved.authorAvatar,
      content: saved.content,
      createdAt: saved.createdAt,
      upvotes: saved.upvotes,
      downvotes: saved.downvotes,
      moderationStatus: saved.moderationStatus || 'approved',
    }, { status: saved.moderationStatus === 'pending' ? 202 : 201 });
  } catch (error) {
    return inputErrorResponse(error, 'Could not submit the comment. Please try again.');
  }
}
