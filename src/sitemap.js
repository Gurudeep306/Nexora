// The site map (Admin → Site map): every part of NexoraGuru as a tree, what
// each part's pages and API are, and where its code lives. For each part the
// owner (and anyone with Site settings) picks who sees it:
//
//   visible  everyone (the default)
//   staff    staff only — everyone else gets "not found"
//   soon     staff only, everyone else sees "coming soon"
//   hidden   switched off — only the owner still sees it (to check it)
//
// A child part is never more open than its parent. Enforced on the server
// (sitemapGate, mounted in src/authz/access.js: API calls get 403
// feature_disabled) and in the app (AppLayout hides pages; menus drop them).
//
// The older on/off feature flags (Admin → Site) are the same switch for the
// parts that carry a `flag`: a part with no choice made follows its flag.
// Every path in `files` must exist (tests/sitemap.test.js checks).

const MODES = ["visible", "staff", "soon", "hidden"];
const STRICT = { visible: 0, soon: 1, staff: 2, hidden: 3 };

/**
 * id, label, parent, page paths (regex source), API paths (regex source),
 * flag, files; `note` is one plain line for Admin (what the part is now, what
 * its old addresses do); `href` is one real address that opens it.
 */
const PARTS = [
  { id: "landing", label: "Front page", pages: "^/$", core: true, href: "/", note: "The page visitors see first. Open to everyone, signed in or not.", files: ["client/src/pages/LandingPage.tsx", "client/src/pages/landing/"] },
  { id: "download", label: "Get the app", pages: "^/download(/|$)", core: true, href: "/download", note: "The Mac and Windows app's download page. Open to everyone.", files: ["client/src/pages/download/", "desktop/README.md"] },
  { id: "hub", label: "Home", pages: "^/hub(/|$)", core: true, href: "/hub", files: ["client/src/pages/HubPage.tsx", "client/src/components/hub/"] },
  { id: "explore", label: "Explore", pages: "^/explore(/|$)", href: "/explore", note: "Every feature on one page, with a search.", files: ["client/src/pages/explore/"] },
  { id: "inbox", label: "Inbox", pages: "^/inbox(/|$)", href: "/inbox", note: "Notifications: replies, friends, reviews due.", files: ["client/src/components/shell/inbox/"] },

  { id: "learn", label: "Courses", pages: "^/(learn|courses)(/|$)", api: "^/api/(learn|learning|courses)(/|$)", flag: "learn", href: "/courses", note: "Every subject → chapter → lesson. A subject has one Lessons tab: its written lessons, or its topic pages while those are being written. Skills are no longer shown; an old /courses/<subject>/skill/<node> address opens the lesson (or the subject). /learn/… addresses only redirect here.", files: ["client/src/pages/CoursesPage.tsx", "client/src/pages/courses/", "client/src/components/courses/", "client/src/pages/SubjectPage.tsx", "client/src/pages/subject/", "client/src/learn/", "src/routes/courses.js", "content/courses/", "src/routes/learn.js", "src/routes/learning.js", "src/learn/"] },
  { id: "learn.dsa", parent: "learn", label: "DSA course", pages: "^/(courses/dsa|learn/dsa|solve/learn)(/|$)", api: "^/api/learn/problems(/|$)", href: "/courses/dsa", note: "The flagship course: written chapters, animations and problems in five languages.", files: ["client/src/learn/content/dsa/", "client/src/learn/algorithms/", "client/src/learn/engine/", "client/src/learn/ui/", "src/learn/problems/", "scripts/learn/"] },
  // Written lessons (the old GATE notes). The id stays gate.notes so choices already made keep working.
  { id: "gate.notes", parent: "learn", label: "Written lessons", pages: "^/(gate/notes(/|$)|courses/(?!dsa/)[^/]+/(?!skill(/|$))[^/?#]+/?$)", api: "^/api/gate/notes(/|$)", flag: "notes", href: "/courses/dl/place-value", note: "Lessons read in the notes reader (/courses/<subject>/<lesson>), with Focus reading, highlights and checks. Written so far: Digital Logic, Operating Systems, Discrete Maths. /gate/notes/… only redirects.", files: ["client/src/pages/gate/notes/", "client/src/components/reader/", "src/routes/gate-notes.js", "content/gate-notes/"] },
  { id: "learn.languages_course", parent: "learn", label: "Programming languages course", pages: "^/learn/languages(/|$)", href: "/learn/languages", note: "One path of stops shared by C, C++, Java, Python, JavaScript, Go and Rust, then each language's own chapters at /learn/languages/<language>. ?from=python there shows only what changes from a language you know. Topics are written one at a time.", files: ["client/src/pages/LanguagesCoursePage.tsx", "client/src/pages/LanguagePage.tsx", "client/src/pages/learn-ink/languages/", "client/src/learn/content/languages/"] },
  { id: "learn.ai_courses", parent: "learn", label: "AI courses", pages: "^/learn/ai-courses(/|$)", href: "/learn/ai-courses", note: "Planned; the page lists what is coming.", files: ["client/src/pages/AiCoursesPage.tsx", "client/src/learn/content/ai/"] },

  { id: "engineering", label: "Nexora Engineering", pages: "^/engineering(/|$)", api: "^/api/engineering(/|$)", href: "/engineering", note: "How software works end to end, run live. Visitors without an account may try the hub, the labs and the first two lessons. A lesson marked draft is staff only; everyone else sees “coming soon”. /courses/engineering only redirects here.", files: ["client/src/pages/engineering/", "client/src/engineering/", "src/routes/engineering.js", "content/engineering/"] },

  { id: "nexus", label: "Ranks and mastery", pages: "^/(nexus(/|$)|courses\\?(.*&)?view=ranks(&|$))", api: "^/api/nexus(/|$)", flag: "nexus", href: "/courses?view=ranks", note: "Mastery counted on the server from lessons finished and questions solved, shown as the Courses Ranks tab. /nexus only redirects to Courses.", files: ["client/src/pages/courses/RanksView.tsx", "client/src/components/nexus/", "src/nexus/", "content/nexus/"] },

  { id: "gate", label: "GATE CSE", pages: "^/gate(/|$)", api: "^/api/gate(/|$)", flag: "gate", href: "/gate", files: ["client/src/pages/GatePage.tsx", "client/src/pages/gate/GateHomePage.tsx", "client/src/gate/", "src/routes/gate.js", "src/routes/gate-me.js", "src/routes/gate-papers.js", "src/gate/"] },
  { id: "gate.pyqs", parent: "gate", label: "Past questions", pages: "^/gate/pyqs(/|$)", href: "/gate/pyqs", files: ["client/src/pages/gate/GatePyqsPage.tsx", "client/src/gate/insights/pyqs.css"] },
  { id: "gate.lessons", parent: "gate", label: "Lessons by paper", pages: "^/gate/lessons(/|$)", href: "/gate/lessons", note: "The chosen paper's subjects with progress and the next lesson; its Map view is the Courses map cut to that paper.", files: ["client/src/pages/gate/GateLessonsPage.tsx", "client/src/components/courses/subsetTree.ts", "content/courses/tracks.json"] },
  { id: "gate.report", parent: "gate", label: "Your report", pages: "^/gate/report(/|$)", href: "/gate/report", files: ["client/src/pages/gate/GateReportPage.tsx", "client/src/gate/insights/report.ts", "client/src/pages/gate/ink/GateReportInk.tsx"] },
  { id: "gate.practice", parent: "gate", label: "Practice", pages: "^/gate/(practice|subjects)(/|$)", href: "/gate/practice", files: ["client/src/gate/practice/", "client/src/gate/QuestionView.tsx"] },
  { id: "gate.hand", parent: "gate", label: "Handwritten working", pages: "^/(pad|snap|notes-setup)(/|$)", api: "^/api/hand(/|$)", href: "/notes-setup", note: "Solutions written on a tablet, snapped with a phone or sent from iPad Notes. /pad and /snap open from a one-time link without signing in.", files: ["client/src/pages/hand/", "client/src/components/hand/", "src/routes/hand.js"] },
  { id: "gate.tests", parent: "gate", label: "Mock tests", pages: "^/gate/(tests|cbt)(/|$)", api: "^/api/gate/tests(/|$)", href: "/gate/tests", files: ["client/src/pages/gate/GateTestsPage.tsx", "client/src/pages/gate/GateBuildPage.tsx", "client/src/pages/gate/GateTestPage.tsx", "client/src/pages/GateCbtPage.tsx", "client/src/gate/cbt/"] },
  { id: "gate.review", parent: "gate", label: "Review queue", pages: "^/gate/review(/|$)", href: "/gate/review", files: ["client/src/pages/gate/GateReviewPage.tsx"] },
  { id: "gate.daily", parent: "gate", label: "Daily question", pages: "^/gate/daily(/|$)", api: "^/api/gate/daily(/|$)", href: "/gate/daily", files: ["client/src/pages/gate/GateDailyPage.tsx"] },
  { id: "gate.leaderboard", parent: "gate", label: "Leaderboard", pages: "^/gate/leaderboard(/|$)", api: "^/api/gate/leaderboard(/|$)", href: "/gate/leaderboard", files: ["client/src/pages/gate/GateLeaderboardPage.tsx"] },
  { id: "gate.planner", parent: "gate", label: "Planner", pages: "^/gate/planner(/|$)", href: "/gate/planner", files: ["client/src/pages/gate/GatePlannerPage.tsx"] },
  { id: "gate.notebook", parent: "gate", label: "Notebook", pages: "^/gate/notebook(/|$)", href: "/gate/notebook", files: ["client/src/pages/gate/GateNotebookPage.tsx"] },
  { id: "gate.analytics", parent: "gate", label: "GATE analytics", pages: "^/gate/analytics(/|$)", href: "/gate/analytics", files: ["client/src/pages/gate/GateAnalyticsPage.tsx", "client/src/gate/insights/"] },
  { id: "gate.syllabus", parent: "gate", label: "Syllabus", pages: "^/gate/syllabus(/|$)", href: "/gate/syllabus", files: ["client/src/pages/gate/GateSyllabusPage.tsx"] },

  { id: "practice", label: "Problems", pages: "^/(problems(/|$)|practice(/|$)|solve/(?!learn/))", api: "^/api/(problems|problem-statement)(/|$)", flag: "practice", href: "/problems", note: "/practice only redirects to /problems.", files: ["client/src/pages/ProblemsPage.tsx", "client/src/pages/SolvePage.tsx", "client/src/components/problems/", "client/src/components/solve/", "src/sources/"] },
  { id: "practice.workshop", parent: "practice", label: "Workshop", pages: "^/workshop(/|$)", api: "^/api/forge(/|$)", flag: "workshop", href: "/workshop", files: ["client/src/pages/WorkshopPage.tsx", "client/src/components/workshop/", "src/routes/forge.js"] },
  { id: "practice.sets", parent: "practice", label: "Problem sets", pages: "^/problems/sets(/|$)", api: "^/api/problem-sets(-for)?(/|$)", href: "/problems/sets", files: ["client/src/pages/ProblemSetsPage.tsx", "client/src/pages/ProblemSetPage.tsx", "src/routes/problem-sets.js", "content/problem-sets/"] },
  { id: "practice.submissions", parent: "practice", label: "Submissions", pages: "^/submissions(/|$)", api: "^/api/submissions(/|$)", href: "/submissions", files: ["client/src/pages/SubmissionsPage.tsx", "client/src/components/submissions/", "src/routes/submissions.js"] },

  { id: "contests", label: "Contests", pages: "^/contests(/|$)", api: "^/api/(contests|hosted|live/classes)(/|$)", flag: "contests", href: "/contests", files: ["client/src/pages/ContestsPage.tsx", "client/src/pages/contests/", "client/src/components/contests/", "src/routes/hosted-contests.js", "src/routes/contest-reminders.js", "src/routes/live.js", "src/contests.js"] },
  { id: "contests.hosted", parent: "contests", label: "Make your own contest", pages: "^/contests/(new|c/|\\d+/)", api: "^/api/hosted(/|$)", href: "/contests/new", files: ["client/src/pages/contests/", "client/src/components/contests/hosted/", "src/routes/hosted-contests.js", "src/contests.js"] },
  { id: "contests.live", parent: "contests", label: "Live classes (older API)", api: "^/api/live/classes(/|$)", note: "The older LiveClass API (/api/live/classes). Study rooms and calls are Live, a part of their own.", files: ["src/routes/live.js"] },

  { id: "social", label: "Community", pages: "^/social(/|$)", api: "^/api/(friends|messages|rooms|feed|social|chat)(/|$)", flag: "social", href: "/social", files: ["client/src/pages/SocialPage.tsx", "client/src/pages/social/", "client/src/components/social/", "src/routes/social.js", "src/routes/chat.js", "src/chat.js"] },
  // Community's sections are tabs in the address (/social?tab=messages).
  { id: "social.friends", parent: "social", label: "Friends", pages: "^/social\\?(.*&)?tab=friends(&|$)", api: "^/api/friends(/|$)", href: "/social?tab=friends", files: ["client/src/components/social/people/FriendsTabInk.tsx"] },
  { id: "social.messages", parent: "social", label: "Messages", pages: "^/(messages(/|$)|social\\?(.*&)?tab=messages(&|$))", api: "^/api/(chat|messages)(/|$)", href: "/social?tab=messages", note: "One messenger in Community; /messages only redirects here. The quick chat beside any page and the message pop-ups use the same chats.", files: ["client/src/pages/MessagesPage.tsx", "client/src/components/social/MessagesTab.tsx", "client/src/components/social/chat/", "client/src/components/social/MessageAlerts.tsx", "src/routes/chat.js", "src/chat.js", "src/push.js"] },
  { id: "social.rooms", parent: "social", label: "Solve rooms", pages: "^/social\\?(.*&)?tab=rooms(&|$)", api: "^/api/rooms(/|$)", href: "/social?tab=rooms", files: ["client/src/components/social/RoomsTab.tsx"] },
  { id: "social.leaderboard", parent: "social", label: "Leaderboard", pages: "^/social\\?(.*&)?tab=leaderboard(&|$)", href: "/social?tab=leaderboard", files: ["client/src/components/social/people/LeaderboardTabInk.tsx"] },
  { id: "social.posts", parent: "social", label: "Posts and tags", pages: "^/social/(post|tag)/", note: "A single post (/social/post/<id>) and a tag's posts (/social/tag/<tag>).", files: ["client/src/pages/social/PostPageInk.tsx", "client/src/pages/social/HashtagPageInk.tsx"] },

  { id: "live", label: "Live", pages: "^/live(/|$)", api: "^/api/live(?!/classes)(/|$)", href: "/live", note: "Study rooms, calls and live lectures. A tablet joins by QR at /live/d/<token> without signing in. How media travels is set in Admin → Live.", files: ["client/src/pages/live/", "client/src/live/", "client/src/components/live/", "src/routes/live-rooms.js", "src/live/"] },
  { id: "explain", label: "Video explanations", pages: "^/explain/pad(/|$)", api: "^/api/explain(/|$)", note: "Videos members record under questions and lessons. The iPad pad (/explain/pad/<token>) opens from a one-time link without signing in.", files: ["client/src/explain/", "client/src/pages/explain/", "src/routes/explain.js"] },

  { id: "ai_tutor", label: "AI tutor", api: "^/api/(agent|ai)(/|$)", flag: "ai_tutor", files: ["client/src/components/agent/", "src/routes/agent.js"] },
  { id: "voice", label: "Voice and Guru", pages: "^/teacher(/|$)", api: "^/api/voice(/|$)", note: "Talk to the site, the Guru tutor, Scene Voice and code by voice. Speech-to-text services are set in Admin → Voice recognition.", files: ["client/src/voice/", "src/routes/voice.js", "src/voice/"] },

  { id: "analytics", label: "Analytics", pages: "^/(analytics|progress)(/|$)", api: "^/api/(performance|stats|analytics)(/|$)", href: "/analytics", note: "/progress only redirects here.", files: ["client/src/pages/AnalyticsPage.tsx", "client/src/pages/ink/AnalyticsInk.tsx", "src/analytics/summary.js", "src/routes/you.js"] },
  { id: "achievements", label: "Milestones", pages: "^/(achievements|milestones)(/|$)", api: "^/api/milestones(/|$)", href: "/milestones", files: ["client/src/pages/AchievementsPage.tsx", "client/src/pages/ink/MilestonesInk.tsx", "src/milestones.js"] },
  { id: "bookmarks", label: "Saved", pages: "^/(bookmarks|saved)(/|$)", api: "^/api/(bookmarks|saved)(/|$)", href: "/saved", files: ["client/src/pages/saved/", "src/routes/saved.js"] },
  { id: "profiles", label: "Profiles", pages: "^/(u|profile)(/|$)", api: "^/api/profiles(/|$)", href: "/profile", files: ["client/src/pages/ProfilePage.tsx", "client/src/pages/ink/ProfileInk.tsx", "client/src/components/profile/"] },

  // Always on: sign-in, settings, the look and Admin can't be switched off here.
  { id: "settings", label: "Settings and Appearance", pages: "^/(settings|theme)(/|$)", core: true, href: "/settings", files: ["client/src/pages/settings/", "client/src/pages/ThemeCentrePage.tsx", "client/src/components/account/", "client/src/components/look/"] },
  { id: "auth", label: "Sign-in, sign-up and password reset", pages: "^/(auth|welcome|reset)(/|$)", core: true, href: "/auth", note: "Sign in (/auth), a reset link (/reset/<token>) and the first-run welcome. Open while the site is in private mode.", files: ["client/src/pages/auth/AuthInk.tsx", "client/src/pages/auth/ResetInk.tsx", "client/src/pages/WelcomePage.tsx", "src/routes/auth.js", "src/password-reset.js"] },
  { id: "admin", label: "Admin", pages: "^/admin(/|$)", core: true, href: "/admin", note: "In the sidebar for every staff member. Each section below is open to staff with its permission (Admin → Staff access), or to the owner alone.", files: ["client/src/pages/AdminPage.tsx", "client/src/components/admin/", "src/routes/admin.js", "src/authz/"] },
];

/* ── One part per subject, read from the content itself, so a new subject
   shows up here by itself: each GATE notes subject (Digital Logic, Discrete
   Maths…), each Learn subject, and each DSA chapter. ───────────────────── */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const readJson = (f) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
  } catch {
    return null;
  }
};
const SLUG = /^[a-z0-9][a-z0-9-]*$/;

function subjectParts() {
  const out = [];
  // GATE notes: content/gate-notes/<id>/_meta.json
  try {
    for (const id of fs.readdirSync(path.join(ROOT, "content/gate-notes")).sort()) {
      const meta = SLUG.test(id) && readJson(`content/gate-notes/${id}/_meta.json`);
      if (!meta) continue;
      out.push({ id: `gate.notes.${id}`, parent: "gate.notes", label: meta.title || id, order: meta.order ?? 99, pages: `^/(gate/notes/${id}(/|$)|courses/${id}/(?!skill(/|$))[^/?#]+/?$)`, api: `^/api/gate/notes/${id}(/|$)`, files: [`content/gate-notes/${id}/`] });
    }
  } catch {
    /* no notes folder */
  }
  // Courses subjects: content/nexus/<id>.json (the DSA course is its own part
  // above).
  try {
    for (const f of fs.readdirSync(path.join(ROOT, "content/nexus")).sort()) {
      const id = f.replace(/\.json$/, "");
      if (!f.endsWith(".json") || !SLUG.test(id) || id === "dsa") continue;
      const subj = readJson(`content/nexus/${f}`);
      if (!subj || typeof subj.name !== "string") continue;
      const written = fs.existsSync(path.join(ROOT, `content/gate-notes/${id}/_meta.json`));
      out.push({
        id: `learn.${id}`,
        parent: "learn",
        label: subj.name,
        order: subj.order ?? 999,
        pages: `^/(courses|learn)/${id}(/|$)`,
        api: `^/api/nexus/[a-z-]+/${id}(/|$)`,
        href: `/courses/${id}`,
        note: written ? "Written lessons (see Written lessons)." : "No written lessons yet: its Lessons tab lists the subject's topic pages.",
        files: [`content/nexus/${f}`],
      });
    }
  } catch {
    /* no subjects folder */
  }
  // DSA chapters: the course's syllabus (client/src/learn/content/dsa/syllabus.ts).
  try {
    const src = fs.readFileSync(path.join(ROOT, "client/src/learn/content/dsa/syllabus.ts"), "utf8");
    let order = 0;
    for (const m of src.matchAll(/\{ id: '([a-z0-9-]+)', unit: '[^']*', title: '((?:[^'\\]|\\.)*)'/g)) {
      const id = m[1];
      const files = [`client/src/learn/content/dsa/${id}/`];
      if (fs.existsSync(path.join(ROOT, `src/learn/problems/${id}.json`))) files.push(`src/learn/problems/${id}.json`);
      out.push({ id: `learn.dsa.${id}`, parent: "learn.dsa", label: m[2].replace(/\\'/g, "'"), order: order++, pages: `^/(courses|learn)/dsa/(${id}|skill/${id})(/|$)`, href: `/courses/dsa/${id}`, files });
    }
  } catch {
    /* no syllabus */
  }
  return out.sort((a, b) => a.order - b.order);
}
PARTS.push(...subjectParts());

/* ── Admin's own sections, one part each (Admin → Staff access says who may
   use each; here the owner can keep any of them to themselves). Their only
   choices are "team" (visible: whoever has the permission) and "owner only"
   (hidden). ──────────────────────────────────────────────────────────── */
const ADMIN_FILES = {
  overview: ["client/src/components/admin/console/ink/DashboardInk.tsx"],
  users: ["client/src/components/admin/console/ink/UsersInk.tsx", "client/src/components/admin/console/ink/MemberSheet.tsx"],
  staff: ["client/src/components/admin/console/ink/StaffInk.tsx", "src/authz/sections.js"],
  moderation: ["client/src/components/admin/console/ink/ModerationInk.tsx", "src/authz/content.js"],
  site: ["client/src/components/admin/console/ink/SettingsInk.tsx", "src/authz/site-settings.js"],
  sitemap: ["client/src/components/admin/console/ink/SiteMapInk.tsx", "src/sitemap.js"],
  ai: ["client/src/components/admin/console/ink/AiInk.tsx", "src/ai/"],
  runners: ["client/src/components/admin/console/ink/RunnersInk.tsx", "src/runners.js"],
  sources: ["client/src/components/admin/console/ink/SourcesInk.tsx", "src/routes/sources.js", "src/sources/"],
  authored: ["client/src/components/admin/console/ink/AuthoredInk.tsx", "client/src/pages/AuthorProblemPage.tsx", "src/routes/authoring.js", "src/authoring.js"],
  announcements: ["client/src/components/admin/console/ink/AnnouncementsInk.tsx"],
  audit: ["client/src/components/admin/console/ink/AuditInk.tsx"],
  live: ["client/src/components/admin/console/ink/LiveInk.tsx", "src/live/config.js"],
  voice: ["client/src/components/admin/console/ink/VoiceInk.tsx", "src/voice/stt.js"],
  system: ["client/src/components/admin/console/ink/SystemInk.tsx"],
  lessons: ["client/src/components/admin/console/ink/LessonsInk.tsx", "src/learn/health.js"],
  errors: ["client/src/components/admin/console/ink/ErrorsInk.tsx", "src/device-errors.js", "src/client-errors.js"],
};
// The names the console shows (client/src/pages/AdminPage.tsx), where they differ from src/authz/sections.js.
const ADMIN_LABEL = { overview: "Dashboard", site: "Settings", authored: "Authored problems" };
const ADMIN_NOTE = {
  overview: "The status board: what needs you first, the key numbers and the last 30 days.",
  live: "How study rooms and calls connect, and the monthly video limit.",
  voice: "Speech-to-text services for Indian speech, used in turn within their free limits.",
  lessons: "Where students of the languages course answer wrong, need many tries or stop. Counts only.",
  errors: "Pages that broke on members' devices: find one reference, then mark each failure fixed or ignored.",
  system: "The server and database right now; signing everyone out is the owner's alone.",
};
// /admin/<section> ("site" is /admin/settings); the Dashboard is /admin itself.
const ADMIN_SLUG = (id) => (id === "overview" ? "/?(\\?(?![^#]*section=)|$)" : `/${id === "site" ? "settings" : id}(/|\\?|$)`);
{
  const { SECTIONS } = require("./authz/sections");
  const list = [
    ...SECTIONS.slice(0, 2),
    { id: "staff", label: "Staff access", paths: [/^\/api\/admin\/staff-access(\/|$)/] },
    ...SECTIONS.slice(2),
    // Sections the console has that src/authz/sections.js does not list (their routes need site.settings, ai.manage or analytics.view).
    { id: "live", label: "Live", paths: [/^\/api\/admin\/live(\/|$)/] },
    { id: "voice", label: "Voice recognition", paths: [/^\/api\/admin\/voice-(stt|tts)(\/|$)/] },
    { id: "lessons", label: "Lesson health", paths: [/^\/api\/admin\/lesson-health(\/|$)/] },
    { id: "errors", label: "Device errors", paths: [/^\/api\/admin\/client-errors(\/|$)/] },
    { id: "system", label: "Server health", paths: [/^\/api\/admin\/system(\/|$)/] },
  ];
  for (const sec of list) {
    PARTS.push({
      id: `admin.${sec.id}`,
      parent: "admin",
      label: ADMIN_LABEL[sec.id] || sec.label,
      adminSection: true,
      href: sec.id === "overview" ? "/admin" : `/admin/${sec.id === "site" ? "settings" : sec.id}`,
      note: ADMIN_NOTE[sec.id],
      // Its own address (client/src/components/admin/console/addresses.ts) or an old ?section= link.
      pages: `^/admin${ADMIN_SLUG(sec.id)}|^/admin\\?(.*&)?section=${sec.id}(&|$)`,
      api: sec.paths.map((re) => `(?:${re.source})`).join("|"),
      files: ADMIN_FILES[sec.id] || ["client/src/pages/AdminPage.tsx"],
    });
  }
}

const BY_ID = new Map(PARTS.map((p) => [p.id, p]));
const COMPILED = PARTS.map((p) => ({ ...p, pagesRe: p.pages ? new RegExp(p.pages, "i") : null, apiRe: p.api ? new RegExp(p.api, "i") : null }));
// Deepest first, so the most specific part wins.
const depth = (p) => (p.parent ? 1 + depth(BY_ID.get(p.parent)) : 0);
const API_ORDER = COMPILED.filter((p) => p.apiRe).sort((a, b) => depth(b) - depth(a));

/** The mode the owner chose for each part (with the old flags for parts that carry one). */
function chosenModes(settings) {
  const raw = settings?.site_parts || {};
  const flags = settings?.feature_flags || {};
  const out = {};
  for (const p of PARTS) {
    if (p.core) out[p.id] = "visible";
    else if (MODES.includes(raw[p.id])) out[p.id] = raw[p.id];
    else out[p.id] = p.flag && flags[p.flag] === false ? "hidden" : "visible";
  }
  return out;
}

/** Each part's mode after its parents: a child is never more open than its parent. */
function effectiveModes(settings) {
  const chosen = chosenModes(settings);
  const out = {};
  const eff = (id) => {
    if (out[id]) return out[id];
    const p = BY_ID.get(id);
    let m = chosen[id];
    if (p.parent) {
      const up = eff(p.parent);
      if (STRICT[up] > STRICT[m]) m = up;
    }
    return (out[id] = m);
  };
  for (const p of PARTS) eff(p.id);
  return out;
}

/** May this viewer use a part in this mode? who: { owner, staff } */
function allowed(mode, who, part) {
  if (who.owner) return true;
  if (part?.adminSection) return mode !== "hidden"; // the team (by permission), or the owner only
  if (mode === "visible") return true;
  if (mode === "hidden") return false;
  return !!who.staff; // staff and soon
}
/** The old feature flag a part falls under (its own, or its nearest parent's). */
const flagOf = (p) => (p.flag ? p.flag : p.parent ? flagOf(BY_ID.get(p.parent)) : null);

function partForApi(path) {
  for (const p of API_ORDER) if (p.apiRe.test(path)) return p;
  return null;
}

/**
 * For /api/site/status: the parts this viewer can't use, with their page
 * paths, so the app can hide them; and the old flags, worked out the same
 * way for this viewer.
 */
function viewerParts(settings, who) {
  const modes = effectiveModes(settings);
  const blocked = [];
  for (const p of PARTS) {
    if (p.core || allowed(modes[p.id], who, p)) continue;
    blocked.push({ id: p.id, label: p.label, mode: modes[p.id], pages: p.pages || null });
  }
  const flags = {};
  for (const p of PARTS) if (p.flag) flags[p.flag] = allowed(modes[p.id], who, p);
  return { blocked, flags };
}

module.exports = { MODES, PARTS, BY_ID, chosenModes, effectiveModes, allowed, flagOf, partForApi, viewerParts };
