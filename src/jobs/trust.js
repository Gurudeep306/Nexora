// Jobs: how sure we are an opening is real and current (docs/jobs/README.md §5.7).
//
// The score is a sum of plain facts, each kept as a reason so the opening page
// can say why it is trusted ("From Stripe's own job feed · Apply link on
// stripe.com · Checked 20 minutes ago"). Below PUBLISH an opening is held for
// staff instead of shown.
'use strict';

const PUBLISH = 60;

// Hosts of the job systems we read; an apply link there is the company's own.
const SYSTEM_HOSTS = [
  'greenhouse.io', 'lever.co', 'ashbyhq.com', 'smartrecruiters.com', 'workable.com',
  'recruitee.com', 'jobs.personio.de', 'jobs.personio.com', 'myworkdayjobs.com', 'myworkdaysite.com', 'oraclecloud.com', 'amazon.jobs',
];

function hostOf(u) {
  try { return new URL(u).hostname.toLowerCase(); } catch { return ''; }
}
const onDomain = (host, domain) => !!domain && (host === domain || host.endsWith(`.${domain}`));

/**
 * { score, reasons: [{ id, text, points }] } for an opening about to be stored.
 * `o`: { tier, applyUrl, postedAt, textLength, places, companyDomain, companyName, sourceLabel, board }
 */
function score(o, now = Date.now()) {
  const reasons = [];
  const add = (id, points, text) => reasons.push({ id, points, text });
  if (o.tier === 1) add('own-feed', 45, `From ${o.companyName}'s own job feed (${o.sourceLabel})`);
  else if (o.tier === 2) add('own-site', 40, `From ${o.companyName}'s careers site`);
  else if (o.tier === 3) add('notice', 40, 'From the official notice');
  else add('board', 20, `Listed on ${o.sourceLabel}`);

  if (o.companyConfirmed !== false) add('company', 15, 'Company identity checked');

  const host = hostOf(o.applyUrl);
  if (onDomain(host, o.companyDomain)) add('apply-own', 15, `Apply link on ${o.companyDomain}`);
  else if (SYSTEM_HOSTS.some((h) => onDomain(host, h))) add('apply-system', 10, `Apply link on ${host}`);
  else if (host) add('apply-other', 0, `Apply link on ${host}`);
  else add('apply-none', -40, 'No apply link');

  const posted = o.postedAt ? Date.parse(o.postedAt) : NaN;
  if (Number.isFinite(posted)) {
    const days = (now - posted) / 86400e3;
    if (days <= 60) add('recent', 10, 'Posted in the last 60 days');
    else if (days > 180) add('old', -20, 'Posted more than six months ago');
  }
  if ((o.textLength || 0) >= 400) add('full-text', 10, 'Full description');
  else if ((o.textLength || 0) < 120) add('thin-text', -30, 'Very short description');
  if ((o.places || []).some((p) => p.country || p.remote)) add('place', 5, 'Location stated');

  const total = Math.max(0, Math.min(100, reasons.reduce((n, r) => n + r.points, 0)));
  return { score: total, reasons };
}

module.exports = { score, PUBLISH, SYSTEM_HOSTS };
