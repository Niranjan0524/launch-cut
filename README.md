# Launch Cut

Turn a public product URL into a **10-second launch video** with your coding agent. Launch Cut captures the site, builds a short story around a real product interaction, and renders a 1080p MP4 with timed sound effects.

## Watch the demos

Click a preview to open the full video. Both cuts run for 10 seconds at 1080p and 60 fps. Turn up the sound for the original music and timed effects.

| Steal the Tweet · Zine | Querio · Console |
| --- | --- |
| [![What do I post? Open the Steal the Tweet video with audio](demos/steal-the-tweet.jpg)](demos/steal-the-tweet.mp4) | [![SQL interview tomorrow? Open the Querio video with audio](demos/querio.jpg)](demos/querio.mp4) |
| Shuffle through tweet templates and turn a hook into a launch post. | Run a SQL query and watch 62 rows narrow to 28 matches. |
| [Download MP4 with sound · 19.2 MB](https://github.com/Niranjan0524/launch-cut/raw/refs/heads/main/demos/steal-the-tweet.mp4) | [Download MP4 with sound · 7.2 MB](https://github.com/Niranjan0524/launch-cut/raw/refs/heads/main/demos/querio.mp4) |

## Install

Use Node.js 22.20 or newer, npm, Git, and an agent that can run local commands. Open a terminal in the project where you want to make your video.

```sh
npx skills add Niranjan0524/launch-cut
```

Select your agent in the installer. For a user-wide install, append `-g`. See the [Skills CLI guide](https://github.com/vercel-labs/skills) for agent-specific options.

## Make a video

Open the project in your agent. In Codex, replace the example URL in this prompt with your product's public address.

> Use $launch-cut to make a 10-second launch video for https://example.com. Show one real product action, use the site's colors, and sync sound effects to the edit. Render the MP4 and check it.

For other agents, ask them to use the **launch-cut** skill by name. If the skill doesn't appear immediately, start a fresh session in the project.

The agent chooses a direction and edits the story. You can also specify a mode in your prompt.

| Mode | Best fit | What moves |
| --- | --- | --- |
| **Zine** | Creator and social tools | Stickers, template cards, kinetic headlines |
| **Console** | Developer and learning tools | Typed input, key presses, query results |
| **Gallery** | Design, retail and portfolios | Product imagery, layered reveals, camera moves |

## What you get

The agent works in a new folder copied from the [studio](skills/launch-cut/assets/studio). The first run needs network access for dependencies, a headless browser, and the public site. Rendering runs locally.

| File | Purpose |
| --- | --- |
| `out/launch.mp4` | 10 seconds, 1920×1080, 60 fps, H.264 |
| `out/board.jpg` | A preview of the edit |
| `cut.json` and `film.js` | Editable copy, colors, layout and animation |
| `mix.json` and `out/mix.wav` | Audio cues and the stereo mix when sound is enabled |

Seven bundled effects work without a music service. For music, ask your agent to use Sound if available, or provide a cleared PCM16 WAV. You can also request an effects-only or silent cut.

Use public pages and materials you have permission to feature. Check the captured screens and product claims before sharing your film. Keep private recordings, credentials and generated projects out of the skill folder.

For the full workflow and renderer settings, see [SKILL.md](skills/launch-cut/SKILL.md).
