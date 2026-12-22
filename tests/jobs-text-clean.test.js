// Jobs: the description cleaner on what real job systems sent (src/jobs/text.js,
// 2026-12-21 audit of 10,611 live descriptions). The employer's words stay;
// only formatting changes.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/jobs/text');

test('an escaped block inside real HTML is read as HTML, not shown as code', () => {
  const src = "<p>We value growth.</p><p>&lt;h2 id='responsible-ai-use'&gt;Responsible Use of AI&lt;/h2&gt;&lt;div class=\"x\"&gt;&lt;p&gt;We use AI tools for scheduling.&lt;/p&gt;&lt;/div&gt;</p>";
  const out = T.sanitize(src);
  assert.match(out, /<h2>Responsible Use of AI<\/h2>/);
  assert.match(out, /<p>We use AI tools for scheduling\.<\/p>/);
  assert.doesNotMatch(out, /&lt;|class=/);
  // A sentence that only mentions a tag keeps it.
  assert.match(T.sanitize('<p>Write a &lt;div&gt; layout in React.</p>'), /&lt;div&gt;/);
});

test('entities escaped twice by the job system are read once more', () => {
  const out = T.sanitize('<p><strong>Analytics &amp;amp; Data</strong><br>Paytm is India&amp;#39;s leading company</p><p><a href="https://youtube.com/watch?v=X&amp;amp;feature=y">Video</a></p>');
  assert.match(out, /Analytics &amp; Data/);
  assert.match(out, /India's leading/);
  assert.match(out, /href="https:\/\/youtube\.com\/watch\?v=X&amp;feature=y"/);
  assert.doesNotMatch(out, /&amp;amp;|&amp;#39;/);
});

test('empty headings, bullets, paragraphs and lists the editor left behind are removed', () => {
  const out = T.sanitize('<ul><li><p>Python</p></li><li></li><li><br></li></ul><h2></h2><h3><strong> </strong></h3><p></p><p><strong></strong></p><ul><li></li></ul><p>Apply today.</p>');
  assert.equal(out, '<ul><li><p>Python</p></li></ul><p>Apply today.</p>');
  assert.deepEqual(T.wordsLost('<ul><li>Python</li><li></li></ul>', out.replace('<p>Apply today.</p>', '')), []);
});
