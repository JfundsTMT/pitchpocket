import type { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';

import type { PlayerContext } from '../lib/echo-prompt.js';

const openai = new OpenAI();

// A narrow synthesis job, not a conversational one — same reasoning as
// summarize-debrief.ts: cheap and fast enough to run at the close of every
// debrief without adding real latency or cost.
const MEMORY_MODEL = 'gpt-5-mini';

function isPlayerContext(value: unknown): value is PlayerContext {
  if (!value || typeof value !== 'object') return false;
  const requiredKeys: (keyof PlayerContext)[] = [
    'positionLabel',
    'level',
    'archetypeName',
    'archetypeDescription',
    'biggestStrength',
    'greatestWeakness',
    'ambition',
  ];
  return requiredKeys.every((key) => typeof (value as Record<string, unknown>)[key] === 'string');
}

type PastDebrief = { id: string; date: string; summary: string; signals: string[] };

function isPastDebrief(value: unknown): value is PastDebrief {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.date === 'string' &&
    typeof record.summary === 'string' &&
    Array.isArray(record.signals) &&
    record.signals.every((s) => typeof s === 'string')
  );
}

type MemoryFactKind = 'hypothesis' | 'confirmed';
type MemoryFactDraft = { text: string; kind: MemoryFactKind; debriefIds: string[] };

function isMemoryFactDraft(value: unknown): value is MemoryFactDraft {
  if (!value || typeof value !== 'object') return false;
  const f = value as Record<string, unknown>;
  return (
    typeof f.text === 'string' &&
    (f.kind === 'hypothesis' || f.kind === 'confirmed') &&
    Array.isArray(f.debriefIds) &&
    f.debriefIds.every((d) => typeof d === 'string')
  );
}

const DEBRIEF_LIMIT = 30;
const SUMMARY_CHAR_LIMIT = 400;
const SIGNALS_LIMIT = 6;
const MEMORY_LIMIT = 20;
const MEMORY_FACT_CHAR_LIMIT = 200;

function toPastDebriefArray(value: unknown): PastDebrief[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isPastDebrief)
    .slice(-DEBRIEF_LIMIT)
    .map((d) => ({
      id: d.id,
      date: d.date.slice(0, 64),
      summary: d.summary.slice(0, SUMMARY_CHAR_LIMIT),
      signals: d.signals.slice(0, SIGNALS_LIMIT).map((s) => s.slice(0, 100)),
    }));
}

function toMemoryFactDrafts(value: unknown): MemoryFactDraft[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isMemoryFactDraft)
    .slice(0, MEMORY_LIMIT)
    .map((f) => ({ text: f.text.slice(0, MEMORY_FACT_CHAR_LIMIT), kind: f.kind, debriefIds: f.debriefIds }));
}

const SYSTEM_PROMPT = `You maintain a compact, evolving memory of a footballer — the way a person who knows someone well would remember them: a handful of durable, specific facts, not a replay of every conversation.

You'll be given the player's existing memory (if any, each fact already tagged hypothesis or confirmed) and their recent debrief history (summaries + tagged signals, numbered oldest first — these may be about specific matches, training, or open check-ins). Return the complete, current set of memory facts that should exist now.

Two kinds of fact:
- hypothesis: something that's shown up once. Worth holding onto and watching for, but not yet a real pattern.
- confirmed: the same signal or theme appearing again in a SEPARATE debrief from where it was first noticed. Promote a hypothesis to confirmed the moment that happens — don't wait for a third occurrence.

Rules:
- A brand-new, specific, notable observation from this batch of debriefs can enter memory as a hypothesis even on a single occurrence — don't discard it, but don't call it a pattern either.
- An existing hypothesis that recurs again becomes confirmed. An existing confirmed fact that's reinforced stays confirmed.
- An existing fact (hypothesis or confirmed) can be carried forward as-is if still supported, sharpened in wording, or merged with a newly-recurring related fact.
- Drop a fact if the history now contradicts it (e.g. a weakness that's clearly eased across several recent debriefs) — memory should reflect the player's current, honest state, not accumulate forever. A hypothesis that never recurs and is never contradicted can simply be carried forward or dropped on your judgement of whether it's still worth holding.
- Every fact must cite which debrief(s) support it, by their number in the list you're given (evidencedByDebriefNumbers). A fact carried forward unchanged from existing memory should still cite the debrief(s) that originally evidenced it if you can tell from its wording and the history provided; otherwise cite the most relevant debrief(s) now supporting it.
- Facts must be short (one sentence), specific, and durable — not "had a good day" but something like "hesitates on one-on-one finishing chances under pressure" or "plays with more composure after arriving early to warm up."
- Name negative or self-limiting patterns exactly as plainly as positive ones — do not soften or omit a real recurring pattern.
- Maximum 12 facts. Prioritize what's most currently true and most likely to matter in a future conversation. Fewer, sharper facts beat many vague ones.
- If nothing is worth holding onto yet, return an empty list rather than inventing texture.`;

const UPDATE_MEMORY_TOOL: OpenAI.Chat.ChatCompletionTool = {
  type: 'function',
  function: {
    name: 'update_memory',
    description: 'Return the complete, current set of memory facts for this player.',
    parameters: {
      type: 'object',
      properties: {
        facts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              text: { type: 'string' },
              kind: { type: 'string', enum: ['hypothesis', 'confirmed'] },
              evidencedByDebriefNumbers: {
                type: 'array',
                items: { type: 'number' },
                description: 'The 1-indexed debrief number(s) from the list provided that support this fact.',
              },
            },
            required: ['text', 'kind', 'evidencedByDebriefNumbers'],
          },
          description: 'The complete current set of durable memory facts, max 12.',
        },
      },
      required: ['facts'],
    },
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Device-Id');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const deviceId = req.headers['x-device-id'];
  if (!deviceId || typeof deviceId !== 'string') {
    res.status(401).json({ error: 'missing_device_id' });
    return;
  }

  const { player, existingMemory, recentDebriefs } = req.body ?? {};
  if (!isPlayerContext(player)) {
    res.status(400).json({ error: 'missing_player_context' });
    return;
  }

  const memory = toMemoryFactDrafts(existingMemory);
  const debriefs = toPastDebriefArray(recentDebriefs);
  if (debriefs.length === 0) {
    // No history means nothing new to derive — carry the existing memory
    // forward unchanged rather than making a model call.
    res.status(200).json({ facts: memory });
    return;
  }

  const memoryText =
    memory.length > 0 ? memory.map((f) => `- [${f.kind}] ${f.text}`).join('\n') : '(none yet)';
  const debriefText = debriefs
    .map((d, i) => {
      const signalsLine = d.signals.length > 0 ? `\nSignals: ${d.signals.join(', ')}` : '';
      return `Debrief ${i + 1} (${new Date(d.date).toDateString()}): ${d.summary}${signalsLine}`;
    })
    .join('\n\n');

  try {
    const completion = await openai.chat.completions.create({
      model: MEMORY_MODEL,
      // See crisis-check.ts comment: reasoning tokens draw from this same
      // budget, so headroom is a correctness requirement, not just cost.
      max_completion_tokens: 1500,
      reasoning_effort: 'low',
      tools: [UPDATE_MEMORY_TOOL],
      tool_choice: { type: 'function', function: { name: 'update_memory' } },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Player: ${player.positionLabel}, ${player.level}.\n\nExisting memory:\n${memoryText}\n\nRecent debriefs, oldest first:\n\n${debriefText}\n\nReturn the complete, current set of memory facts.`,
        },
      ],
    });

    const toolCall = completion.choices[0]?.message.tool_calls?.find((call) => call.function.name === 'update_memory');
    if (!toolCall) {
      res.status(200).json({ facts: memory });
      return;
    }

    let facts: MemoryFactDraft[] = memory;
    try {
      const args = JSON.parse(toolCall.function.arguments) as { facts?: unknown };
      if (Array.isArray(args.facts)) {
        facts = args.facts
          .filter(
            (f): f is { text: unknown; kind: unknown; evidencedByDebriefNumbers: unknown } =>
              !!f && typeof f === 'object',
          )
          .slice(0, 12)
          .map((f) => {
            const text = typeof f.text === 'string' ? f.text.slice(0, MEMORY_FACT_CHAR_LIMIT) : '';
            const kind: MemoryFactKind = f.kind === 'confirmed' ? 'confirmed' : 'hypothesis';
            const numbers = Array.isArray(f.evidencedByDebriefNumbers)
              ? f.evidencedByDebriefNumbers.filter((n): n is number => typeof n === 'number')
              : [];
            // Map the model's 1-indexed debrief numbers back to real debrief
            // ids from the array we sent — far more reliable than asking the
            // model to echo opaque ids verbatim, and the ordering is fixed
            // (debriefText above uses the same i+1 numbering).
            const debriefIds = numbers
              .map((n) => debriefs[n - 1]?.id)
              .filter((id): id is string => typeof id === 'string');
            return { text, kind, debriefIds };
          })
          .filter((f) => f.text.length > 0);
      }
    } catch (error) {
      console.error('update_memory arguments were not valid JSON', error);
    }

    res.status(200).json({ facts });
  } catch (error) {
    console.error('update-memory failed', error);
    res.status(502).json({ error: 'update_memory_failed' });
  }
}
