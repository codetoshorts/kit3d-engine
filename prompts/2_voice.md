# Prompt 2 — Voice first

```
Read script.txt. Make ONE take with tools/voice.mjs (show me characters and remaining credits first and wait for my yes). Then run tools/timings.mjs and list the frame of every key word.
```

What happens:
- `tools/voice.mjs` counts the characters, reads your remaining ElevenLabs credits and stops until you say yes.
- The take comes back from ElevenLabs `with-timestamps`: start and end time of every character.
- `tools/timings.mjs` groups the characters into words, writes `timings.json` and `voice/voice.wav`, and prints each word's frame.

Output: `voice/take1.mp3`, `voice/take1_align.json`, `voice/voice.wav`, `timings.json`.
