import { DurableObject } from 'cloudflare:workers';
import html from './site/index.html';

const seedTag = /(<script id="seed"[^>]*>)([\s\S]*?)(<\/script>)/;
const seed = JSON.parse(html.match(seedTag)[2]);
const sessions = new Map(seed.hours.map(session => [session.id, session]));
const ownerFields = ['title', 'date', 'category', 'timeEntry', 'startTime', 'endTime',
  'breakMinutes', 'output', 'wentWell', 'difficulty', 'evidence'];
const categories = ['', 'Planning', 'Source review and labelling', 'Development',
  'Testing and evaluation', 'Meetings and reporting', 'Documentation', 'Other'];
const clockTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const storageKey = 'session-edits';
const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };

function json(body, status = 200) {
  return Response.json(body, { status, headers });
}

function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '2026-11-24' || date > '2027-03-24') return false;
  const parsed = new Date(date + 'T00:00:00Z');
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}

function minutes(time) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
}

function readSession(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const entry = {};
  for (const name of ownerFields) {
    if (typeof input[name] !== 'string' || input[name].length > 4000) return null;
    entry[name] = input[name].trim();
  }
  if (!entry.title || !validDate(entry.date) || !categories.includes(entry.category)) return null;
  if (entry.startTime && !clockTime.test(entry.startTime)) return null;
  if (entry.timeEntry === 'Timed') {
    const pause = Number(entry.breakMinutes);
    if (!entry.startTime || !clockTime.test(entry.endTime) || !Number.isInteger(pause) || pause < 0) return null;
    const duration = minutes(entry.endTime) - minutes(entry.startTime) - pause;
    if (duration <= 0) return null;
    entry.breakMinutes = String(pause);
    entry.hours = duration / 60;
  } else if (entry.timeEntry === 'Pending') {
    entry.hours = null;
  } else if (['Manual', 'Estimate'].includes(entry.timeEntry) && Number.isFinite(input.hours)
      && input.hours > 0 && input.hours <= 24) {
    entry.hours = input.hours;
  } else {
    return null;
  }
  if (entry.timeEntry !== 'Timed') {
    entry.endTime = '';
    entry.breakMinutes = '';
  }
  return entry;
}

export class HubSessions extends DurableObject {
  async read() {
    return await this.ctx.storage.get(storageKey) ?? { revision: 0, changes: {} };
  }

  async save(id, change, expectedRevision) {
    // Storage input gates keep this read and following write atomic.
    const state = await this.read();
    if (state.revision !== expectedRevision) return null;
    if (Object.keys(change).length) state.changes[id] = change;
    else delete state.changes[id];
    state.revision += 1;
    await this.ctx.storage.put(storageKey, state);
    return state.revision;
  }
}

export default {
  async fetch(request, env, ctx) {
    const identity = await ctx.access?.getIdentity();
    const email = identity?.email?.toLowerCase();
    if (!email) return json({ error: 'Sign in to open the Hub.' }, 401);

    const owner = email === env.SESSION_EDITOR_EMAIL;
    const url = new URL(request.url);
    const storage = env.HUB_SESSIONS.getByName('ramify-hours');
    if (url.pathname === '/' || url.pathname === '/index.html') {
      if (!['GET', 'HEAD'].includes(request.method)) return json({ error: 'Method not allowed.' }, 405);
      const { revision, changes } = await storage.read();
      const records = { ...seed, hours: seed.hours.map(row => ({ ...row, ...changes[row.id] })) };
      const data = JSON.stringify(records).replace(/</g, '\\u003c');
      const page = html.replace(seedTag, (_match, opening, _previous, closing) => opening + data + closing)
        .replace('data-mode="published"', owner
          ? `data-mode="published" data-session-editor="true" data-session-revision="${revision}"`
          : 'data-mode="published"');
      return new Response(request.method === 'HEAD' ? null : page,
        { headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } });
    }

    if (url.pathname !== '/api/session') return json({ error: 'Page not found.' }, 404);
    if (request.method !== 'PUT') return json({ error: 'Method not allowed.' }, 405);
    if (!owner || request.headers.get('Origin') !== url.origin) return json({ error: 'Only the Hub owner can save sessions.' }, 403);
    if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
      return json({ error: 'Send the session as JSON.' }, 415);
    }

    const body = await request.text();
    if (body.length > 36000) return json({ error: 'The session notes are too long.' }, 413);
    let input;
    try { input = JSON.parse(body); } catch { return json({ error: 'Could not read the session.' }, 400); }
    const base = sessions.get(input?.id);
    const edited = readSession(input?.session);
    if (!base || !edited || !Number.isSafeInteger(input.revision) || input.revision < 0) {
      return json({ error: 'Check the session date, hours and notes.' }, 400);
    }

    const change = Object.fromEntries(Object.entries(edited).filter(([key, value]) =>
      value !== (key === 'hours' ? base.hours ?? null : base[key] ?? '')));
    const revision = await storage.save(base.id, change, input.revision);
    if (revision === null) return json({ error: 'The timesheet changed. Copy any unsaved notes, reload, then try again.' }, 409);
    return json({ session: { id: base.id, ...edited }, revision });
  },
};
