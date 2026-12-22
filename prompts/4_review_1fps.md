# Prompt 4 — Slow-shot review (contact sheet)

```
Render a half-size draft and make a contact sheet with one frame every ten frames, with the frame number on each. Tell me where the image stops following the narration. Keep the timing, move the camera further.
```

```
node render.mjs video <Id> shorts/<name>/review/draft.mp4 --scale 0.5
node tools/sheet.mjs shorts/<name>/review/draft.mp4 shorts/<name>/review/contact.jpg --every 10      (one per second: --every 30)
```
