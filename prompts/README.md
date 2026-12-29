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

Copy this and paste it. Claude makes the voice and finds the second of every word. You only sign in to your ElevenLabs account and say yes to the price, which is paid with your credits. **No voice in your Short? Skip it.**

```text
Make the voice of my Short with ElevenLabs. The text is in
script.txt.

1. If there is already an audio file with that text in this folder, use
   it and go to step 4.
2. If ElevenLabs is not connected, connect it yourself with its official
   MCP server, https://api.elevenlabs.io/v1/mcp, and tell me step by
   step what to click to sign in to my account. If the session has to
   restart, tell me. Never ask me for keys or passwords.
3. Choose a voice that fits the text. Tell me which one it is, how many
   credits it costs and whether my plan lets me use it on YouTube, and
   wait for my yes. Make one single take, download it and save it in
   this folder as voice.mp3. If you can't download it, tell me which
   button to click.
4. Claude Code can't listen to audio by itself, so install a free
   speech-to-text tool that runs on this computer. Transcribe the audio,
   use my text to fix any word it hears wrong, and save the start and
   end of every word in timings.json, in the same format as
   examples/last-stop/timings.json. Save the audio as voice/voice.wav
   too.
5. Show me the list of words with their seconds, and stop. From now on,
   every shot and every caption must match it.
```

<details>
<summary>The one from the video (it needs an ElevenLabs API key)</summary>

```text
Read script.txt. Make ONE take with tools/voice.mjs (show me characters
and remaining credits first and wait for my yes). Then run
tools/timings.mjs and list the frame of every key word.
```

</details>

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
