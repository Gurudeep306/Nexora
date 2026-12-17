'use strict';
/*
  Lesson cites in the Guru panel's chat replies (docs/redesign/05-social-live-ai.md §32):
  a reply asked from a GATE question page ends with a "cites" event naming the
  lesson sections that teach it. Every cite is one of NexoraGuru's own,
  published lessons (never an outside URL); other pages get no cites.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');

const GATE_WITH_LESSONS = 'cse-1991-a-1-i'; // Digital Logic teaches it (src/gate/notes/_coverage.json)

const { citesForPage } = require('../src/voice/cites');
const { loadGateNotes } = require('../src/routes/gate-notes');

test('citesForPage: a GATE question page gets real, published lessons of ours; other pages get none', () => {
  const notes = loadGateNotes();
  const cites = citesForPage(notes, { gateQuestionId: GATE_WITH_LESSONS });
  assert.ok(cites.length >= 1 && cites.length <= 3);
  for (const c of cites) {
    assert.match(c.href, /^\/courses\/[a-z0-9-]+\/[a-z0-9-]+(#n-[a-z0-9-]+)?$/, 'a link inside the site');
    assert.doesNotMatch(JSON.stringify(c), /https?:\/\//, 'no outside URLs');
    const s = notes.subjects.get(c.subject);
    assert.ok(s && !s.card.hidden, `${c.subject} is a subject members can see`);
    const entry = s.lessons.get(c.lesson);
    assert.ok(entry, `${c.subject}/${c.lesson} exists`);
    assert.ok(!entry.lesson.status || entry.lesson.status === 'published');
    if (c.heading) assert.ok((entry.lesson.outline || []).some((o) => o.id === c.heading), `the section ${c.heading} exists`);
    assert.ok(c.quote && c.quote.length <= 160);
  }
  assert.deepEqual(citesForPage(notes, { problemId: 'two-sum' }), []);
  assert.deepEqual(citesForPage(notes, {}), []);
  assert.deepEqual(citesForPage(notes, null), []);
  assert.deepEqual(citesForPage(notes, { gateQuestionId: 'no-such-question' }), []);
});

test('POST /api/agent/chat ends with a "cites" event on a GATE question page, and none elsewhere', async () => {
  // The model is not called: the agent's chat is replaced by one that answers "ok".
  const agentPath = require.resolve('../src/ai/agent');
  require.cache[agentPath] = {
    id: agentPath, filename: agentPath, loaded: true,
    exports: {
      runChat: async ({ onEvent }) => onEvent('done', { text: 'ok' }),
      usedToday: async () => 0, dailyLimit: () => 50,
      listConversations: async () => [], getConversation: async () => [], deleteConversation: async () => {},
    },
  };
  const before = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = 'test-key-not-used';
  delete require.cache[require.resolve('../src/routes/agent')];
  const { createAgentRouter } = require('../src/routes/agent');
  const user = { username: 'citer' };
  const app = express();
  app.use(express.json());
  app.use(createAgentRouter({
    getSessionUser: () => user,
    requireAuthenticatedUser: (req, _res, next) => ((req.sessionUser = user), next()),
    studioAuth: (_req, _res, next) => next(),
  }));
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const chat = (page) =>
    fetch(`http://127.0.0.1:${port}/api/agent/chat`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: 'why?', page }) }).then((r) => r.text());
  try {
    const gate = await chat({ gateQuestionId: GATE_WITH_LESSONS });
    const events = gate.split('\n\n').filter((b) => b.startsWith('event:'));
    assert.match(events.at(-1), /^event: cites\n/, 'the last event is the cites');
    const cites = JSON.parse(events.at(-1).split('\ndata: ')[1]).cites;
    assert.ok(cites.length >= 1);
    for (const c of cites) assert.match(c.href, /^\/courses\//);
    const other = await chat({ problemId: 'two-sum' });
    assert.doesNotMatch(other, /event: cites/);
  } finally {
    server.close();
    delete require.cache[agentPath];
    if (before === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = before;
  }
});
