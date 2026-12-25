import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Stacks — everyday scenes, drawn before the first formal lesson. */

export const stkStoryUndo: Algorithm = {
  id: 'stk-story-undo',
  story: true,
  title: 'How Undo works in an editor',
  blurb: 'Every typed word is remembered on a stack. Undo takes back the newest one.',
  legend: { new: 'just typed', active: 'taken back now' },
  inputs: [{ name: 'keys', label: 'What you do', type: 'string', default: 'learn, trees, slowly, undo, undo, stacks, undo', hint: 'words and undo, separated by commas (at most 10)' }],
  code: {
    pseudo: `
text ← empty; history ← empty stack      // @start
for each action
  if it is a word
    add the word to the text
    history.push(word)                   // @type
  else if history is empty
    nothing to undo                      // @none
  else
    word ← history.pop()                 // @undo
    remove that word from the text       // @remove
show the text                            // @done`,
    cpp: `
vector<string> edit(const vector<string>& actions) {
    vector<string> text; stack<string> history;    // @start
    for (const string& a : actions) {
        if (a != "undo") {
            text.push_back(a); history.push(a);    // @type
        } else if (history.empty()) {
            continue;                              // @none
        } else {
            history.pop();                         // @undo
            text.pop_back();                       // @remove
        }
    }
    return text;                                   // @done
}`,
    java: `
List<String> edit(String[] actions) {
    List<String> text = new ArrayList<>(); Deque<String> history = new ArrayDeque<>();  // @start
    for (String a : actions) {
        if (!a.equals("undo")) {
            text.add(a); history.push(a);          // @type
        } else if (history.isEmpty()) {
            continue;                              // @none
        } else {
            history.pop();                         // @undo
            text.remove(text.size() - 1);          // @remove
        }
    }
    return text;                                   // @done
}`,
    python: `
def edit(actions):
    text, history = [], []            # @start
    for a in actions:
        if a != "undo":
            text.append(a)
            history.append(a)         # @type
        elif not history:
            continue                  # @none
        else:
            word = history.pop()      # @undo
            text.pop()                # @remove
    return text                       # @done`,
  },
  run: ({ keys }) => {
    const acts = String(keys).split(',').map((s) => s.trim()).filter(Boolean)
    if (!acts.length || acts.length > 10) throw new Error('Give 1 to 10 actions, separated by commas.')
    if (acts.some((a) => a.length > 8)) throw new Error('Keep every word to 8 letters or fewer.')
    return trace((t) => {
      const text = t.array('text', [], { label: 'your text' })
      const h = t.stack('h', 'history')
      t.step('start', 'An empty page and an empty history.')
      for (const a of acts) {
        text.clear()
        h.clear()
        if (a.toLowerCase() !== 'undo') {
          text.push(a)
          h.push(a)
          text.role(text.length - 1, 'new')
          h.role(h.length - 1, 'new')
          t.step('type', `You type "${a}". It appears in the text, and is also pushed on top of the history.`)
        } else if (!h.length) {
          t.step('none', 'Undo, but the history is empty. There is nothing to take back, so check before you pop.')
        } else {
          h.role(h.length - 1, 'active')
          const w = h.peek().v
          t.step('undo', `Undo. The newest change is on top of the history: "${w}". No search is needed.`)
          h.clear()
          h.pop()
          text.remove(text.length - 1)
          t.step('remove', h.length ? `"${w}" is popped and leaves the text. Now "${h.peek().v}" is on top, ready for the next Undo.` : `"${w}" is popped and leaves the text. The history is empty again.`)
        }
      }
      text.clear()
      h.clear()
      t.step('done', text.length ? `The text is "${text.values().join(' ')}". Changes were taken back in the opposite order to the one they were made in.` : 'The page is empty again. Changes were taken back in the opposite order to the one they were made in.')
    })
  },
}

export const stories = [stkStoryUndo]
