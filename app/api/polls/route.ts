import { NextRequest, NextResponse } from 'next/server';
import { getPoll, recordVote } from '@/lib/db/poll';
import { InputError, inputErrorResponse, readJsonInput, textInput } from '@/lib/api-input';

export async function GET() {
  const poll = await getPoll();
  return NextResponse.json(poll);
}

export async function POST(req: NextRequest) {
  try {
    const body = await readJsonInput(req);
    const optionId = textInput(body.optionId, 'Poll option', 64);
    const poll = await getPoll();
    if ((body.pollId != null && body.pollId !== poll.id) || !poll.options.some(option => option.id === optionId)) {
      throw new InputError('Choose an option from the current poll.');
    }
    const updatedPoll = await recordVote(optionId);
    return NextResponse.json(updatedPoll);
  } catch (error) {
    return inputErrorResponse(error, 'Could not submit the vote. Please try again.');
  }
}
