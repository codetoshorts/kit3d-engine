# Prompt 5 — Measure, don't ask for "better"

```
Don't tell me it looks better — measure it. Face brightness vs the wall behind it (target: face at least 20 % brighter) and the outline width on the head across the shot. Report numbers before and after.
```

Tools:
- `node tools/measure.mjs light <frame.jpg> --box x0,y0,x1,y1 --vs x0,y0,x1,y1`
- `node tools/measure.mjs ink <frame.jpg> --row y [--from x0 --to x1]`

If Claude keeps repeating the same mistake, give it a way to measure it.
