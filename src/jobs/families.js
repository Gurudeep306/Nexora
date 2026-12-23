// Jobs: the job family of any opening (docs/jobs/research/fetching.md §2).
//
// Every role a company releases is kept; this names its family so students
// can see all roles or narrow to the ones they want. Families follow the
// job-function lists the big platforms use (LinkedIn's standardized
// functions, O*NET-SOC major groups), merged where an Indian student would
// not tell them apart.
//
// Rules, in order: the title (most specific words first), then the
// department, then — for a bare "Engineer" — whether the text reads like
// software work (cse.classify). Each answer carries the reason, so staff can
// see why a role landed where it did. Fast and deterministic: no model.
'use strict';

const { classify: cseClassify } = require('./cse');

// [id, label, tech?]
const FAMILIES = [
  ['software', 'Software engineering', true],
  ['data', 'Data and AI', true],
  ['it', 'IT, cloud and security', true],
  ['hardware', 'Hardware and electronics', true],
  ['product', 'Product', false],
  ['design', 'Design', false],
  ['core', 'Core engineering', false],
  ['research', 'Research and science', false],
  ['sales', 'Sales and business development', false],
  ['marketing', 'Marketing', false],
  ['support', 'Customer success and support', false],
  ['operations', 'Operations and supply chain', false],
  ['finance', 'Finance and accounting', false],
  ['consulting', 'Consulting and strategy', false],
  ['hr', 'Human resources', false],
  ['legal', 'Legal and compliance', false],
  ['content', 'Content, media and communications', false],
  ['program', 'Program and project management', false],
  ['admin', 'Administration', false],
  ['health', 'Healthcare', false],
  ['education', 'Education and training', false],
  ['field', 'Retail, hospitality and field', false],
  ['other', 'Other', false],
];
const LABEL = Object.fromEntries(FAMILIES.map(([id, label]) => [id, label]));
const TECH = new Set(FAMILIES.filter((f) => f[2]).map((f) => f[0]));

// Title rules, most specific first. Each pattern is matched against the
// cleaned title (lower case).
const TITLE_RULES = [
  // Words that decide on their own, before anything broader.
  ['legal', /\b(sanctions|internal controls?|corporate governance|governance|credit policy|risk (specialist|manager|analyst|officer|lead|head)|head of risk|aml|kyc|anti[- ]money|fraud (analyst|investigat\w*)|counsel|paralegal|attorney|lawyer|(?<!developer )advocate|legal|litigation|company secretary|compliance|regulatory affairs|privacy officer|contracts? manager)\b/],
  ['health', /\b(nurse|nursing|doctor|physician|surgeon|clinician|clinical (?!data|research (?:engineer|scientist))|pharmacist|pharmacy|dentist|dental|therapist|psychologist|psychiatrist|medical (officer|assistant|coder|scribe)|radiolog|patholog|phlebotom|caregiver|paramedic|optometrist|dietitian|nutritionist|veterinar)\b/],
  ['education', /\b(teacher|tutor|faculty|lecturer|professor|instructor|trainer|teaching|curriculum|academic (counsell?or|coordinator)|school|school principal|educator|mentor (?!engineer))\b/],
  ['hr', /\b((talent|recruiting|recruitment|interview) coordinator|people (generalist|technology|experience|programs?)|compensation\b|total rewards|hr generalist|recruit\w*|talent (acquisition|partner|sourc\w*)|sourcer|human resources|\bhr\b|hrbp|people (partner|operations|ops|team|business partner)|payroll|compensation (and|&) benefits|benefits (specialist|manager)|learning (and|&) development|employer brand)\b/],
  ['finance', /\b(trader|trading(?! (engineer|systems|developer|infrastructure|platform|technology))|private equity|venture capital|due diligence|collections?|settlements?|reconciliation|travel (&|and) expense|expenses|\bap\b|accounts payable|banking (specialist|manager)|business banking|wealth (manager|advisor)|loan officer|lending|accountant|accounting|accounts (payable|receivable|executive|manager)|finance|financial (analyst|controller|planning|reporting)|fp&a|controller|auditor|audit|tax|treasury|bookkeep\w*|billing (specialist|analyst)|credit (analyst|risk)|investment (analyst|banking)|actuar\w*|chartered accountant|\bca\b|cost accountant|underwriter)\b/],
  ['design', /\b(designer|design (lead|manager|director|intern)|ux researcher|user researcher|ux|ui\/ux|user experience|user research\w*|ux research|visual design|graphic|illustrator|animator|motion design|creative director|art director|3d artist|game artist|concept artist|brand design)\b/],
  ['product', /\b(product (manager|owner|lead|director|management|analyst|operations|specialist|head)|head of product|vp,? product|\bapm\b|associate product manager|group product manager|chief product)\b/],
  ['program', /\b(program owner|competitive programs|program(me)? management|program(me)? manager|project (manager|coordinator|lead|management|engineer)|pmo|scrum master|delivery manager|technical program|\btpm\b|portfolio manager(?!.*invest))\b/],
  ['data', /\b((ml|ai|llm) ?ops|machine learning operations|(ai|ml|machine learning|applied ai|applied) research (engineer|scientist)\w*|data scien\w*|machine learning|\bml\b|mlops|deep learning|\bai\b|artificial intelligence|applied scientist|research scientist|nlp|computer vision|llm|genai|generative ai|data (engineer|analyst|architect|platform|annotat\w*|labell?er|specialist|steward|governance|quality)|analytics (engineer|manager|lead)|business intelligence|\bbi (developer|analyst|engineer)|statistician|quantitative (researcher|analyst)|decision scien\w*)\b/],
  ['it', /\b(security administrator|(technical|core|ai|cloud|production|it|network|site|infrastructure) operations engineer\w*|security research (engineer|scientist)\w*|(?<!(hardware|design for|mechanical|product|field|supplier|manufacturing) )reliability engineer\w*|observability|business (systems|technology) analyst|application development analyst|erp (analyst|consultant|developer)|sap \w+ (manager|consultant|analyst)|incident manager|devops|site reliability( engineer\w*)?|\bsre\b|platform engineer|infrastructure|cloud (engineer|architect|operations|support|security|administrator)|security (engineer|analyst|architect|operations|researcher)|cyber ?security|infosec|appsec|application security|penetration|soc analyst|threat|vulnerability|network (engineer|administrator|architect|security)|system(s)? administrator|sysadmin|it (support|helpdesk|help desk|administrator|engineer|specialist|analyst|manager|operations|technician|executive|officer)( specialist| engineer| analyst| executive| technician| associate)?|helpdesk|help desk|desktop support|technical support engineer|database administrator|\bdba\b|identity and access|\biam\b|noc engineer|solutions architect|kubernetes|linux administrator)\b/],
  ['hardware', /\b((vlsi|asic|fpga|rtl|analog|physical|chip|soc|pcb|rf)( design)?( verification)? engineer\w*|vlsi|asic|fpga|rtl|soc design|chip|silicon|analog (design|layout)|mixed[- ]signal|physical design|design verification|dft engineer|hardware (engineer|design|developer)|pcb|rf engineer|electronics? (engineer|design)|embedded hardware|semiconductor|wafer|fab engineer|layout engineer|signal integrity|power electronics|antenna)\b/],
  ['software', /\b((electronic|algorithmic|low[- ]latency) trading|software|sde|swe|developer|programmer|full[- ]?stack|front[- ]?end|back[- ]?end|mobile (engineer|developer)|android|ios (engineer|developer)|web (developer|engineer)|firmware|embedded (software|engineer|systems)|qa (engineer|analyst|automation)|sdet|test (automation|engineer)|automation (engineer|tester)|quality assurance engineer|game (developer|programmer|engineer)|gameplay|engineering manager|member of technical staff|\bmts\b|tech lead|technical lead|blockchain|smart contract|salesforce developer|sap (abap|developer)|servicenow developer|forward deployed engineer|founding engineer|compiler|kernel|graphics (engineer|programmer))\b/],
  ['research', /\b(research (associate|assistant|fellow|engineer|intern|lead|director)|researcher|scientist|postdoc\w*|r&d|laboratory|lab (technician|assistant|manager)|chemist|biologist|physicist|bioinformatic\w*|clinical research)\b/],
  ['core', /\b(mechanical|civil|structural|electrical engineer|electrical design|chemical engineer|process engineer|manufacturing engineer|production engineer|industrial engineer|quality engineer|(hardware|design for|mechanical|product|field|supplier|manufacturing) reliability engineer|maintenance engineer|automotive|aerospace|propulsion|avionics|mechatronics|robotics engineer|hvac|piping|instrumentation|metallurg\w*|materials engineer|site engineer|(mechanical|structural|aerostructures?|structures|packaging|product|propulsion|antenna|thermal|optical|tool) design engineer|cad|tool and die|plant engineer|test engineer)\b/],
  ['sales', /\b(renewals?|enterprise accounts?|account (director|management|lead)|head of (enterprise|startups?|smb|commercial)|\bsmb\b|\bkam\b|partner (development|manager)|partnerships?|ecosystem|business growth|growth management|director, enterprise|commercial|sales|account executive|\bae\b|account manager|key account|business development|\bbdr\b|\bsdr\b|bde|bdm|inside sales|pre-?sales|solutions? (engineer|consultant)|sales engineer|partnerships? (manager|lead|director)|alliances?|channel (manager|partner)|territory manager|relationship manager|client (partner|director)|revenue|telesales|tele-?caller|deal desk|commercial (manager|director|lead))\b/],
  ['marketing', /\b(market research\w*|paid media|media buy\w*|campaigns?|affiliates?|events?\b(?!.*engineer)|community (and|&) events?|influencer|marketing|growth (manager|lead|marketer|hacker)|\bseo\b|\bsem\b|performance market\w*|demand generation|lifecycle|crm (manager|specialist)|brand (manager|strategist|lead)|product marketing|\bpmm\b|campaign|digital market\w*|marketer|community manager|developer relations|devrel|developer advocate|evangelist|events? (manager|marketing)|field marketing|affiliate)\b/],
  ['support', /\b(activations? specialist|onboarding (analyst|specialist|manager|associate)|ondesk|executive support|customer (success|support|service|experience|care|operations)|partner success|merchant success|client (success|support|services)|support (specialist|associate|agent|representative|engineer|executive|manager|analyst)|technical account manager|\btam\b|implementation (manager|specialist|consultant|engineer)|onboarding (specialist|manager)|service desk|call center|contact cent(re|er)|chat support|help center)\b/],
  ['content', /\b(technical writing|writer|copywriter|content|comms|editor|editorial|journalist|reporter|(internal|corporate|external|marketing) communications|communications (manager|specialist|director|lead|intern|associate|officer)|public relations|\bpr\b|social media|video (editor|producer)|producer|podcast|translator|localization|technical writer|documentation|storytell\w*|photographer|videographer|media (manager|planner))\b/],
  ['consulting', /\b(professional services|enterprise services|government relations|global affairs|public (policy|affairs)|consultant|consulting|strategy|strategist|business analyst|management trainee|chief of staff|corporate development|business operations|bizops|strategic (finance|initiatives|planning)|research analyst|investor relations|economist|policy (analyst|manager))\b/],
  ['operations', /\b(trust (and|&) safety|investigation specialist|case investigat\w*|content moderat\w*|operations|\bops\b|supply chain|logistics|procurement|purchas\w*|sourcing (manager|specialist)|vendor (manager|management)|warehouse|inventory|fulfil\w*|planner|planning (manager|analyst)|dispatch|fleet|transport|shipping|category manager|merchandis\w*|trade compliance|import|export|quality control|qc (analyst|inspector)|production (manager|supervisor|planner))\b/],
  ['admin', /\b(workplace (manager|experience|coordinator)|real estate|facility security|facilities|executive assistant|personal assistant|administrative|(?<!(system|systems|database|network|cloud|it|security|salesforce|sap|linux|windows) )administrator|office (manager|assistant|administrator|coordinator)|receptionist|front desk|facilities|data entry|clerk|secretary|coordinator(?!.*(project|program|clinical|academic)))\b/],
  ['field', /\b(driver|delivery (associate|partner|executive|boy|agent)|rider|courier|cashier|store (manager|associate|executive|staff)|retail|sales associate|barista|chef|cook|kitchen|housekeep\w*|hospitality|hotel|restaurant|waiter|steward|security guard|guard|technician(?!.*(lab|it|network))|electrician|plumber|mechanic|welder|fitter|operator|helper|picker|packer|loader|field (executive|officer|agent|associate|staff)|cabin crew|flight attendant|pilot|beautician|stylist|spa)\b/],
];

// Department words → family, when the title says nothing clear.
const DEPT_RULES = [
  ['software', /\b(engineering|software|technology|tech|r&d|product development|platform|mobile|web)\b/],
  ['data', /\b(data|analytics|machine learning|\bai\b|ml)\b/],
  ['it', /\b(it\b|information technology|security|infrastructure|devops|sre)\b/],
  ['sales', /\b(sales|business development|revenue|partnerships)\b/],
  ['marketing', /\b(marketing|growth|brand|communications)\b/],
  ['support', /\b(customer|support|success|service)\b/],
  ['finance', /\b(finance|accounting|treasury|tax)\b/],
  ['hr', /\b(people|human resources|\bhr\b|talent|recruiting)\b/],
  ['legal', /\b(legal|compliance|risk)\b/],
  ['operations', /\b(operations|supply chain|logistics|procurement|manufacturing)\b/],
  ['design', /\b(design|creative|ux)\b/],
  ['product', /\b(product)\b/],
  ['research', /\b(research|science|lab)\b/],
];

const GLOBAL = TITLE_RULES.map(([id, re]) => [id, new RegExp(re.source, 'g')]);

/**
 * The family a piece of title names, or null. When several rules match, the
 * one matching furthest to the right wins: in English job titles the role
 * comes last and the words before it narrow it ("Software Sales Executive" is
 * sales, "Marketing Data Analyst" is data).
 */
function fromTitle(part) {
  let best = null;
  GLOBAL.forEach(([id, re], order) => {
    re.lastIndex = 0;
    let m;
    let last = -1;
    let start = -1;
    while ((m = re.exec(part))) {
      last = m.index + m[0].length;
      start = m.index;
      if (m[0].length === 0) re.lastIndex++;
    }
    // Furthest right wins; at the same end the longer phrase (earlier start), then the earlier rule.
    if (last >= 0 && (!best || last > best.end || (last === best.end && (start < best.start || (start === best.start && order < best.order))))) best = { id, end: last, start, order };
  });
  return best?.id || null;
}

/**
 * { family, familyLabel, tech, field, fieldLabel, reason } for an opening.
 * `field` is the CSE sub-field (cse.js) for software, data and IT roles.
 */
function familyOf({ title, department, text }) {
  const t = String(title || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const d = String(department || '').toLowerCase();
  const cse = cseClassify({ title, department, text: text || '' });
  const out = (family, reason) => ({
    family,
    familyLabel: LABEL[family],
    tech: TECH.has(family),
    field: TECH.has(family) && cse.keep ? cse.field || null : null,
    fieldLabel: TECH.has(family) && cse.keep ? cse.fieldLabel || null : null,
    reason,
  });
  // The role itself comes before the first comma, dash or bracket
  // ("Software Engineer, Finance Platform"); the rest only narrows it.
  // A title that says "software engineer" or "software developer" is one,
  // whatever team it names ("Software Engineer, Observability").
  if (/\bsoftware (engineer|developer|development engineer)\w*/.test(t) && !/\b(sales|account|recruit\w*|marketing)\b/.test(t)) return out('software', 'title names a software engineering role');
  const head = t.split(/\s[-–—|:]\s|,|\(|\//)[0].trim();
  const fromHead = head && head !== t ? fromTitle(head) : null;
  const promoted = (fam) => {
    if (fam !== 'research' || !cse.keep || !cse.sure) return null;
    const f = cse.field === 'ml' || cse.field === 'data' || cse.field === 'research' ? 'data' : cse.field === 'security' || cse.field === 'infra' ? 'it' : 'software';
    return out(f, `research role in computer science (${cse.reason})`);
  };
  if (fromHead) return promoted(fromHead) || out(fromHead, `title names a ${LABEL[fromHead].toLowerCase()} role`);
  let family = fromTitle(t);
  // "Staff Engineer, Content Management Systems": an engineer whose title
  // names no field, narrowed by business words. The words narrow the product,
  // not the role: it stays an engineering role (the CSE reader decides which).
  const ENGINEERING = new Set(['software', 'data', 'it', 'hardware', 'core', 'research']);
  if (family && head !== t && !ENGINEERING.has(family) && /\b(engineer\w*|developer|programmer)\b/.test(head)) family = null;
  // A research role the CSE reader is sure about (speech recognition, NLP,
  // systems research) is computer-science work: it joins the tech families.
  if (promoted(family)) return promoted(family);
  if (family) return out(family, `title names a ${LABEL[family].toLowerCase()} role`);
  // Engineering titles the rules did not place: the CSE reader decides.
  if (cse.keep) {
    const f = cse.field === 'ml' || cse.field === 'data' ? 'data' : cse.field === 'security' || cse.field === 'infra' ? 'it' : 'software';
    return out(f, cse.reason);
  }
  const dept = DEPT_RULES.find(([, re]) => re.test(d));
  if (dept) return out(dept[0], `department "${department}"`);
  if (/\b(intern|internship|trainee|graduate|apprentice|fresher)\b/.test(t)) return out('other', 'an internship or trainee role with no field named');
  return out('other', 'no rule placed it');
}

const FAMILY_LABELS = LABEL;
const TECH_FAMILIES = [...TECH];

module.exports = { familyOf, FAMILIES, FAMILY_LABELS, TECH_FAMILIES };

/**
 * Openings stored before families existed get one, from their title and
 * department (once; a few hundred rows per statement batch).
 */
async function backfillFamilies() {
  const { all, runMany } = require('../db');
  let total = 0;
  for (;;) {
    const rows = await all('SELECT id, title, department FROM jobs_openings WHERE family IS NULL LIMIT 500');
    if (!rows.length) break;
    await runMany(
      'UPDATE jobs_openings SET family = ?, tech = ?, field = COALESCE(field, ?) WHERE id = ?',
      rows.map((r) => {
        const f = familyOf({ title: r.title, department: r.department, text: '' });
        return [f.family, f.tech ? 1 : 0, f.field, r.id];
      }),
    );
    total += rows.length;
    if (rows.length < 500) break;
  }
  return total;
}

module.exports.backfillFamilies = backfillFamilies;
