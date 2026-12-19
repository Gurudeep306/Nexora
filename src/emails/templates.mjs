// NexoraGuru's emails (docs/redesign/06 A6), built from React Email (MIT) components. They are
// rendered once by scripts/emails/build.mjs into src/emails/rendered/*.html and *.txt, with {{tokens}}
// that src/email.js fills in (escaped), so the server needs no React at run time.
//
// The look: a #F9FAFB page, one white 480px card (white in both modes: email dark mode is unreliable),
// radius 8, the mark, a Newsreader headline (Georgia when the client has no web fonts), Inter text
// in #494D56, one ink button, and a plain footer. Never code or answers in an email.
import { createElement as h } from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Img, Link, Preview, Section, Text } from '@react-email/components'

const INK = '#151922'
const TEXT2 = '#494D56'
const TEXT3 = '#636870'
const HAIR = '#E0E1E4'
const UI = 'Inter, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
const READ = 'Newsreader, Georgia, "Times New Roman", serif'
const CODE = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace'

const s = {
  body: { margin: 0, backgroundColor: '#F9FAFB', fontFamily: UI, color: INK },
  page: { padding: '32px 16px' },
  card: { maxWidth: '480px', margin: '0 auto', backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '40px' },
  h1: { margin: '24px 0 12px', fontFamily: READ, fontWeight: 500, fontSize: '26px', lineHeight: '32px', color: INK },
  p: { margin: '0 0 16px', fontSize: '15px', lineHeight: '24px', color: TEXT2 },
  button: { display: 'inline-block', backgroundColor: INK, color: '#F9FAFB', borderRadius: '8px', padding: '12px 20px', fontSize: '15px', fontWeight: 500, lineHeight: '20px', textDecoration: 'none' },
  small: { margin: '0 0 8px', fontSize: '13px', lineHeight: '20px', color: TEXT3 },
  code: { margin: '0 0 16px', fontFamily: CODE, fontSize: '13px', lineHeight: '20px', color: INK, wordBreak: 'break-all' },
  hr: { borderColor: HAIR, margin: '24px 0' },
  row: { margin: '0 0 8px', fontSize: '15px', lineHeight: '24px', color: INK },
}

function Layout({ preview, children, why }) {
  return h(
    Html,
    { lang: 'en' },
    h(Head, null, h('meta', { name: 'color-scheme', content: 'light only' }), h('meta', { name: 'supported-color-schemes', content: 'light' })),
    h(Preview, null, preview),
    h(
      Body,
      { style: s.body },
      h(
        Section,
        { style: s.page },
        h(
        Container,
        { style: s.card },
        h(Img, { src: '{{base}}/brand/email-mark.png', width: 32, height: 32, alt: 'NexoraGuru' }),
        ...children,
        h(Hr, { style: s.hr }),
        h(Text, { style: s.small }, why),
        h(Text, { style: s.small }, 'NexoraGuru · Made in India'),
        ),
      ),
    ),
  )
}

export function ResetPassword() {
  return h(Layout, {
    preview: 'Choose a new password for @{{username}}',
    why: 'You got this because a reset was asked for @{{username}}. If it wasn’t you, ignore it: your password stays the same.',
    children: [
      h(Heading, { as: 'h1', style: s.h1 }, 'Reset your password'),
      h(Text, { style: s.p }, 'Hi {{username}}, someone asked to reset the password for your account. The link works once, for {{minutes}} minutes.'),
      h(Section, { style: { margin: '8px 0 24px' } }, h(Button, { href: '{{link}}', style: s.button }, 'Choose a new password')),
      h(Text, { style: s.small }, 'Or paste this link:'),
      h(Text, { style: s.code }, h(Link, { href: '{{link}}', style: { color: INK } }, '{{link}}')),
    ],
  })
}

export function TestEmail() {
  return h(Layout, {
    preview: 'Email from NexoraGuru works',
    why: 'You got this because someone with Site settings sent a test from Admin → Site → Email.',
    children: [
      h(Heading, { as: 'h1', style: s.h1 }, 'Email works'),
      h(Text, { style: s.p }, 'This is a test from Admin → Site → Email. Password reset links and daily summaries will arrive like this.'),
      h(Text, { style: s.small }, 'Sent through {{provider}}.'),
    ],
  })
}

export function Digest() {
  return h(Layout, {
    preview: '{{summary}}',
    why: 'You get this because the daily summary is on for @{{username}}. Turn it off in Settings → Notifications.',
    children: [
      h(Heading, { as: 'h1', style: s.h1 }, 'Your day on NexoraGuru'),
      h(Text, { style: s.p }, 'Hi {{username}}, here is what is waiting for you.'),
      // Rows are built by src/email.js from counts it escapes itself.
      h('div', { dangerouslySetInnerHTML: { __html: '{{rows_html}}' } }),
      h(Section, { style: { margin: '16px 0 0' } }, h(Button, { href: '{{link}}', style: s.button }, 'Open NexoraGuru')),
    ],
  })
}


export function ConfirmEmail() {
  return h(Layout, {
    preview: 'Confirm {{email}} for @{{username}}',
    why: 'You got this because @{{username}} asked to use this address. If it wasn’t you, ignore it: nothing changes.',
    children: [
      h(Heading, { as: 'h1', style: s.h1 }, 'Confirm your new email'),
      h(Text, { style: s.p }, 'Hi {{username}}, confirm that NexoraGuru should use {{email}} for your account. The link works once, for {{hours}} hours.'),
      h(Section, { style: { margin: '8px 0 24px' } }, h(Button, { href: '{{link}}', style: s.button }, 'Use this address')),
      h(Text, { style: s.small }, 'Or paste this link:'),
      h(Text, { style: s.code }, h(Link, { href: '{{link}}', style: { color: INK } }, '{{link}}')),
    ],
  })
}

export function EmailChanged() {
  return h(Layout, {
    preview: 'The email on @{{username}} was changed',
    why: 'You got this because this was the email on @{{username}}. It gets no more email from NexoraGuru.',
    children: [
      h(Heading, { as: 'h1', style: s.h1 }, 'Your email was changed'),
      h(Text, { style: s.p }, 'Hi {{username}}, the email on your NexoraGuru account is now {{masked}}. Password reset links go there from now on.'),
      h(Text, { style: s.p }, 'If you didn’t do this, reset your password at once: on the sign-in page choose “Forgot password”, then tell us by replying to this email.'),
      h(Section, { style: { margin: '8px 0 0' } }, h(Button, { href: '{{base}}/auth', style: s.button }, 'Go to sign-in')),
    ],
  })
}

export const TEMPLATES = { ResetPassword, TestEmail, Digest, ConfirmEmail, EmailChanged }
