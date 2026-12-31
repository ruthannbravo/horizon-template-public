# Customize Horizon with your AI

Horizon is a template. The design and features stay the same, and everything personal is yours to change. You don't need to code: open your copy of this project with an AI assistant that can edit files (Codex in ChatGPT, Claude Code, Cursor…), and describe what you want.

## Try this first

Most things don't need code. In the app, **Set it up with AI** makes your plan (later it's in **Me → New plan with your AI**), and **Me** changes colours, light or dark, trackers, habits, projects and classes. For everything else, **Me → Change anything with AI** writes the request for you, or use the prompts below.

## Prompts you can copy (for later changes)

Start with this one so your AI knows the project:

> Read AGENTS.md, CUSTOMIZE.md and public/index.html in this repository. It's my personal planner app, Horizon. I'm going to ask you to change it. Keep the design and all features working, keep `public/index.html` as one file, and test it in a browser before you finish.

Then ask for what you want, for example:

- **A new plan:**
  > Replace the training plan with a 12-week plan for [your goal: running my first 5K / building strength at the gym / postpartum core recovery / …]. I can train [4] days a week for about [30] minutes. I have [no equipment / dumbbells / a gym]. Keep one rest day. Add any exercises it needs to the exercise library with clear how-to tips.
- **Your goals:**
  > Change the default goals: my step goal is [10,000], water goal [2.5 litres]. I don't want to track weight, so turn weight off by default.
- **Name and feel:**
  > Rename the app to [name]. Change the lock-screen line to [text].
- **Colours:**
  > Make the default sky gradient [ocean blues / soft greens]. Keep text readable.
- **Food and coaching:**
  > Rewrite the coach notes for [muscle gain / general health / marathon training], in a warm, encouraging tone.
- **Daily checklist and growth:**
  > Turn off fasting and alcohol by default. Add daily habits "Journal" (growth) and "Stretch 10 min" (health). Add my projects: [names].

When the change is saved to your main branch on GitHub, your site updates on its own in about a minute.

## Where things live (for your AI)

Almost everything is in `public/index.html`:

| What | Where |
|---|---|
| **App name, lock-screen line** | `const APP` at the top of the script, in the **CUSTOMIZE HERE** section |
| **Plan phases** (names, week ranges, descriptions) | `const PH` in CUSTOMIZE HERE |
| **The plan** (3 phases × 7 days of exercises) | `const PLAN` in CUSTOMIZE HERE. Each day is `{t: title, f: focus, x: [[exerciseId, 'sets / reps / time'], …]}`. Add `cls:true` to a day a class can replace. Helpers `A_LOW`, `A_UP`, `surfReady` and `rest` build repeated parts. |
| **Training at home** (the Gym / At home switch) | `const HOME` lists what each gym exercise becomes, by equipment and phase. `const KIT` names the equipment and `const HOMEKIT` is what's ticked at first. If you add a gym-only exercise to `PLAN`, give it a home version here |
| **Lighter recovery weeks** | `function lightWeek` (last week of phases 1 and 2, about a third fewer sets) |
| **Default settings** (plan length, step goal, water goal, weights, trackers on/off) | `const DEF` in CUSTOMIZE HERE. Leave weights `''` to keep weight goals optional. `waterGoal` counts glasses of 250 ml (8 = 2 litres); `waterUnit` is `'ml'`, `'l'` or `'oz'`, and `waterCup` is the ml each tap adds. |
| **Exercise library** | `const EX`, right after CUSTOMIZE HERE: `id: [name, category, how-to tip]`. Categories are in `const CAT`. |
| **Exercises with no sets** (timed or follow-along, like walks or yoga) | `const NOSETS` |
| **Follow-along videos** | `const VIDS` (sessions) and `const EXV` (which exercise opens which video). One YouTube video per entry. |
| **Coach notes** (accountability messages) | `function coach()` |
| **Habit rows and their colours** | `const HAB` |
| **Calendar session types** | `const LEG` |
| **Calendars** | Progress: `const CALV` (filters) and `function calendarCard`. Growth: `function growCalendarCard` (lilac shades) |
| **Animations** | the `prefers-reduced-motion:no-preference` block at the end of the CSS |
| **Sky gradient presets** | `const SKIES`. The default gradient is `--sk1`…`--sk4` at the top of the CSS. |
| **Accent colours** | `--s1`, `--s2`, `--s3`, `--orange` and `--bar`, worked out from the sky (`--sk1`…`--sk4`), so they always match it |
| **Light and dark mode** | `lookOf` / `saveLook`; dark colours are under `[data-look="dark"]` in the CSS |
| **Welcome screen** | `welcomeHTML` is the first screen of a new copy. It shows until a plan is started, and only when `aiSetup` is on |
| **Change anything with AI** (in Me) | `askPrompt` is the request it writes |
| **Set it up with AI** | `aiSetup` in `const APP` turns it on; the prompt is `AI_PROMPT`, and `readAI` checks the pasted reply. The plan it makes is saved in settings (`plan`, `ex`) and is used instead of `PLAN` |
| **Today tabs** (Checklist, To-do, Training, Growth) | `function vToday` on phones, `function dashHTML` on laptops; tab names in `const SEGS` |
| **Daily checklist** (first page) | `function dailyChecklist`; water, alcohol and weight in `trackersHTML` |
| **Greeting** (Good morning, name) | `function greeting`; each person types their name in Me |
| **Celebrations** | Messages in `const CHEER`, confetti in `function cheer` |
| **Goal ideas and how goals count** | `const GSUG` (quick picks) and `const GTYPE` (personal best, adds up, tick when done) |
| **To-do list** (Today › To-do) | `function todoHTML`. Sorting rules (times, days, key words) in `parseTasks`, `TCAT` and `VERB`. No API key |
| **Money** (savings) | `function vMoney`; default goal in `const money`. Entries are saved on each day as `days[date].save` |
| **Progress photos** (Progress › Photos) | `function photosHTML`; saving, scrambling and sync in `const PHO`. Each day keeps only `days[date].ph` (ids); pictures live on the device and, with sync on, in the database, encrypted with the passphrase. Never save them unscrambled |
| **Pictures** (sunrises, week rainbow) | `function sunScene`, `function weekArcs`; goal colours in `const GSC` |
| **Daily habits** (reading, meditation, a language, projects, anything) | People add, edit and remove them in Me or Today › Growth. `const growList` puts every kind in one list and `function habitSheet` is the form. Reading and meditation are on when `settings.gh` has `'read'` / `'med'`; new people start with none |
| **Daily goal check-in and PRs** | `function goalCheckHTML`, `gBest` |
| **Growth** (habits, calendar, bookshelf) | Daily ticks: `function growHTML` (Today › Growth). Habits, calendar and bookshelf: `const growProgress` (Progress › Growth). Defaults `readGoal`, `medGoal`, `project`, `medTypes` in `DEF` |
| **Habits and classes there from the start** | `DEF.habits` (`{id, n, sec:'growth'|'health', g: 15, u: 'min'|'pages'|'times'}`; `g` and `u` are optional), `DEF.gh` (`['read','med']`), `DEF.projects` and `DEF.classes` |
| **Joint-friendlier swaps** | `const ALT` |
| **Exercise videos** | `const VIDID` (exercise id → one YouTube video id) |
| **Sample data** (used only for screenshots or a demo) | `function sampleData` |
| **Home-screen name and colour** | `public/manifest.json` |

## Rules that keep it working

- Keep `public/index.html` as a single file with no build step.
- An exercise id used in `PLAN` must exist in `EX`. Use short lowercase ids.
- Each phase in `PLAN` needs exactly 7 days.
- Don't rename the saved-data keys (`horizon.v1`, `horizon.key`, …) once someone has data, or their log won't load.
- Keep text readable in both light and dark mode.
- Never put passwords, tokens or personal data in the code. Secrets go only in Vercel's Environment Variables (see README.md).
- After any visual change, run the layout checker (see below) and fix what it finds.

## Check every screen size

This repo includes a skill, `.claude/skills/responsive-check`, that checks the app at phone, tablet and computer widths (including right at each breakpoint) and lists anything cut off, overlapping or too small to tap:

```bash
node .claude/skills/responsive-check/scripts/check-layout.mjs public/index.html \
  --click '[data-act="sub"][data-v="train"]' --click '#nav [data-tab="plan"]' \
  --click '#nav [data-tab="progress"]' --click '#nav [data-tab="me"]'
```

Claude Code picks the skill up automatically in this folder.

## Plan length

New users set a start date and an optional **end date** (Me → Goals & dates). The plan's three phases split that length in thirds, and "Keep going" covers everything after. With no end date, `DEF.planWeeks` (12) is used.

## Storage modes (already built in)

- **No `APP_KEY` and no database in Vercel:** local mode. No lock screen, and the log stays in the browser.
- **`APP_KEY` plus Upstash settings:** passphrase lock and sync across devices.
- **A database but no `APP_KEY`:** the API refuses everything (fails closed).

See README.md for the step-by-step setup.
