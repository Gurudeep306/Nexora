/*
  The scenes of lesson 02-03 (LESSON-SPEC.md §3, lesson/scene.ts). Each plays
  a story on the shop's address book (code/server-addresses.js, on
  shop.example): `actions` are the Browser model's steps, `entry` the version
  of the server that answers, `at` the step a prediction asks about. The
  page's own code sends each change with fetch(); `lose` drops the answer on
  the way back, and the page sends the same request again. No words here:
  every label is in en.md.
*/
const account = { type: 'navigate', url: 'https://shop.example/account' } as const
const json: [string, string] = ['Content-Type', 'application/json']
const mergeType: [string, string] = ['Content-Type', 'application/merge-patch+json']

// not-shown: the customer's saved address, data the shop stores (JSON, the same in every language)
const full = '{"name":"Asha Rao","line":"14 Lake Road","landmark":"Opposite the bus stand","city":"Pune","pin":"411001"}'
// not-shown: the same address with the new pin code
const fullNewPin = '{"name":"Asha Rao","line":"14 Lake Road","landmark":"Opposite the bus stand","city":"Pune","pin":"411038"}'
// not-shown: only the field that changed
const pinOnly = '{"pin":"411038"}'
// not-shown: the full address and a pin-only change with two more pin codes, so each way's effect is visible in turn
const fullPin57 = '{"name":"Asha Rao","line":"14 Lake Road","landmark":"Opposite the bus stand","city":"Pune","pin":"411057"}'

type Change = { type: 'fetch'; url: string; method: string; headers: [string, string][]; body: string; lose?: true }
const send = (method: string, url: string, type: [string, string], body: string, lose = false): Change => ({ type: 'fetch', url, method, headers: [type], body, ...(lose ? { lose: true as const } : {}) })
/** last week: the customer saved this address (POST, so the shop gave it id 1) */
const save = send('POST', '/addresses', json, full)
const put = (body: string, lose = false) => send('PUT', '/addresses/1', json, body, lose)
const patch = (body: string, lose = false) => send('PATCH', '/addresses/1', mergeType, body, lose)
const post = (body: string, lose = false) => send('POST', '/addresses', json, body, lose)
/** the shop's own patch format: "add this much credit" */
const addCredit = (lose = false) => send('PATCH', '/credit', json, '{"add":50}', lose)

export const incident = { views: ['browser', 'message', 'server'], parts: ['putRoute', 'replace', 'addressesStore', 'putReply'], actions: [account, save, put(pinOnly), account] }
export const incidentAsk = { views: ['browser', 'message', 'server'], parts: ['putRoute', 'replace', 'addressesStore', 'putReply'], actions: [account, save, put(pinOnly), account], at: 3 }
export const threeWays = { views: ['message', 'server', 'browser'], parts: ['postRoute', 'create', 'putRoute', 'replace', 'patchRoute', 'typeCheck', 'find', 'readPatch', 'merge', 'patchReply', 'addressesStore'], actions: [account, save, put(fullNewPin), patch('{"pin":"411045"}'), post(fullPin57), account] }
export const lostAsk = {
  views: ['wire', 'server', 'browser'],
  parts: ['addressesStore', 'lostReply'],
  actions: [account, save, put(fullNewPin, true), put(fullNewPin), patch(pinOnly, true), patch(pinOnly), post(fullNewPin, true), post(fullNewPin), account],
  at: 3,
}
export const lostAll = {
  views: ['wire', 'server', 'browser'],
  parts: ['addressesStore', 'lostReply'],
  actions: [account, save, put(fullNewPin, true), put(fullNewPin), patch(pinOnly, true), patch(pinOnly), post(fullNewPin, true), post(fullNewPin), account],
}
export const creditAsk = { views: ['wire', 'message', 'server'], parts: ['creditRoute', 'creditStore'], actions: [account, addCredit(true), addCredit()], at: 2 }
export const creditAll = { views: ['wire', 'message', 'server'], parts: ['creditRoute', 'creditStore'], actions: [account, addCredit(true), addCredit()] }
export const fixed = {
  views: ['message', 'server', 'browser'],
  parts: ['patchRoute', 'typeCheck', 'find', 'readPatch', 'merge', 'addressesStore', 'patchReply'],
  actions: [account, save, patch(pinOnly, true), patch(pinOnly), account],
}
export const wrongType = { views: ['message', 'server'], parts: ['patchRoute', 'typeCheck'], actions: [account, save, send('PATCH', '/addresses/1', json, pinOnly)] }

/** the AI's handler (code/server-ai.js): a PUT that merges. The customer moves to a new address that has no landmark. */
// not-shown: the new address, without a landmark
const moved = '{"name":"Asha Rao","line":"7 Hill View","city":"Pune","pin":"411038"}'
export const aiMerge = { views: ['message', 'server', 'browser'], parts: ['aiPut'], entry: 'code/server-ai.js', actions: [account, put(moved), account] }
