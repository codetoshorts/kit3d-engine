# The prompts from the video

In the same order as in the video. Copy one, paste it into Claude Code, and look at the result before you go to the next one.

Not installed yet? [Start here](../README.md).

## 1 · Story

Claude writes the story and stops, so you can read it before anything is built. Change what is in `<...>`: use a fact with a source you checked.

```text
Here is one verified fact: <YOUR FACT>. Write a 15-second short told in
second person, to "you", the <MAIN CHARACTER>. Put a real, specific
place in the first line and a number in the escalation. Give me the
shots with one line of narration each and stop at the storyboard.
```

## 2 · Voice first

Makes the voice in one take and finds the time of every word. It shows the ElevenLabs credits first and waits for your yes.

```text
Read script.txt. Make ONE take with tools/voice.mjs (show me characters
and remaining credits first and wait for my yes). Then run
tools/timings.mjs and list the frame of every key word.
```

## 3 · Hardest shot

Plans the camera of the hardest shot and makes three test pictures of it.

```text
Here are timings.json and the story with the cast. Put every cut and
beat in timeline.ts from the word frames. Pick the hardest shot and
write a camera brief with three things: where we start, what we follow,
and where we must be on each word. Then build only that shot and render
3 stills of it at half size: its first frame, its key word and its last
frame.
```

## 4 · Slow shots

Puts the frames side by side, to find where the picture stops keeping up with the story.

```text
Render a half-size draft and make a contact sheet with one frame every
ten frames, with the frame number on each. Tell me where the image stops
following the narration. Keep the timing, move the camera further.
```

## 5 · Measure the mistake

When a mistake keeps coming back, ask for a number, not for "better".

```text
Don't tell me it looks better — measure it. Face brightness vs the wall
behind it (target: face at least 20 % brighter) and the outline width on
the head across the shot. Report numbers before and after.
```
