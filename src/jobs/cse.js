// Jobs: is this opening a computer-science role? (docs/jobs/README.md §5.3)
//
// Rules first: the title, then the department, then how many CSE skills the
// text names. Returns { keep, sure, field, reason } — `sure: false` sends the
// opening to the review queue instead of guessing.
'use strict';

const { plainText } = require('./text');
const { skillsIn } = require('./skills');

// Fields of CSE work, each with the title words that mean it. Order matters:
// the first match names the field shown in filters.
const FIELDS = [
  ['ml', 'AI and machine learning', /\b(machine learning|ml engineer|mle\b|deep learning|ai engineer|artificial intelligence|applied scientist|applied sciences?\b|data science|ai\s*\/?\s*ml\b|research scientist|nlp|computer vision|llm|generative ai|genai|data scientist|ai\/ml|ml ops|mlops|ai research)/i],
  ['data', 'Data', /\b(data engineer|analytics engineer|data platform|big data|etl|data warehouse|bi engineer|business intelligence|bi analyst|data analyst|database (engineer|administrator|developer)|dba\b|sql developer)/i],
  ['security', 'Security', /\b(security engineer|appsec|application security|infosec|cyber ?security|penetration|pentest|soc analyst|threat|vulnerability|red team|blue team|cryptograph|iam engineer|devsecops|security analyst|security researcher|security consultant|threat researcher)/i],
  ['infra', 'Cloud, DevOps and SRE', /\b(devops|site reliability|\bsre\b|platform engineer|infrastructure engineer|cloud engineer|cloud architect|cloud (and|&) it|cloud operations|it operations engineer|kubernetes|systems? engineer|network engineer|production engineer|release engineer|build engineer|linux|systems? administrator|data cent(er|re) (technician|engineer|operations))/i],
  ['mobile', 'Mobile', /\b(android|ios|mobile (engineer|developer)|flutter|react native|swift developer|kotlin developer)/i],
  ['frontend', 'Frontend', /\b(front[- ]?end|ui engineer|ui developer|web developer|react (engineer|developer)|angular|javascript developer|web engineer)/i],
  ['backend', 'Backend', /\b(back[- ]?end|api engineer|java developer|golang|go developer|python developer|node(\.?js)? developer|\.net developer|c\+\+ developer|ruby developer|php developer|scala|rust (engineer|developer)|server[- ]side)/i],
  ['qa', 'Testing and QA', /\b(qa engineer|quality (assurance|engineer)|sdet|test (engineer|automation)|automation (engineer|tester)|software (tester|test)|qa analyst|qae\b|(manual|automation|software|performance) testing|testing engineer)/i],
  ['embedded', 'Embedded and systems', /\b(embedded|firmware|kernel|device driver|rtos|bsp|compiler|systems software|low[- ]level|fpga|asic|verification engineer|silicon|gpu (software|engineer)|hpc)/i],
  ['games', 'Games and graphics', /\b(game (developer|engineer|programmer)|gameplay|unity developer|unreal|graphics (engineer|programmer)|rendering engineer)/i],
  ['quant', 'Quant and trading tech', /\b(quantitative developer|quant developer|quant(itative)? (researcher|analyst|trader)|algorithmic trading|low latency|trading systems|hft)/i],
  ['research', 'Research', /\b(research (engineer|intern)|scientist\b(?!.*(sales|marketing)))/i],
  ['fullstack', 'Full stack', /\b(full[- ]?stack)/i],
  ['software', 'Software engineering', /\b(software|sde|swe|developer|programmer|engineer(ing)? (i|ii|iii|1|2|3)\b|member of technical staff|mts\b|coder|application engineer|solutions? engineer|technical (lead|architect)|tech lead|architect|engineering manager|cto|blockchain|smart contract|web3|salesforce developer|sap (abap|developer|consultant)|(packaged )?app(lication)? development|technical builder|servicenow developer|it (officer|engineer|analyst|support)|scientist[- ]?b|scientist\/engineer|executive trainee.*(cs|it|computer|information technology)|(apprentice|apprenticeship|trainee|intern)\b.*\b(it|cse|computer|software|programming|information technology)\b|\b(it|cse|computer|software)\s+(apprentice|trainee|intern)|\bcopa\b|programming assistant)/i],
];

// Titles that are never CSE roles here, even with a tech word in them.
const NOT_CSE = /\b(sales|account executive|account manager|business development|bdr|sdr|recruiter|talent acquisition|human resources|\bhr\b|people partner|payroll|finance|accountant|accounting|legal|counsel|paralegal|marketing|brand|content writer|copywriter|social media|customer (success|support|service|experience)|support specialist|operations (associate|executive|manager)|ops associate|supply chain|procurement|warehouse|delivery (associate|partner|executive)|field (sales|executive)|collections?|telecaller|tele-?sales|store manager|retail|merchandis|chef|cook|driver|nurse|doctor|pharmacist|physician|teacher|tutor|counsell?or|admissions|office (manager|assistant)|receptionist|executive assistant|facilities|security guard|mechanical|civil engineer|electrical engineer(?!.*software)|chemical|graphic designer|video editor|photographer|fashion|beauty|insurance (agent|advisor)|relationship manager|loan|credit (analyst|officer)|auditor|tax|treasury|investor relations|communications|public relations|pr manager|event|community manager|partnerships?|growth marketing|performance marketing|seo|content|editor|journalist|design(er)? (?!engineer)|ux researcher|product designer)\b/i;

// Departments that mean engineering.
const ENG_DEPT = /\b(engineering|technology|tech|software|r&d|research|data|platform|infrastructure|security|it\b|information technology|product development|ai|ml|devops|sre)\b/i;
const PRODUCT_ROLE = /\b(product manager|program manager|technical program manager|tpm|product analyst|business analyst|solutions? consultant|technical account manager|sales engineer|pre-?sales|implementation (engineer|consultant)|support engineer|technical support|it support|it administrator|systems administrator|data entry)\b/i;

/**
 * { keep, sure, field, fieldLabel, reason }.
 * keep=false & sure=true → dropped quietly. sure=false → review queue.
 */
function classify({ title, department, text }) {
  const t = String(title || '');
  const dept = String(department || '');
  const fieldOf = () => {
    for (const [id, label, re] of FIELDS) if (re.test(t)) return { field: id, fieldLabel: label };
    return null;
  };
  const f = fieldOf();
  if (NOT_CSE.test(t) && !(f && /\b(engineer|developer|scientist|analyst)\b/i.test(t))) return { keep: false, sure: true, field: null, reason: 'title is not a CSE role' };
  if (f) return { keep: true, sure: true, ...f, reason: 'title names a CSE role' };
  const skills = skillsIn(plainText(text).slice(0, 20000));
  const tech = skills.length;
  if (PRODUCT_ROLE.test(t)) {
    // Technical neighbours: kept only when the text is clearly technical.
    if (tech >= 6 && ENG_DEPT.test(dept)) return { keep: true, sure: true, field: 'software', fieldLabel: 'Software engineering', reason: `technical ${t} in ${dept}` };
    if (tech < 3) return { keep: false, sure: true, field: null, reason: 'not an engineering role' };
    return { keep: tech >= 6, sure: false, field: tech >= 6 ? 'software' : null, fieldLabel: tech >= 6 ? 'Software engineering' : null, reason: `${tech} CSE skills named; needs a person to decide` };
  }
  if (/\b(engineer|developer|intern|analyst|scientist|architect|trainee|graduate)\b/i.test(t) && ENG_DEPT.test(dept) && tech >= 3) {
    return { keep: true, sure: true, field: 'software', fieldLabel: 'Software engineering', reason: `engineering department and ${tech} CSE skills` };
  }
  // Any other engineer or developer title (Forward Deployed Engineer, Member
  // of Staff…): the text decides. With no text yet (a title check before the
  // detail is fetched) it is kept unsure, so the detail is read.
  if (/\b(engineer|developer|engineering)\b/i.test(t)) {
    if (!plainText(text).trim()) return { keep: true, sure: false, field: null, reason: 'engineering title; text not read yet' };
    if (tech >= 4) return { keep: true, sure: true, field: 'software', fieldLabel: 'Software engineering', reason: `engineering title and ${tech} CSE skills` };
    if (tech >= 2) return { keep: false, sure: false, field: null, reason: `engineering title with ${tech} CSE skills; needs a person to decide` };
  }
  if (tech >= 8 && /\b(engineer|developer|intern|analyst|scientist|architect)\b/i.test(t)) {
    return { keep: true, sure: false, field: 'software', fieldLabel: 'Software engineering', reason: `${tech} CSE skills named; title unclear` };
  }
  return { keep: false, sure: true, field: null, reason: 'not a CSE role' };
}

const FIELD_LABELS = Object.fromEntries(FIELDS.map(([id, label]) => [id, label]));

module.exports = { classify, FIELD_LABELS };
