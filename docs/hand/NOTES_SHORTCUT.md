# The iPad Notes Shortcut

Students can write their working in the iPad's own **Notes** app (native Apple
Pencil, no lag), then send it to NexoraGuru from the share sheet. The pages
land on the question their computer has open.

Apple Notes has no API a website can read, and Safari can't receive shared
files. An Apple **Shortcut** is the free way in: it takes what Notes shares,
turns it into page images and sends each one to NexoraGuru with the student's
personal key.

**Build the Shortcut once (the owner, on an iPad or iPhone, about 10 minutes),
publish its iCloud link, and paste that link in Admin → Site → iPad Notes
shortcut.** After that every member sets it up in two taps.

## How it works

1. Under a question: **Write by hand → iPad Notes**. That question is now
   "waiting" (for 12 hours, or until another question is picked).
2. First time only: the window shows a QR code. The iPad opens
   `/notes-setup`, which has **Copy key** and **Add the shortcut**. When
   Shortcuts asks for the key, the student pastes it.
3. In Notes: write, tap **Share → NexoraGuru**. Each page appears under the
   question on the computer. Pages sent within 5 minutes join one solution.

The server side is `src/routes/hand.js` (`POST /api/hand/notes/page`: one
image per request, `Authorization: Bearer <key>`, answers in one plain
sentence the Shortcut shows). Keys are stored hashed; a new key replaces the
old one; members can disconnect from the same window.

## Build the Shortcut

Open the **Shortcuts** app and tap **+**. Name it **NexoraGuru** (this name is
what students see in the share sheet). Add these actions in order. Action
names can differ a little between iPadOS versions; search for the words in
bold.

1. Tap the **ⓘ** (Details) button → turn on **Show in Share Sheet**. Back in the
   editor, the first block reads *Receive … from Share Sheet*: tap the input
   types and choose **Images**, **PDFs** and **Rich Text**. Set *If there's no
   input* to **Stop and Respond** with the text
   `Share a note from the Notes app.`
2. **Text** — type `PASTE-YOUR-KEY-HERE`. Long-press the action → **Rename** is
   not needed; just remember it is the key.
3. **Set Variable** — name `Key`, value: the **Text** above.
4. **Make PDF** — from **Shortcut Input** (this turns a note, images or a PDF
   into one PDF). Turn **Include Margin** off.
5. **Make Image from PDF Page** — from the **PDF**, **All Pages**.
6. **Repeat with Each** — item in **Images** (from step 5). Inside the repeat:
   1. **Convert Image** — **Repeat Item** to **JPEG**, quality about **80%**,
      **Preserve Metadata** off.
   2. **Get Contents of URL** — URL
      `https://nexoraguru.in/api/hand/notes/page`. Tap **Show More**:
      - Method: **POST**
      - Headers: add `Authorization` with the value `Bearer ` (with the space)
        followed by the **Key** variable.
      - Request Body: **File**, and choose the **Converted Image**.
   3. **Set Variable** — name `Reply`, value: **Contents of URL**.
7. After the repeat: **Show Notification** — **Reply** (for example
   *Page 3 added to GATE CSE 2018 · Q38.*).

### Ask each student for their own key

So nobody's key is inside the shared Shortcut:

1. Tap **ⓘ** → **Setup** (on some versions: **Import Questions**) → **Add
   Question**.
2. Choose the **Text** action from step 2. Question: `Paste your NexoraGuru key
   (from Write by hand → iPad Notes).` Default answer: empty.

Now replace `PASTE-YOUR-KEY-HERE` with your own key to test (get one from the
site: open any question → Write by hand → iPad Notes, scan the code with the
iPad, Copy key).

### Test it

1. On the computer, open a GATE question → Write by hand → **iPad Notes**.
2. On the iPad, write a line in a new note, tap **Share → NexoraGuru**.
3. The notification says *Page 1 added to …* and the computer shows
   *1 page received*.

If NexoraGuru isn't in the note's share sheet, or a handwritten page arrives
blank: in Notes tap **⋯ → Print**, then the share button in the print
preview, and pick NexoraGuru there. That always shares a PDF of the page as it
looks. A full-page screenshot (swipe up from a bottom corner with the Pencil →
**Full Page** → share) works too.

### Publish it

1. Put the placeholder back: the **Text** in step 2 should be
   `PASTE-YOUR-KEY-HERE` again (the import question fills it for each student).
2. In the Shortcuts library, long-press **NexoraGuru** → **Share** → **Copy
   iCloud Link**.
3. On NexoraGuru: **Admin → Site → iPad Notes shortcut**, paste the link,
   **Save**.

Members can now finish setup on their iPads.

## What the answers mean

| The Shortcut shows | Why | What to do |
|---|---|---|
| Page N added to … | It worked | Nothing |
| No question is waiting | Nothing picked on the computer | Write by hand → iPad Notes under the question, share again |
| NexoraGuru doesn't know this key | Wrong key, or set up again since | Set up the iPad again from the same window |
| This isn't a PNG, JPG or WebP image | The Convert Image step is missing | Check step 6.1 |
| This page is too large | A page over 5 MB | Lower the JPEG quality in step 6.1 |
