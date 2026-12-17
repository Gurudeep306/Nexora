# 09: The sign-in page, round 2 (deep research)

Research for the final NexoraGuru redesign: two modes (black and white) in the "Ink" direction from `01-identity-theme.md`. Research date: 2026-12-16.

## How this was researched, and its limits

- **About 75 searches, page reads and live captures.**
- **Live captures.** I loaded 41 real sign-in pages in headless Chrome (puppeteer from the repo, 1440×900, dark or light where asked) and looked at the screenshots. Some are not sign-in pages: Cloudflare's bot check blocked six, one browser-check page and one consent-gated page came up, and two loaded their 404 page.
- **Phone flows.** I took 43 phone screenshots of 9 apps' sign-in flows from Lazyweb's flow library and laid them out on contact sheets.
- **Primary sources** for best practice:
  - Google's branding guidelines and Google's passkey UX docs
  - GitHub's brand site
  - web.dev and Chrome for Developers
  - W3C WCAG 2.2
  - the OWASP Authentication Cheat Sheet
  - NIST SP 800-63B-4
  - MDN
  - Lichess's open-source login template
  - shadcn/ui and the input-otp library
  - SimpleWebAuthn
- **Screenshots** are in `<scratch>/web/` (grids `g1.png`–`g8.png`) and `<scratch>/shots/` (phone sheets `sheet_*.png`). The next agent can open them. They are reference only, never a source to copy (AGENTS.md rule).
- **Blocked by Cloudflare's bot check** (no screenshot): claude.ai, Cursor (authenticator.cursor.sh), Perplexity, Lichess, Brilliant, MasterClass, Revolut and ChatGPT. For these I used Lazyweb phone flows, text sources or, for Lichess, its own source code. Where none of these exists, the row says so.
- **Did not exist or did not apply:**
  - Teenage Engineering and Daylight: their login URLs return their 404 pages. I describe those 404 pages as the brand's tone of voice.
  - Arc: it stopped creating accounts on 2026-10-22.
  - Things (Cultured Code): sign-in only happens inside the app; I found no web page.
  - Granola: the web app timed out through the proxy, so I used its Lazyweb phone flow.
  - Mobbin and Nicely Done: thumbnails need an account, or the site returned 403.
  - Godly: now redirects to recent.design.
  - Page Flows: the home page only.

## What the current page is (checked in the repo and the live capture)

- **Code:**
  - `client/src/pages/AuthPage.tsx` (625 lines)
  - `components/auth/AuthShell.tsx` and `auth.css`, from Tailark "Veil"
  - `ResetPasswordPage.tsx`
- **Layout today** (see `shots/auth-dark.png`):
  - Top: mark, the Light/Dark pill.
  - Left: a raised card. It holds the mark in a tile, "Welcome back", a segmented "Sign in | Create account" control (spring-animated pill), and GitHub and Google side by side, then "or", Username, Password with "Forgot password?", and a white "Sign in →" button.
  - Right: a sans headline "Computer science, taught the way it should be", three green-tick lines, the "Get the app" capsule and a GATE screenshot.
  - Faint grid background.
  - Footer: "© 2026 NexoraGuru · Passwords are hashed; links work once".
- **States that exist today:**
  - login
  - register: username availability check, email, password of at least 6 characters
  - `oauthPending`: "Almost there: pick a username"
  - remembered account: "Continue as … · used on this device", with Forget
  - caps-lock warning
  - forgot: "your_handle or you@example.com"
  - private mode: "Invited members only for now."
  - invite-only sign-ups
  - a success overlay that writes the mark (`LogoMark write`)
  - reset: valid, expired, success
- **Server today:**
  - `express-rate-limit` on login, register, forgot and reset.
  - The minimum password length is **6**.
  - No passkeys, no 2FA and no email codes.
- **Desktop hand-off** (`src/app-handoff.js`, `desktop/README.md`): Google and GitHub run in the real browser. The browser is then sent to `http://127.0.0.1:<port>/__nexora-app/signin?pass=…` (one use, 2 minutes). Inside the app the window shows "Continue in your browser", and the browser tab then says it can be closed.
- **Why it reads "template":**
  1. a card-in-a-page with a tile behind the mark;
  2. a green tick list and a screenshot, the generic SaaS split;
  3. the spring segmented control;
  4. a mark that does nothing special;
  5. four competing type weights and no voice.
- **Two copy problems:**
  - The panel says "1,394 lessons across 65 subjects", while AGENTS.md says 69 subject maps. Check this before reuse.
  - The footer line is a security cue, but it reads like a disclaimer.

---

## 1. Survey: premium sign-in and sign-up pages, 2024–2026

Legend: **L** = layout, **T** = type, **I** = imagery, **M** = motion, **D** = details worth stealing (or avoiding).

### A. Captured live (desktop, 1440×900)

1. **Vercel** (vercel.com/login, dark and light; `web/c_vercel.png`)
   - **L:** pure black (or #FAFAFA) page, no card. One centred column about 320 px wide. "Log in to Vercel" (Geist, ~24 px, semibold). Then:
     1. email field, with "Continue with Email" as the one filled (inverse) button;
     2. a hairline;
     3. five outline buttons: Google, GitHub, **Claude**, SAML SSO, **Passkey**;
     4. "Show other options";
     5. "Don't have an account? Sign Up" (blue link).
     "Sign Up" is also a tiny pill at the top right. "Terms · Privacy Policy" sit at the very bottom in ~11 px grey.
   - **I:** none. **M:** none visible.
   - **D:** the email-first input with the single inverse button above all providers. The passkey is just one more row. Brand glyphs are in colour (the Google G and the Claude asterisk), and every row is the same size and weight.

2. **Linear** (linear.app/login and /signup, dark)
   - **L:** black page with a very faint vertical gradient, no card. The Linear mark (~32 px), then "Log in to Linear" (~15 px, medium). Four full-pill buttons about 290 px wide:
     1. **Continue with Google**, filled indigo (#5E6AD2-like), the only colour;
     2. Continue with email;
     3. Continue with SAML SSO;
     4. Log in with passkey (all three dark grey);
     then "Don't have an account? Sign up or learn more". Sign-up has the same layout plus small legal text.
   - **M:** none. **T:** Inter Display–like.
   - **D:** a radically small type size, and colour on exactly one thing.
   - **Avoid:** its phone "Authentication error: Account doesn't exist. Please sign up on desktop." (`shots/sheet_linear_failed-login.png`) reveals whether an account exists and dead-ends the user.

3. **Resend** (resend.com/login; `web/c_resend.png`). **The most "premium" in the set.**
   - **L:** full-bleed black. A huge black-and-white photographic silk or paper curl comes in from the top-right and bottom-left corners, out of focus, monochrome. A centred column about 510 px: the R mark in a dark rounded tile, "Log in to Resend" (~26 px, medium), "Don't have an account? **Sign up**." Then Google and GitHub as two equal dark buttons side by side, "or", an Email label, a field with placeholder **"alan.turing@example.com"**, a disabled "Log In" (dim until valid), and "By signing in, you agree to our Terms and Privacy Policy." "← Home" sits at the top left.
   - **D:** one large still monochrome image as the atmosphere, and a placeholder with a wink to computer science. Buttons are solid dark fills with a 1 px lighter edge, no outlines in white.

4. **GitHub** (github.com/login, light)
   - **L:** Invertocat (32 px), then "Sign in to GitHub" (~20 px), then a centred 300 px form: "Username or email address", Password with "Forgot password?" on the label line, a green "Sign in", "or", "Continue with Google", "Continue with Apple", "New to GitHub? Create an account", then **"Sign in with a passkey"** as a plain blue link. Grey footer links.
   - **D:** "Forgot password?" sits on the password label row (saves a line). The passkey is a link, not a button.

5. **Supabase** (supabase.com/dashboard/sign-in)
   - **L:** a split, about 40/60:
     - Left on off-white: "Welcome back / Sign in to your account". Four outline buttons: GitHub, **ChatGPT**, **Claude**, SSO. Then "or", Email, Password with an eye and "Forgot password?", a green "Sign in", "Don't have an account? Sign up", and legal text at the foot.
     - Right: a big customer **tweet quote** in a large sans with a handle and avatar.
   - **D:** a social-proof panel; too marketing for us.

6. **Railway** (railway.com/login)
   - **L:** deep purple-black page with the site nav still on top. A dark card holds the logo, "Welcome to Railway / Instant deployments, effortless scale", a **filled purple "Continue with GitHub"**, a dark "Continue with Google", and "Log in using email" below as text.
   - **D:** the developer's primary provider is the coloured one. This is like Linear, but brand-loud.

7. **Figma** (figma.com/login)
   - **L:** white, small colour logo top-left. "Sign in to Figma" (~26 px), an outlined "Continue with Google", "or", two **filled grey wells** whose labels sit *inside* in tiny uppercase mono ("EMAIL", "PASSWORD"), a black "Log in", and three underlined blue links: "Use single sign-on", "Reset password", "No account? Create one".
   - **D:** filled wells instead of outlined fields, which matches our "solid, never outlined" rule. The labels in tracked uppercase are against our rules.

8. **Notion** (notion.so/login, light)
   - **L:** Notion mark, then a two-line title "Your AI workspace. / Log in to your Notion account" (second line grey). Email with a helper line "Use an organization email to easily collaborate with teammates". Then a blue "Continue", "or continue with", and a **3×2 grid of icon tiles** (Google, ChatGPT, Apple, Microsoft, Passkey, SSO). "New user? Sign up", legal text, and a language picker at the very bottom.
   - **D:** email first; providers as a compact grid; the language picker on the sign-in page (relevant for Hindi).

9. **Clerk** (dashboard.clerk.com/sign-in; `web/c_clerk.png`)
   - **L:** pale grey page with a faint iridescent wash. A white card (~400 px, 2 layers of shadow) holds the logo, "Sign in to Clerk", and "Welcome back! Please sign in to continue". Four **icon-only** provider squares in a row, "or", "Email address", a purple "Continue ▸", a footer band inside the card ("Don't have an account? Sign up"), and a second footer band "Secured by Clerk".
   - **D:**
     - The footer band inside the card (a two-tone card).
     - Since 2025-09-12 Clerk shows a **"Last used" badge** on the provider the person used last. It shows on sign-in only (removed from sign-up in PR #7100).
   - Icon-only Google squares break Google's rule ("Using the Google icon or logo alone, without button boundary and text" is not allowed).

10. **WorkOS AuthKit** (dashboard.workos.com → signin.workos.com)
    - **L:** white. Logo, "Sign in to WorkOS", Email, an indigo "Continue with email", "OR", an outline "Continue with Google", "Don't have an account? Get started", and "Terms of Service and Privacy Policy" pinned at the bottom.
    - **D:** AuthKit is the open-source, Radix-based auth UI that **Cursor** uses (WorkOS testimonial). Its brand editor offers a **two-column split with a custom content panel**, and custom CSS applies across login, sign-up, reset, magic auth and SSO. It is the reference for "same shell on every auth page".

11. **Mercury** (app.mercury.com/login)
    - **L:** light grey page, a white card at about one third of the height. "Log in", Email (focused: dark 1.5 px ring), Password with an eye, "Forgot password?" in small grey, and a disabled lavender "Log in" pill. Then a divider and a **pill "Continue with passkey"** with the caption "Log in securely using one click, your face, or your fingerprint. Learn how to set it up". "Open Account ›" at the top right.
    - **D:** the passkey explained in one plain sentence. Phone app (Lazyweb): dark navy page with "MERCURY" letter-spaced, a big "Welcome back", **borderless fields** (only placeholder text on the dark), "Log In" and **"2FA Codes"** as two pills, and the passkey sheet from iOS.

12. **Ramp** (app.ramp.com/sign-in)
    - **L:** white, wordmark top-left. Left-aligned "Welcome to Ramp" (~22 px), **one** email field with a floating label, an acid-yellow (#E4F222-like) full-width "Continue", and "Looking to get started with Ramp for your business? Sign up ↗".
    - **D:** the most reduced email-first page; one signature brand colour on the button only.

13. **Stripe** (dashboard.stripe.com/login)
    - **L:** white page, with Stripe's famous **full-bleed diagonal gradient ribbon** (blue → orange → pink) behind a white card. The card holds "Sign in to your account", Email, Password with "Forgot your password?", **"Remember me on this device"** (checked by default), a lavender "Sign in", "Or sign in with", and outline Google, Passkey and SSO. A grey footer band inside the card: "New to Stripe? Create account".
    - Phone (Lazyweb): gradient splash, then a sheet "Sign in to your account". After the password comes **"Two-step authentication"**: a selectable card "Security key or biometric: Passkeys · Default", then "Continue".
    - **D:** "Remember me on this device", worded honestly; a second factor chosen from cards. The gradient is the opposite of our brief.

14. **Apple Account** (account.apple.com/sign-in)
    - **L:** the Apple global nav, then a sub-nav "Apple Account · Sign In · Create Your Apple Account · FAQ". A ring of coloured dots around the Apple logo (a static picture), "Apple Account / Manage your Apple Account", one field "Email or Phone Number", the **data-and-privacy icon with a paragraph**, and "Continue". Password comes on the next step.
    - **D:** email-first; the privacy explanation as part of the form.

15. **Readwise** (readwise.io/accounts/login)
    - **L:** a white card with a thin outline on white. The serif "R" logo, yellow "Sign in with Amazon", black "Sign in with Apple", "or", two tiny fields, a blue "Sign in with Email", and blue links.
    - **D:** the counter-example: three button colours, tiny fields, an outlined card. This is what we must not be.

16. **Superhuman** (mail.superhuman.com)
    - **L:** a **full-bleed landscape photograph** (alpenglow mountain at dusk). A small "SUPERHUMAN Mail" lock-up, a **serif** two-line tagline "The most productive email app ever made.", and one white "Get Started Now". Google and Microsoft come after.
    - **D:** a serif voice and one image do the premium work. A landscape is off-brand for us, but "one serious still image" is the lesson.

17. **Hugging Face** (huggingface.co/login): the emoji mascot over a white card with "Log In", outlined fields and a pale gradient. This is the "friendly, slightly childish" register the owner is leaving behind.

18. **Cal.com** (app.cal.com/auth/login)
    - **L:** a grey **dotted world map** with time-zone ticks along the bottom (the product's idea drawn as the background). A white card: "Cal.com / Welcome back! Sign in to continue", a black "Sign in with Google", grey "Sign in with Microsoft", "or", Email, Password with "Forgot?", a black "Continue", and a card footer "Create account · Sign in with SAML/OIDC".
    - **D:** **the background shows what the product does**, quietly and still. This is the right instinct for NexoraGuru (a real lesson figure).

19. **Dub** (app.dub.co/login)
    - **L:** a 50/50 split. Left: "Log in to your Dub account", "Work email", a black "Log in with email", then "OR", Google, GitHub and SAML outlined. Right: a **customer-story carousel** (photo card) and a logo wall.
    - **D:** a typical SaaS split; too commercial.

20. **Claude Console** (platform.claude.com/login)
    - **L:** off-white with a **fine dotted grid**. A centred **serif** headline (Anthropic's serif, ~34 px, two lines): "Build on the Claude Platform", then a two-line grey sans deck. A white card (soft 2-layer shadow) holds a grey-filled "Continue with Google", "OR", a filled grey email well, a **black "Continue with email"**, and legal text. A logo row sits below.
    - **D:** **a serif headline with filled wells and one ink button.** This is the closest live analogue to our "Ink" direction. claude.ai itself was behind Cloudflare. Third-party analyses describe Claude's brand as a cream page, near-black buttons, a serif headline and a clay accent (webdesignhot; unverified values).

21. **Financial Times** (accounts.ft.com/login)
    - **L:** a **salmon paper** page and the FT blackletter-ish serif masthead across the top. A left-aligned "Sign in" (serif), Email, a teal "Next" (email-first), "or", "You can only sign in with Google or Apple if you have an FT account associated…", outlined Google, black Apple, "Need to create an account? [Register]", and a dark footer.
    - **D:** **the paper tone itself is the brand**; serif headings at normal weight.

22. **The Guardian** (profile.theguardian.com/signin)
    - **L:** white, the Guardian serif logo top-right. "Sign in or create an account" (Guardian Headline serif, bold), "One account to access all Guardian products.", a grey consent box, pill outline Google and Apple, "or continue with", Email, a navy pill "Continue with email", then **"Sign in with a password instead"** as a link.
    - **D:** **one form for sign-in and sign-up** (no tabs); the email code by default, the password as the alternative.

23. **Kaggle** (kaggle.com/account/login): a card with "Welcome!" and "Sign In | Register" tabs, then four pill buttons (Google, Email, Facebook, Yahoo). It is old-fashioned, with too many providers.

24. **Khan Academy** (accounts.khanacademy.org/login)
    - **L:** a busy illustration (teacher and child, doodles), "Log in now!" with an exclamation mark, Google full-width, then **four icon-only provider squares**, "Or log in with email", a long password rule paragraph, "Forgot password?", a disabled "Log in", and a cookie modal over it all.
    - Education counter-example: clutter and illustration.

25. **Coursera** (?authMode=login): a modal over the busy home page (promos and sale banners), "Log in or create account", Email, a blue "Continue", then Google, Facebook and Apple outlined, and a cookie bar. Counter-example: sign-in inside marketing noise.

26. **Duolingo** (duolingo.com): the mascot illustration with "The most fun way to learn languages, chess, and more!", a green "GET STARTED" and "I ALREADY HAVE AN ACCOUNT" in tracked caps. **The deliberate counter-example**: everything the owner called "childish" (mascot, saturated green, caps, playful copy).

27. **Daylight Computer** (its login URL returns its 404): an **editorial serif** (~40 px, tight) "The page you were looking for doesn't exist.", warm off-white, a large circular-cropped **photograph** (paper and plant), orange and black buttons. The tone: calm, paper, serif.

28. **Teenage Engineering** (account URL returns its 404): grey #E5E5E5, a single flat yellow "?" document pictogram, a lowercase sans "sorry, we can't find the page you are looking for", and an underlined link. The tone: industrial and witty, but flat icon art. It shows that a single flat object on a plain field can be premium.

29. **Are.na** (are.na/login): white, a tiny "**" mark, two filled grey wells, a small navy "Log in" button **aligned right** (not full width), and "Forgot password? / Not a member? Sign up". Utterly quiet, almost brutalist.

### B. From phone flows (Lazyweb screenshots; `shots/sheet_*.png`)

30. **Raycast iOS:**
    - Welcome screen: a red glowing app icon, "Welcome to Raycast", a white "Log in" and a dark "Create Account".
    - "Log in" screen: Email, **"Password (optional)"**, a grey "Send Magic Link" button that turns into a white "Log in" once a password is typed, "or", a white "Continue with Apple", then GitHub and Google dark. The loading label "Logging in…".
    - **D:** **one form serves both magic link and password; the button's verb changes with what you typed.**

31. **Granola iOS:** a full-bleed painted café scene (a coffee cup), "granola" with a blinking-cursor wordmark, "AI meeting notes for your coffee chats", a consent toggle, and a single white "Continue with Google Calendar". The sheet "If you can… Sign in with your work email". The painterly image is off-brand for us; "one provider, honestly explained" is the lesson.

32. **Replit iOS:** a bottom sheet with Apple, Google, GitHub (white), SAML and Email (dark). The "Idea to app, fast." hero with **underlined example words** in the prompt.

33. **Stripe iOS** (see 13), **Mercury iOS** (see 11), **Linear iOS** (see 2).

34. **Sequoia (benefits) web sign-in, from Duolingo's employer portal:** "Verify your identity", MFA choice radios (Phone, Email, Authenticator App), then "Phone Number xxx-xxx-0243? [Call Me] [Send Code]". **D:** masked destination wording.

### C. Known from source code or docs only (page blocked)

35. **Lichess** (lila `AuthUi.scala`):
    - username-or-email with `autocomplete="username"` and autofocus, plus a clear button;
    - password `current-password`, with the reset link right under it;
    - a native **"Remember me"** checkbox;
    - a **hidden 2FA block** with `inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}"` and "Invalid code.", which shows only when the server asks;
    - a hidden Turnstile;
    - "Sign in", then "or", then an outlined **"Log in by email"** (magic link).

    It shows **how a two-factor step appears in place, in the same form**. It is open source (AGPL), so the pattern is a reference only, not code to copy.
36. **Cursor:** runs on WorkOS AuthKit (WorkOS testimonial). It moved sign-in to accounts.x.ai around 2026-10-30 (Cursor help, x.ai docs).
37. **OpenAI / ChatGPT:** email-first ("Email address" then Continue), plus Google, Microsoft, Apple and phone. Your method is tied to how you signed up (OpenAI help). The live page was blocked.
38. **Arc:** a counter-example. deceptive.design documents its pushy "make an account" step, and new accounts closed on 2026-10-22.
39. **MasterClass / Brilliant:** only third-party style summaries (pure-black cinema serif; Brilliant's coral on near-black). No sign-in-page source could be checked.

### What the best ones share (the pattern behind "premium")

1. **No card, or one quiet surface.** Vercel, Linear, Resend and Ramp have no card. Clerk, Stripe and Claude Console have one soft card. None stack decorations.
2. **One coloured or filled thing.**
   - Linear: only Google is coloured.
   - Ramp: only Continue.
   - Vercel: only "Continue with Email" is inverse.
   - Claude Console: only the black button.
3. **Email-first, password later or optional.**
   - Email first: Vercel, Notion, Apple, FT, Guardian, Ramp, WorkOS, Raycast and OpenAI.
   - Still a two-field form: GitHub, Supabase, Mercury and Figma.
4. **A passkey is a plain row or link.** Vercel, Linear, Stripe, Mercury, Notion and GitHub all do this. Nobody makes it a hero on the sign-in page; Google's docs say passkey creation prompts are where a "hero" belongs.
5. **The atmosphere is one still thing:**
   - Resend: monochrome silk;
   - Superhuman: one photograph;
   - Cal.com: the product's own world map;
   - Claude Console: a dotted grid and a serif headline;
   - FT: paper colour.
   Nothing moves. The best atmosphere *is the product's own idea* (Cal.com).
6. **A serif voice = editorial premium:** Claude Console, Superhuman, FT, Guardian and Daylight. A sans voice = tool premium: Vercel, Linear and Resend.
7. **Small type.** Titles are 15–26 px on Linear, Vercel and Resend. Nobody uses a 40 px "Welcome back".
8. **Education sites are the worst in class** (Khan, Coursera, Duolingo, Kaggle, Hugging Face): illustrations, mascots, many providers, cookie modals. That is the gap NexoraGuru can own.

---

## 2. Best-practice details (with the primary source for each)

### 2.1 Google and GitHub buttons: brand rules (and a correction to file 07)

**Google** (developers.google.com/identity/branding-guidelines):
- **Labels:** only "Sign in with Google", "Sign up with Google" or "Continue with Google". Localising them is allowed, so "Google से जारी रखें" is fine on Hindi pages.
- **Themes** (font Google Sans Medium 14/20):

  | Theme | Fill | Stroke | Text |
  |---|---|---|---|
  | Light | `#FFFFFF` | 1 px `#747775` inside | `#1F1F1F` |
  | Dark | `#131314` | 1 px `#8E918F` inside | `#E3E3E3` |
  | Neutral | `#F2F2F2` | none | `#1F1F1F` |

- **Padding:** 12 px left of the logo, 10 px right of it, 12 px right of the text. Shapes: rectangular or pill.
- **The G must be the standard full-colour logo.** "Using monochrome versions of the Google 'G'" is **not allowed**. Neither is the icon alone without a boundary and text, or "Google" by itself as the label.
- The button must be "at least as prominent as other third-party sign-in options", with similar size and weight.
- **⚠ Correction:** file 07 recommended "monochrome glyphs" for both buttons. That breaks Google's rules. The full-colour G is the one permitted spot of colour beside the brand's own accent. Make it small (18 px) and keep the button itself neutral; that is how Vercel, Resend, Figma and Clerk do it.
- **Mapping to the Ink tokens.** Our dark page `#0B0B0A` is close to Google's dark `#131314`. Use Google's own dark fill and stroke values, or the Neutral theme (no stroke) on the light page. Neutral fits "boxes are solid, never outlined" best: a `#F2F2F2` filled well, which is close to our light surface-2 `#F2F0EB`.
- **Font:** Google wants Google Sans on the button. A rendered HTML button may use our face, but strict compliance is easiest with Google's SDK button. Flag this to the owner: the SDK button is an iframe and looks slightly foreign. Most premium sites (Vercel, Resend, Linear) render their own button with the colour G and the exact label.

**GitHub** (brand.github.com/foundations/logo):
- The Invertocat appears "only in white, black, or in few cases grey or green".
- No shadows, gradients or effects.
- Use it "less prominently than your own company or product logo".
- So the GitHub glyph is monochrome (ink colour), the same size as the G.

### 2.2 Order and layout

- **web.dev sign-in best practices:**
  - labels above fields, never placeholders as labels;
  - a separate `<form>` per task;
  - consider a two-step flow (email, then password) **in one form**;
  - don't ask twice for email or password;
  - make "Forgot password" obvious;
  - phone: about 15 px padding and about 20 px text in fields (desktop 16 px);
  - a finger's width between inputs;
  - check that the keyboard does not cover the button.
- **Recommended order:**
  1. Google and GitHub (equal, side by side on desktop, stacked under about 400 px);
  2. a hairline "or";
  3. the account field;
  4. Continue (the one ink button);
  5. quiet links.

  NexoraGuru's audience (Indian students) mostly signs in with Google, so providers come first, as on Linear, Resend and Railway. One provider must not be bigger than the other (Google parity rule).

### 2.3 Fields, autocomplete and password managers

| Field | Markup (web.dev, MDN) |
|---|---|
| Account (username or email) | `<input id="username" name="username" autocomplete="username webauthn" autocapitalize="none" spellcheck="false" required>`. Keep `username` first, then `webauthn` (web.dev passkey autofill). Our field accepts a handle *or* an email, so use `type="text"`, not `type="email"`. |
| Password, sign-in | `type="password" id="current-password" autocomplete="current-password"` |
| Password, sign-up and reset | `id="new-password" autocomplete="new-password"`. Add Apple's `passwordrules="minlength: 8; maxlength: 200;"` so Safari and iCloud Keychain generate an accepted password (Apple developer docs; the page text was not retrievable, so check the syntax in Safari). |
| Email (sign-up) | `type="email" autocomplete="email"` |
| Code (2FA or email code) | one `<input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}" maxlength="6">` (web.dev SMS OTP form; Lichess does exactly this) |

- Keep `name`/`id` stable, and **different between the sign-in and sign-up forms** (web.dev).
- **Two-step email.** On the password step, keep a hidden or read-only `username` input holding the value, so password managers save the pair (web.dev).
- **After success,** navigate or `history.replaceState` and remove the form, so managers offer to save (web.dev).
- **Paste must work** in every field: account, password and code. WCAG 2.2 SC 3.3.8 (AA) fails a login that blocks paste or autofill, or needs a code typed by hand. OWASP: "Allow users to paste into the username, password, and MFA fields."

### 2.4 Passkeys (free; adds "current" without adding clutter)

- **Conditional UI:**
  - `autocomplete="username webauthn"` on the account field.
  - On load, if `PublicKeyCredential.getClientCapabilities()` reports `conditionalGet`, call `navigator.credentials.get({ publicKey, signal, mediation: 'conditional' })`.
  - It shows passkeys in the same autofill list as passwords. Choosing a password just continues the password flow (web.dev passkey-form-autofill).
  - Use an `AbortController`, and abort before any explicit passkey button call.
  - Handle `NotAllowedError` and `AbortError` silently.
  - On a 404 for an unknown credential, call `PublicKeyCredential.signalUnknownCredential`.
- **Automatic upgrade:** right after a password sign-in, call `navigator.credentials.create({ publicKey, mediation: 'conditional' })`. The browser makes a passkey quietly and notifies only on success. Ignore `InvalidStateError`, `NotAllowedError` and `AbortError` (Chrome "conditional create"). It works in Safari on macOS, all iOS browsers, and Chrome on desktop and Android.
- **Explicit entry:** a quiet text row "Sign in with a passkey", with the passkey icon, under the form (GitHub and Mercury style). Google's passkey UX docs: use the FIDO passkey icon on passkey buttons and links, onboarding prompts and the settings list. The colour may follow the interface. The FIDO icon is a trademark obtained through a form (fidoalliance.org/get-the-passkey-icon). Its free use is permitted for relying parties, but the owner should request it. Otherwise use a neutral "key" glyph.
- **Don't add a second factor after a passkey sign-in** (web.dev).
- **Settings → Security:** one card per passkey: icon, where it was created, created and last-used dates, remove (Google passkey UX).
- **Library:** SimpleWebAuthn (`@simplewebauthn/server` and `/browser`), MIT, with `startAuthentication({ optionsJSON, useBrowserAutofill: true })`. Pin the version: the API changed between v5 and v11+.

### 2.5 Codes, magic links and 2FA

- **Code input design.** One real `<input>` (web.dev). If shown as six cells, use `input-otp` (MIT, shadcn's Input OTP builds on it). It renders one invisible real input under the drawn slots, so paste and autofill still work. Use `maxLength={6}`, `pattern={REGEXP_ONLY_DIGITS}` and `aria-invalid` for errors.
- **Cell look (Ink):** six 44×52 px filled wells (surface-2), radius 8, Commit Mono 22 px tabular, with a 3 + 3 group and a thin en-dash between. The active cell gets a 1.5 px sindoor underline and a fake caret. No outlines.
- **Email scanners eat magic links** (Supabase and Auth0 reports; Stytch; Laravel package):
  - The link's GET page must be **inert**: it shows "Continue as @name" and only a POST spends the token.
  - Always send a **6-digit code in the same email**, for the other-device case.
  - **Apply the same rule to `/reset/<token>`:** the GET must not spend the token; the form POST does. (Today the page asks for the new password first, so it is likely already safe. Verify it in `src/routes/auth.js`.)
- **2FA (does not exist yet; design the slot now).** Lichess's pattern: the same form, with the code field revealed in place after the password is accepted.
  - Copy: "Enter the 6-digit code from your authenticator app". Then "Use a recovery code instead" and "Use a passkey instead".
  - Stripe shows the factor as a choice card when there is more than one; Sequoia masks the destination ("xxx-xxx-0243").

### 2.6 Show password, caps lock, errors, rate limits

- **Show password:**
  - a `<button type="button">` inside the field, with an eye icon (Lucide `Eye`/`EyeOff` at 1.5 stroke) and a **text tooltip**;
  - `aria-label="Show password"` / "Hide password", and `aria-pressed`;
  - web.dev: warn that it shows plain text; WCAG 3.3.8 recommends it.
- **Caps lock.** `event.getModifierState('CapsLock')` on keydown/keyup (MDN). It can only be read during a key event, so show the hint after the first key. Copy: "Caps Lock is on" in text-2, under the field, with no icon colour. (This already exists; keep it.)
- **Errors** (OWASP):
  - One generic sign-in failure: "That username or password didn't match." Never "no such user".
  - Reset: "If an account matches, we've sent a link to its email." (Already true of the site.)
  - **Linear's phone flow breaks this** ("Account doesn't exist"). Don't copy it.
  - Show errors **inline under the field** (`aria-describedby`, `aria-invalid`), never as toasts, and move focus to the first error.
- **Rate limits** (OWASP):
  - Count failures per account as well as per IP; use exponential back-off; don't let lockout become a denial of service against someone else.
  - UI copy: "Too many tries. Wait 2 minutes, or reset your password." Show a **live countdown in Commit Mono** ("1:42"); the button stays disabled with the time in its label.
  - The current server message uses an em dash; the copy rule is plain sentences.
- **Password length** (a product decision, not UI):
  - OWASP: under 8 is weak with MFA, under **15** weak without MFA; allow at least 64.
  - NIST SP 800-63B-4 (final, July 2025): no composition rules, spaces allowed, a blocklist of breached or common passwords, throttling as "the primary defence". The 15/8 figures are quoted from §3.1.1.2 by secondary sources; check the PDF.
  - The site's minimum is **6**. Recommend **8 now, plus a breached-password check** (the free k-anonymity Pwned Passwords range API; I did not research its terms here, so check them).
  - Show the rule as text ("8 or more characters. A short sentence works well."), never a coloured strength bar (file 07 agrees).

### 2.7 "Remember this device" and security cues that read as premium

- **Remember this device.**
  - Stripe uses "Remember me on this device" (checked); Lichess uses "Remember me".
  - The site already has a better version: the **remembered account row** ("Continue as Asha · used on this device", with Forget).
  - Add Clerk's "**Last used**" tag on the provider used last (Google or GitHub). It is a tiny text-2 label inside the button's right edge, not a coloured badge.
  - Make "Stay signed in" a checkbox **only on shared-computer risk**: default on, and the copy "Stay signed in on this computer" with the helper "Turn off on a shared or lab computer". Indian students often use college labs and cyber cafés; this is a real need.
- **Security cues.** Premium sites say little, and say it precisely:
  - Mercury: one line under the passkey.
  - Apple: the privacy icon and paragraph.
  - Clerk: "Secured by".

  For NexoraGuru, one line at the foot in text-3: "Passwords are stored hashed. Reset links work once and expire in 30 minutes." This replaces "Passwords are hashed; links work once", which reads cryptic. After a sign-in from a new device, a quiet notice in the app; an email is optional (Brevo/Resend free tiers).
- **Private mode.** Say it as a fact, not an error: "NexoraGuru is open to invited members right now." Include a mailto/contact line if one exists. Never hide the form.

### 2.8 The desktop-app hand-off screens

The pattern (RFC 8252; WorkOS on Electron deep links; Plane issue #9535 on a handoff fallback; Plaid app2app):
- the app opens the system browser;
- the browser comes back to the app with a short-lived one-time code (already done);
- the browser page then says what happened and what to do next.

Rules for the screens:

1. **In the app window, while it waits:** "Continue in your browser". One line: "We opened NexoraGuru's sign-in in your browser. Finish there and come back." Then "Open the browser again" (secondary) and "Cancel". A **still** mark. A dot that "breathes" would break "nothing moves", so use a small Commit Mono timer "1:59" counting down the pass's 2 minutes instead. It is information, not decoration.
2. **Browser tab after success** (served by the app's bridge on 127.0.0.1, `desktop/src-tauri/src/bridge.rs`):
   - Title "You're signed in to the app."
   - Lead "You can close this tab and go back to NexoraGuru."
   - Show which account ("as @name").
   - Offer **no** button that opens a site session: the browser itself is not signed in, by design. Say so: "This browser isn't signed in."
   - Try `window.close()` after 3 s, and keep the text if the browser refuses.
3. **Failure or expired** ("This sign-in link has expired"):
   - Lead: "Links to the app work once, for two minutes."
   - One button: "Start again in the app" (`nexoraguru://` if registered; otherwise just the instruction).
4. **The same shell** as the sign-in page, so the hand-off feels like one product (WorkOS: one look across every auth page).

### 2.9 Accessibility, phone, modes, motion

- **WCAG 2.2:**
  - 3.3.8: paste, autofill, passkey, and no cognitive test (a hidden Turnstile is fine; a visible puzzle needs an alternative);
  - 2.4.11: focus not obscured, especially by the phone keyboard;
  - 2.5.8: targets of at least 24 px (we use 44–48 px).
- **Focus ring:** a 2 px sindoor ring with a 2 px offset, ≥ 3:1 against both pages (sindoor 6.06 on the dark page, 5.45 on the light page, file 01).
- **Phone:**
  - one column, 16 px gutters, fields 52 px tall with 17–18 px text (≥ 16 px stops iOS zooming; web.dev suggests ~20 px);
  - the primary button stays above the keyboard: `100dvh` layout and `scroll-padding-bottom`;
  - providers stack below 400 px.
- **Modes:** only Light and Dark (owner). The toggle stays top right, as two words, no icons needed.
- **Motion:** every state change is ≤ 200 ms opacity and height with no spring or bounce. View Transitions (same-document) are Baseline since Firefox 144, Oct 2025, so `document.startViewTransition` can cross-fade the "email → password" step natively. Everything is instant under `prefers-reduced-motion`.

---

## 3. Three unique concepts for NexoraGuru

**Shared foundation (all three).** "Ink" tokens from file 01:

| Token | Dark | Light |
|---|---|---|
| page | `#0B0B0A` | `#FAF9F6` |
| surface-1 | `#141413` | `#FFFFFF` |
| surface-2 (wells) | `#1C1C1A` | `#F2F0EB` |
| hairline | `#2B2B28` | `#E5E2DA` |
| control edge | `#6B6963` | `#8F8C84` |
| text | `#EEEDE9` | `#141412` |
| text-2 | `#A9A79F` | `#57554F` |
| text-3 | `#8F8D86` | `#6E6B64` |
| sindoor | `#EF6145` | `#B83A1E` |
| error | `#F07A6A` | `#B42318` |
| ink button | `#EEEDE9` fill, `#0B0B0A` text | `#141412` fill, `#FAF9F6` text |

- **Faces:** Newsreader (display, OFL), Inter with `cv05 cv11 ss03` (UI), Commit Mono (numbers and code). Hindi: Tiro Devanagari Hindi and IBM Plex Sans Devanagari.
- **The one ink button** per screen (marketing rule in AGENTS.md); the Google G in its own colours; GitHub in ink.
- **Remove** the box material, grid, ticks, screenshot panel, spring segmented control and tile behind the mark.
- **One form for sign-in and sign-up**, decided by the account field (Guardian, Raycast). The current tabs go; "Create an account" becomes a text link that swaps the title.

### Concept A: "The signature" (one line of ink, written once, then still)

**Idea.** The mark is one line of ink. On the sign-in page that line is literally the pen that signs you in. On load, the N-G mark writes itself once, about 48 px high, top left of the form column. The pen does not lift: the line leaves the G's tail and runs **right, then down**, and becomes the **underline of the account field** (the "ledger line" field style the site already uses for search, `styles/search.css`). It stops; the sindoor full stop waits, not yet placed. When you sign in successfully, the stop is placed at the end of the line: *signed.* Then the page goes on. Every field is a ledger line, not a box: a hairline that thickens to ink on focus. This is the "solid, not outlined" spirit (no box edges at all).

**Desktop (≥ 1024 px):**
- **Grid:** 12 columns, 1200 max, 64 px outer margins.
- **Left, cols 2–6 (≈ 400 px):** the form column, starting 18 vh from the top.
  1. The mark (48 px), drawn.
  2. 40 px gap.
  3. Title, Newsreader 400, 40/46, −0.015em: "Welcome back." The full stop is the sindoor dot, the same as in the mark; it is the only colour on the page.
  4. Lead, Inter 15/24, text-2: "Sign in to pick up where you stopped."
  5. 32 px gap.
  6. Providers: two equal buttons, 44 px high, surface-2 fill, radius 8, Inter 500 14. "Continue with Google" (colour G, 18 px) and "Continue with GitHub" (ink glyph). A "Last used" tag in text-3, 12 px, at the right inside the button.
  7. An "or" row: hairline, the word "or" in text-3 13, hairline.
  8. Account field:
     - Label "Username or email" above, Inter 500 13, text-2.
     - The field is 48 px with no fill and no box. Only a **1 px control-edge line** under it (this line *is* the continuation of the mark's stroke). Text Inter 17.
     - Focus: the line becomes 1.5 px text colour, drawn left to right in 180 ms. No ring, because the line is the focus cue; it reaches 3:1 via text colour. Add a `:focus-visible` outline for keyboard users only: 2 px sindoor, 4 px offset.
  9. The ink button, full width, 48 px, radius 8, "Continue".
  10. Text links in a single 13 px line: "Forgot password? · Sign in with a passkey · Create an account".
- **Right, cols 8–12:** **empty paper**, with one thing near the bottom right: a colophon in text-3, Commit Mono 12:
  ```
  NexoraGuru — computer science, drawn one line at a time.
  3,987 GATE questions · 54 papers · 1991–2026
  ```
  (Numbers from AGENTS.md; re-check before shipping.) Above the colophon, quietly, the "Get the app" link: "Get the app for Mac · Windows" as text links, the visitor's OS first.
- **Top:** the wordmark "NexoraGuru" (Inter 600 15) top left, as a link home; "Light · Dark" as two text options top right. The current one underlined with a short ink line ending in the dot: the nav motif from file 01.
- **Footer:** one text-3 line: "Passwords are stored hashed. Reset links work once and expire in 30 minutes. · Terms · Privacy".

**Phone (360–430 px):**
- 16 px gutters (24 px at ≥ 390).
- The mark at 40 px, 32 px from the top.
- Title 32/38.
- Providers stacked, each 48 px.
- Field text 17 px, field height 52 px; ink button 52 px.
- The colophon and app links are hidden (no app on phones). The footer text is two lines.
- The account field gets `autofocus` only on desktop, so the phone keyboard does not open on top of the providers.

**States (one column, in place):**

| State | Title | What changes |
|---|---|---|
| Empty | "Welcome back." | As above. A remembered account replaces the providers block with one row: avatar 32, "Continue as Asha", "@asha · this computer", and "Not you?" (text link: forget). Below it: "Use another account". |
| Typing | — | The field underline is ink. If it looks like an email the button says "Continue"; if it is a handle, also "Continue". The password step comes after. Caps-lock hint under the password field. |
| Password step | "Welcome back, Asha." (or the handle) | The account becomes a read-only line, "@asha · Change", plus a hidden `username` input. The password field slides in under it (200 ms fade and height). Show/hide eye. "Forgot password?" sits on the label row. Button: "Sign in". The passkey autofill offer appears on the account field before this step, through the browser. |
| Loading | — | The button keeps its width. The label changes to "Signing in" and a **Commit Mono ellipsis** fills in one character at a time (or stays static under reduced motion). No spinner. Fields are read-only. |
| Error | — | Text under the field in the error colour, Inter 14, starting with "!" set in the text (no icon): "That username or password didn't match. Try again or reset your password." The underline turns the error colour. Focus returns to the password, which is selected. |
| Rate-limited | — | "Too many tries from here. Try again in 1:42." The countdown is Commit Mono, live, with `aria-live="polite"` every 15 s. The button is disabled and reads "Wait 1:42". The "Forgot password?" link is promoted. |
| 2FA / code (future) | "One more step." | The password row collapses to "Password ✓". A code field appears: six cells, Commit Mono 22, and the line "Enter the 6-digit code from your authenticator app." Links: "Use a recovery code", "Use a passkey". Auto-submit on the 6th digit. |
| Email code or magic link (optional future) | "Check your email." | "We sent a link and a 6-digit code to a•••@example.com." The code field and "Resend in 0:45" (Commit Mono). The link page is inert: "Continue as @name" and one ink button. |
| Success | — | The sindoor full stop **is placed** at the end of the field line: a 6 px dot, a 160 ms scale from 0.6 to 1 with an opacity fade. Then a ~250 ms cross-fade to the app. Reduced motion: the dot simply appears. |
| Sign-up | "Make an account." | Same column. Fields: Username (with a live availability note in text-2: "@asha is free" or "taken, try @asha_cs"), Email, Password ("8 or more characters. A short sentence works well."). Button: "Create account". Lead: "Free, no card. One account for every lesson, problem and paper." (Existing copy, true.) |
| OAuth pending | "Almost there." | "Connected with Google. Choose your username." One field and "Finish". |
| Forgot | "Reset your password." | Field "Username or email" and the button "Send reset link". After sending: "If an account matches, we've sent a link to its email. It works once, for 30 minutes." With email off (site setting): "Email isn't set up on this site yet. Ask a staff member for a reset link." (Existing truth.) |
| Reset (`/reset/<token>`) | "Choose a new password." | "For @asha. Your other devices will be signed out." New password with the rule as text; "Save password". Success: "Password changed. You're signed in, and other devices were signed out." The ink button "Continue". |
| Expired link | "This link has expired." | "Reset links work once and for 30 minutes. Ask for a new one." The ink button "Send a new link", which pre-fills the account if known. |
| Private mode | "Welcome back." | The lead becomes "NexoraGuru is open to invited members right now." The sign-up link becomes "Have an invite? Create your account". Nothing else is hidden. |
| Invite-only sign-up | "Make an account." | "Sign-ups are by invitation. Use the name or email you were invited with." |
| Desktop app waiting (in app) | "Continue in your browser." | See §2.8. Commit Mono "1:59". "Open the browser again" and "Cancel". |
| Desktop browser tab | "You're signed in to the app." | "As @asha. You can close this tab. This browser isn't signed in." The dot is placed, as on success. |

**Motion spec (needs the owner's explicit OK; AGENTS.md says nothing moves on sign-in):**

1. **The signature**, once per browser session (sessionStorage flag):
   - Draw `MARK_N` then `MARK_G` with `pathLength="1"` and stroke-dashoffset 1 → 0. Then the connector path from the G's tail to the field underline's start.
   - Total 1100 ms: N 0–380 ms, G 380–820 ms, connector 820–1100 ms.
   - Easing `cubic-bezier(.65,0,.35,1)` (in-out, like a pen); stroke 1.5 px in the text colour.
   - The form is fully usable from 0 ms: the field is not disabled during the drawing, and the drawing runs behind it.
   - After that, nothing moves.
2. **Focus underline:** 180 ms `scaleX` from the left, `ease-out`.
3. **Step change** (account → password, sign-in → sign-up): a View Transition cross-fade of 160 ms. The title's text cross-fades; there is no sliding.
4. **Success dot:** 160 ms.
5. **`prefers-reduced-motion: reduce`:**
   - the mark and connector are fully drawn at first paint;
   - the focus line appears instantly;
   - steps swap with no fade;
   - the dot appears.
6. **Never:** springs, parallax, pointer-following, shimmer, looping effects.

The boot screen in `client/index.html` already writes the mark in plain CSS, so the visual language exists.

**Why it is unique:** no other sign-in page is *drawn by its own logo*. It makes the brand's one idea (one unbroken line ending in a full stop) mean "you are signing your name". It is also the most minimal of the three: a column of text on paper.

### Concept B: "The notebook page" (a real figure from a lesson)

**Idea.** The page is a page from the NexoraGuru textbook. A ruled margin line on the left (1 px, sindoor at 35% alpha in light, hairline in dark, placed like an exercise book's red margin). The form is set like the answer space under an exercise. Opposite it is one **real figure** from a lesson, with a figure caption: the product's own idea as the atmosphere, like Cal.com's world map.

**Desktop:**
- Two columns, 5/7.
- **Left (form), on the page colour:**
  - A small-caps-free running head at the top in text-3, Commit Mono 12: "NexoraGuru · Sign in · p. 1". (Mono for page furniture only.)
  - Title in Newsreader 44/50: "Welcome back." Form as in A, but fields are **filled wells** (surface-2, radius 8, 48 px), Claude Console and Figma style.
- **Right (the figure), on surface-1, full height:**
  - A still frame of a real Nexora Motion animation at ~560 px wide, e.g. the binary-search frame "low = 4, mid = 6, high = 8".
  - Rendered by the motion library in ink with one sindoor highlight on the active cell: the step dot. Light and dark variants, exported like `client/public/landing/*.webp` (`scripts/landing/capture.cjs`).
  - Under it, a caption in Newsreader italic 15 and Commit Mono 12: "*Fig. 1 — Binary search, step 4 of 9.* The middle element is too small, so the search keeps the right half."
  - A footnote link "Open this lesson →", which goes to the public lesson if it is public.
  - The figure changes by day of the week (seven real frames: a binary search, BFS, round-robin scheduling, a heap insert, a Karnaugh map, a TCP handshake, a page-table walk), but never animates.

**Phone:** the figure becomes a 200 px tall band at the top (cropped to the active region), with the caption under it. Then the form. The margin rule becomes a 1 px rule above the title.

**States:** the same as A (same copy). Differences:
- **Error:** the well gets an error-colour inset bottom edge of 2 px (inset `box-shadow`, which keeps the "no outline" rule) and the message below.
- **Success:** the figure's active-cell dot "moves on": the caption changes to "step 5 of 9", a pun on progress. Instant under reduced motion.
- **Expired link:** the figure is a "timeout" frame (a timer at 0 in a scheduling diagram), captioned honestly.
- **Desktop hand-off tab:** the same page, with the figure replaced by a plain line diagram "browser → app" drawn with the Motion library's arrows (an explanatory figure, which AGENTS.md allows).

**Motion:** none. Fully satisfies the current rule. Steps cross-fade at 160 ms (instant under reduced motion).

**Risk:**
- The figure must always be true and current. Captures need retaking when lessons change: the existing script pattern handles this.
- It is closer to the "diagram on every page" feeling the owner said he does *not* want ("no diagram type on every page"). One captioned figure is editorial, but it is the riskiest with this owner.

### Concept C: "The still frame" (full-bleed, Resend-like, but ours)

**Idea.** Resend's power comes from one huge monochrome image. Ours would be a **full-bleed, out-of-focus, black-and-white macro of a real animation frame**: the array cells and pointer arrows enlarged 6×, blurred (`filter: blur(24px)` baked into the image, not live), at 18% contrast. The page is atmospheric, not explanatory. The form floats on a single solid surface.

**Desktop:**
- The image covers the page (`object-fit: cover`), WebP AVIF ≤ 120 KB, with light and dark versions.
- A centred surface-1 panel, 440 px wide, radius 16, padding 40.
- Shadow: in light, `0 1px 2px rgb(20 20 18 / .06), 0 12px 40px rgb(20 20 18 / .10)`; in dark, no shadow, only the lighter step and a 1 px inner top highlight.
- Inside: the mark (32 px, still), the title in Newsreader 34/40 "Welcome back.", then providers, "or", fields as wells, and the ink button.
- A **panel footer band** in surface-2 (Clerk and Stripe pattern): "New here? Create an account".
- Bottom left of the page, in text-3 over the image: "Behind this page: a frame from *Binary search*, step 4."

**Phone:** the image shrinks to the top 28% of the screen. The panel becomes the page (no radius, no shadow) and starts at 24% with a 16 px rounded top edge.

**States:** the same copy as A.
- **Success:** the image very slowly sharpens (blur 24 → 0 over 600 ms) before redirect. Reduced motion: a straight cut.
- **Errors:** inline, as in B.

**Motion:** only the success sharpen (optional). Otherwise still.

**Risk:**
- The most "marketing-premium" and the least *ours*: a blurred image reads like many AI-startup pages.
- It is the heaviest page to load.
- The panel-on-image layout is a known template (the Aceternity "Premium Auth Split", Stripe).

---

## 4. Recommendation: Concept A, "The signature", borrowing one piece of B

**Choose A.** On wide screens (≥ 1280 px) only, B's **single captioned figure** may sit low in the right column above the colophon, at small size (≤ 360 px, no frame), *if* the owner wants something there. The default is empty paper.

Why:

1. **It is the brand, literally.** File 01 chose "Ink" because the mark is one line ending in a full stop. A makes that line the field's underline and the stop the moment of success. No other site can have this page, because no other site has this mark. "Unique, exclusive to my website, not a plain one" is met by identity, not by decoration.
2. **It follows what the best pages share** (§1): no card, one ink button, small calm type, one colour (the stop), providers first, email/handle-first, passkey as a quiet row. It sits with Vercel, Linear, Ramp and Claude Console, and is the opposite of the education-site clutter (Khan, Coursera, Duolingo).
3. **It lasts.** The "next 30 years" test: hairlines, a serif and one dot do not date. Gradients (Stripe), photos (Superhuman), blurred images (C) and illustration (Khan) do.
4. **It fits every rule in AGENTS.md except one,** and asks permission for that one:
   - Kept: no gradients, glows or tilt; one primary button; Light and Dark only; the full-colour Google G; reduced motion.
   - The exception: a **single 1.1 s write-on of the mark, once per session**. The site's own boot screen and `LogoMark interactive` already write the mark, so this is the same gesture in one more place.
   - If the owner refuses: A works fully still (the drawn state). The line from the mark to the field still reads as one stroke.
5. **It costs the least to build and to keep:**
   - no image pipeline (B's captures, C's photo);
   - the mark paths already exist (`MARK_N`, `MARK_G`, `MARK_DOT` in `components/brand/traversal.ts`);
   - the ledger-line field already exists (`styles/search.css`).
6. **It is phone-first by nature:** one column, nothing to hide.

### Build notes for the third agent (from the research; check against the code first)

**Components:**
- providers: Base UI button;
- account and password: the `components/sc` input, restyled as a ledger line;
- code: shadcn `input-otp` (MIT; check the version and licence at install);
- passkeys: SimpleWebAuthn (MIT, pinned).

Name each source in the PR (AGENTS.md rule).

**Remove:** the side panel with ticks and screenshot (`AuthShell` `.au-show`), the grid background, the tile behind the mark, the spring segmented control, and the box material on the auth card.

**Keep:**
- the remembered account row (make it the first thing);
- the caps-lock hint;
- availability checking;
- the OAuth-pending step;
- all true copy;
- the "Get the app" links, as text (in the colophon on desktop, hidden on phones and inside the app);
- `MotionConfig reducedMotion="user"`.

**Change:**
- One form instead of tabs.
- Email/handle-first with a hidden username on the password step.
- `autocomplete="username webauthn"`.
- Generic error copy.
- A live rate-limit countdown.
- The password minimum to 8 (server + client + tests; owner's call).
- Fix the "65 subjects" vs "69 subject maps" mismatch.

**Hand-off screens:**
- Restyle the app's "Continue in your browser" state and the bridge's tab page (`desktop/src-tauri/src/bridge.rs`) in the same shell. Include the countdown and the "This browser isn't signed in" line.
- Test on the desktop workflow (`.github/workflows/desktop-apps.yml`).

**Checks:**
- axe 0 violations;
- keyboard only (Tab order: providers → account → Continue → links);
- 360 px with no sideways scroll and the button visible above the keyboard;
- both modes;
- reduced motion;
- password managers: 1Password, iCloud Keychain and Chrome save and fill on both steps;
- the passkey autofill offer appears in Chrome and Safari;
- the site crawl (`node scripts/site/crawl.cjs`);
- retake `scripts/landing/capture.cjs` stills if the landing shows the sign-in.

**Update AGENTS.md:** the "Landing and sign-in … Tailark Veil" line, and the "nothing moves on sign-in" rule if the owner approves the write-on.

---

## Sources

**Live pages captured** (screenshots in `<scratch>/web/`)

Sign-in and sign-up pages:
- https://vercel.com/login
- https://linear.app/login
- https://linear.app/signup
- https://resend.com/login
- https://github.com/login
- https://supabase.com/dashboard/sign-in
- https://railway.com/login
- https://www.figma.com/login
- https://www.notion.so/login
- https://dashboard.clerk.com/sign-in
- https://dashboard.workos.com/signin
- https://app.mercury.com/login
- https://app.ramp.com/sign-in
- https://dashboard.stripe.com/login
- https://account.apple.com/sign-in
- https://readwise.io/accounts/login
- https://mail.superhuman.com/
- https://huggingface.co/login
- https://app.cal.com/auth/login
- https://app.dub.co/login
- https://platform.claude.com/login
- https://accounts.ft.com/login
- https://profile.theguardian.com/signin
- https://www.kaggle.com/account/login
- https://www.khanacademy.org/login
- https://www.coursera.org/?authMode=login
- https://www.duolingo.com/
- https://www.are.na/log_in
- https://framer.com/login

Loaded their 404 page:
- https://teenage.engineering/account
- https://daylightcomputer.com/account/login

Blocked by Cloudflare's bot check:
- https://claude.ai/login
- https://authenticator.cursor.sh/
- https://www.perplexity.ai/
- https://lichess.org/login
- https://brilliant.org/account/login/
- https://www.masterclass.com/auth/login
- https://app.revolut.com/start
- https://chatgpt.com/auth/login

**Galleries and phone flows**
- https://design.lazyweb.com/flow/linear/sign-in
- https://design.lazyweb.com/flow/linear/failed-login
- https://design.lazyweb.com/flow/raycast/log-in-with-email
- https://design.lazyweb.com/flow/mercury/sign-in-with-passkey
- https://design.lazyweb.com/flow/stripe-dashboard/sign-in
- https://design.lazyweb.com/flow/granola/sign-in-with-google
- https://design.lazyweb.com/flow/replit/sign-in
- https://design.lazyweb.com/flow/seqouia/sign-in-with-mfa
- https://design.lazyweb.com/flow/category/sign-in
- https://www.saasui.design/signup-login-page-design
- https://mobbin.com/explore/web/screens/login
- https://nicelydone.club/pages/login (403)
- https://pageflows.com/
- https://godly.website/ (redirects to recent.design)
- https://ui.aceternity.com/blocks/login-and-signup-sections/premium-auth-split
- https://uxcam.com/blog/login-screen-examples.md

**Product docs and changelogs**
- https://linear.app/docs/login-methods
- https://linear.app/changelog/2024-05-30-passkeys-a-fast-and-secure-way-to-log-in-to-linear
- https://linear.app/changelog/2020-05-18-login-with-email-magic-links
- https://clerk.com/changelog/2025-09-12-last-used-sign-in
- https://github.com/clerk/javascript/pull/7100
- https://clerk.com/docs/guides/development/custom-flows/authentication/last-authentication-strategy
- https://workos.com/docs/authkit/branding
- https://workos.com/blog/authkit-custom-css
- https://workos.com/blog/introducing-authkit-and-user-management
- https://workos.com/authkit
- https://cursor.com/help/troubleshooting/sign-in-domains
- https://docs.x.ai/x-subscription/sign-in-domains
- https://help.openai.com/en/articles/6613629-why-can-t-i-log-in-to-openai-api-platform
- https://resources.arc.net/hc/en-us/articles/19401542261911-Basic-Account-Details
- https://deceptive.design/articles/arc-browsers-pushy-account-requirements
- https://raw.githubusercontent.com/lichess-org/lila/master/modules/web/src/main/ui/AuthUi.scala
- https://www.webdesignhot.com/design.md/claude-ai/ (third-party, approximate)
- https://www.webdesignhot.com/design.md/masterclass/ (third-party, approximate)
- https://www.webdesignhot.com/design.md/brilliant-org/ (third-party, approximate)
- https://raycast.com/press

**Standards and best practice**
- https://developers.google.com/identity/branding-guidelines
- https://developers.google.com/identity/gsi/web/guides/personalized-button
- https://developers.google.com/identity/gsi/web/guides/fedcm-migration
- https://brand.github.com/foundations/logo
- https://web.dev/articles/sign-in-form-best-practices
- https://web.dev/articles/passkey-form-autofill
- https://developer.chrome.com/docs/identity/webauthn-conditional-create
- https://developer.chrome.com/docs/identity/webauthn-conditional-ui
- https://developers.google.com/identity/passkeys/ux/user-interface-design
- https://developers.google.com/identity/passkeys/ux/communicating-passkeys
- https://fidoalliance.org/ux-guidelines-for-passkey-creation-and-sign-ins/
- https://fidoalliance.org/get-the-passkey-icon/
- https://fidoalliance.org/design-guidelines
- https://web.dev/articles/sms-otp-form
- https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- https://csrc.nist.gov/pubs/sp/800/63/b/4/final
- https://pages.nist.gov/800-63-4/sp800-63b/passwords
- https://pages.nist.gov/800-63-4/sp800-63b/authenticators
- https://netwrix.com/en/resources/blog/nist-password-guidelines/ (secondary)
- https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/getModifierState
- https://developer.apple.com/documentation/security/customizing-password-autofill-rules
- https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available
- https://developer.chrome.com/blog/view-transitions-in-2025

**Magic links and codes**
- https://github.com/orgs/supabase/discussions/41618
- https://community.auth0.com/t/enrol-in-multifactor-links-are-consumed-by-mail-scanners/204828
- https://stytch.com/products/email-magic-links
- https://laravel-news.com/package/pushery-email-magic-link-for-laravel
- https://www.corbado.com/blog/magic-link-vs-email-otp
- https://ui.shadcn.com/docs/components/base/input-otp
- https://npmjs.com/package/input-otp
- https://simplewebauthn.dev/docs/packages/browser
- https://npmjs.com/package/@simplewebauthn/server

**Desktop hand-off**
- https://datatracker.ietf.org/doc/html/rfc8252
- https://workos.com/blog/electron-deep-links-macos-windows-linux
- https://github.com/makeplane/plane/issues/9535
- https://plaid.com/core-exchange/docs/authentication/app2app/
- https://gist.github.com/gladchinda/4ba30dd5b6b9aa3e1724d688b6b7d867

**Motion technique**
- https://css-tricks.com/?p=254582
- https://motion.dev/docs/svg-animation
- https://www.stefanjudis.com/blog/pathlength-makes-makes-svg-path-animations-easier-to-manage
- https://flaviocopes.com/animated-svg-connection-lines/
- https://www.svgator.com/blog/how-to-create-svg-text-animations/
