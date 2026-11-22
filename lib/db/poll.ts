import { INITIAL_POLL } from './seed-data';
import { runQuery } from './neon';
import { PollOption } from '../types';

let pollState = { ...INITIAL_POLL };

export async function getPoll() {
  try {
    // 1. Fetch base poll definition from polls table
    const pollRows = await runQuery<any>(
      'SELECT id, slug, question, options FROM polls WHERE slug = $1 LIMIT 1',
      ['goty-poll']
    );

    let baseOptions: PollOption[] = INITIAL_POLL.options;
    let question = INITIAL_POLL.question;
    let baseTotal = INITIAL_POLL.totalVotes;

    if (pollRows && pollRows.length > 0) {
      const p = pollRows[0];
      question = p.question || question;
      const opts = typeof p.options === 'string' ? JSON.parse(p.options) : p.options;
      if (Array.isArray(opts) && opts.length > 0) {
        baseOptions = opts;
      }
    }

    // 2. Fetch live cast votes from poll_votes table
    const voteRows = await runQuery<any>(
      'SELECT option_id, COUNT(*) as count FROM poll_votes WHERE poll_id = $1 GROUP BY option_id',
      ['goty-poll']
    );

    const liveVotes: Record<string, number> = {};
    let liveTotal = 0;
    if (voteRows && voteRows.length > 0) {
      for (const r of voteRows) {
        const c = Number(r.count);
        liveVotes[r.option_id] = c;
        liveTotal += c;
      }
    }

    // Merge base votes + live cast votes
    const calculatedTotal = baseTotal + liveTotal;
    const finalOptions = baseOptions.map(opt => {
      const optionVotes = (opt.votes || 0) + (liveVotes[opt.id] || 0);
      return {
        ...opt,
        votes: optionVotes,
        percent: calculatedTotal > 0 ? Math.round((optionVotes / calculatedTotal) * 100) : 0,
      };
    });

    pollState = {
      id: 'goty-poll',
      question,
      totalVotes: calculatedTotal,
      options: finalOptions,
    };

    return pollState;
  } catch (err) {
    console.warn('[Poll DB] Error retrieving poll data, falling back to local state:', err);
    return pollState;
  }
}

export async function recordVote(optionId: string): Promise<typeof pollState> {
  try {
    await runQuery(
      'INSERT INTO poll_votes (poll_id, option_id) VALUES ($1, $2)',
      ['goty-poll', optionId]
    );
  } catch (err) {
    console.warn('[Poll DB] Error recording vote in database:', err);
  }

  // Update in-memory state for immediate reactive feedback
  const opt = pollState.options.find(o => o.id === optionId);
  if (opt) {
    opt.votes += 1;
    pollState.totalVotes += 1;
    pollState.options = pollState.options.map(o => ({
      ...o,
      percent: Math.round((o.votes / pollState.totalVotes) * 100)
    }));
  }

  return pollState;
}
