# Settings: research note (2026-12-19)

Owner's brief: premium, not plain; then "improve the website as much as possible".
Settings was already in Nexora Ink (one page per setting, docs/redesign/06 E0) and
passed axe. What was missing was scanning speed, one real bug, and dead code.

## Sources

- Apple's Settings and Android's Settings list each page as a row with an icon, its
  name and a short line, grouped on a filled surface with an arrow
  (Apple HIG, Lists and tables: https://developer.apple.com/design/human-interface-guidelines/lists-and-tables;
  Material 3 lists: https://m3.material.io/components/lists/guidelines).
- GitHub's and Linear's settings sidebars put a small quiet icon before each page
  name (https://docs.github.com/en/account-and-profile; https://linear.app/docs/account-preferences),
  the pattern used for wide screens here. Icons are Lucide (ISC), already in the site.

## What changed

| Part | Before | Now |
|---|---|---|
| Wide-screen menu | names only | a quiet icon tile per page (Danger zone's in the error colour); the menu is 224 px so no name wraps |
| Phone list | a plain text list | grouped rows on a filled surface: icon, name, the page's one line, an arrow (60 px rows) |
| Profile → Picture | showed initials ("VO") when the picture came from the set | the picture people actually see (`personPicture`: uploaded photo, else the chosen set picture) |
| Choosing a picture | only "Upload a photo" | "Choose a picture" opens the site's set (`AvatarPicker`) right there; a pick saves at once with Undo |
| Old one-page Settings | `pages/SettingsPage.tsx` and seven old account forms, unreachable since the look flipped | deleted (8 files, `settings-book.css`); `?tab=look` goes straight to Appearance |

Checked: every Settings page at 1440 dark and 390 light, axe 0, no sideways scroll, no
console errors; choosing a picture changed `set:rohan` to `set:nikhil` and the sidebar
picture with it. Guard: `tests/settings-polish.test.js`.
