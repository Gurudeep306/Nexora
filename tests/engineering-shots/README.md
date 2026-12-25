# Approved pictures of Engineering lessons

The lesson runner (`scripts/engineering/e2e/lesson-run.mjs`, phase P10)
photographs the stage of every lesson step that has a scene, in three set-ups
(`light` and `dark` at 1280 px, `phone` at 360 px), and compares each picture
with the approved one here:

    tests/engineering-shots/<source>/<lesson>/<set-up>/<step>.png

`<source>` is `course` or `fixture` (the lesson broken on purpose is compared
with the fixture's pictures). A picture differs when more than 0.1% of its
pixels changed, or its size changed by more than one pixel (one pixel is
rounding: text above the stage decides where on a pixel it starts).

Pictures compare only when taken by the same browser and fonts, so they are
taken in CI, in the pinned Playwright image (the job "Engineering lessons in
a browser"). To approve a new or changed picture:

1. Open the pull request's CI run and download the `engineering-pictures`
   artifact.
2. Look at each picture (and each `.diff.png`, where red marks what moved).
3. Copy the pictures you approve from `lessons/shots/<source>/…` into this
   folder at the same path, and commit them in the same pull request.

Never approve a picture you have not looked at.
