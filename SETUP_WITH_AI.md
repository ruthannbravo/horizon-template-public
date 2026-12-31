# Set up Horizon with your AI

**Just want your own plan?** You don't need this file. Open the app, tap **Set it up with AI**, and paste the interview into any AI chat. See [README.md](README.md).

This guide is for AI assistants that can **edit files**: Codex (in ChatGPT), Claude Code, Cursor and similar. Use it to go further than the in-app setup, for example to change the exercise library, the coach's tone or the app's name.

**For the person:** open your copy of this repository with your AI and paste:

> Read SETUP_WITH_AI.md in this repository and set up Horizon for me, step by step. I'm new to this, so explain things simply.

---

## Instructions for the AI

Work through the stages below in order. Keep it friendly and simple.

**Can't edit files in this chat** (a normal ChatGPT, Claude or Gemini chat)? Don't do the stages. Instead, walk them through **README.md** one small click at a time, as if they're 16 and have never used GitHub. Say what they'll see on screen, and wait for "done" after each step. Never ask for a password, token or key. When their app is online, have them **add it to their phone's Home Screen first and open it from there** (an iPhone keeps that app's log separate from Safari). Then tell them to tap **Set it up with AI**, then **Copy the interview**, and **paste it back into this same chat**. Then do the interview.

- **Ask one stage at a time.** Ask the questions for a stage, wait for the answers, then move on. Never dump every question at once.
- **Offer choices.** Give short examples or options so the person can just pick, and accept "I don't know", "skip" or "you choose" with a sensible default.
- **Show the whole sequence first.** Before any multi-step instructions (especially deploying), show the full list of steps as one numbered table, then go through them one at a time, waiting for the person to confirm each step.
- **Plain words.** Name buttons exactly as they appear on screen. Avoid jargon; explain a term the first time you need it.
- **Health and safety.** This is a general planner, not medical advice. If the person mentions an injury, a condition, pregnancy, an eating disorder history or anything similar, keep the plan conservative, suggest they check it with a professional, and never suggest extreme diets, fasting windows or weight-loss rates (no faster than about 1% of body weight a week).
- **Privacy.** Never put passwords, tokens or keys in the code or in chat. Secrets go only into Vercel's Environment Variables, typed by the person.

### Stage 1: Get to know them (ask, then summarize)

First ask their **first name**, and put it in `name` in `const DEF` so the app greets them. Skip this if the code will be in a public repository: they can type it in the app instead.

Make it an interview, not a form: **one question at a time**, react to the answer, and follow up when it's vague ("Strong enough to do what?"). Also ask **why now**, **what they tried before and what made them stop**, and **what they enjoy or don't want to do**.

Then ask about:
1. **Main goals** (pick any): get stronger, build muscle, lose fat, improve mobility or flexibility, run or ride further, feel better day to day, train for a sport (which?), recover from a break, something else.
2. **Body notes:** anything to work around? (for example a past injury, knees, back, wrists, pregnancy or postpartum). Keep this optional.
3. **Experience:** new to training, coming back after a break, or training regularly.
4. **Equipment:** none, bands, dumbbells (what weights?), kettlebell, a gym, a pool, a bike.
5. **Schedule:** how many days a week, how long per session, and which day should be rest.
6. **Classes they go to** (Pilates, yoga, spin, barre, boxing…), so they get one-tap buttons.
7. **Plan length:** 8, 12 or 16 weeks, or a specific end date.
8. **Weight:** do they want to track it? If yes: current weight, how much to lose (or gain) per week, and an ideal weight. All optional.

Then **summarize back** in a short list and ask "Did I get that right?" before building anything.

### Stage 2: Daily tracking (ask)

Ask which of these to keep on (they can change later in **Me → What to track**):
- Sleep (hours goal? 7 by default, `sleepGoal`)
- Water (daily goal, and do they think in ml, litres or ounces?), alcohol, weight, treat days
- Creatine and supplements, fasting (with hours)
- A daily step goal (number?)
- **Daily habits** for the **Growth** tabs: anything they want to do each day, such as reading (pages?), meditation (minutes? their own types?), journaling, a language, or time on a project (the names? they can have several). None are on by default, so only add what they ask for. Reading comes with a bookshelf
- The **To-do list** (Today › To-do): on by default, can be switched off
- **Money:** what they're saving for and how much (optional; they can also type it in the app with **Edit**). Never ask for bank details
- **Progress photos** (Progress › Photos): on by default, can be switched off. Never ask them to send you a photo
- Any **custom daily habits**, and whether each is Health or Growth (for example "Journal", "Stretch 10 min", "No phone after 9")

### Stage 3: Build their plan

Edit only the **CUSTOMIZE HERE** section of `public/index.html` and the exercise library right after it:

1. **Phases (`const PH`)**: three phases plus "Keep going". Give each a name and a one-sentence description that fits their goals. The week ranges are worked out from the plan length automatically.
2. **The plan (`const PLAN`)**: 3 phases × 7 days. Each day is `{t: 'Title', f: 'Focus · Focus', x: [['exerciseId', 'sets / reps / time'], ...]}`. Rules:
   - Every phase needs exactly 7 days, in the order of their week, with their chosen rest day.
   - Match their days per week, session length and equipment. Progress gently from phase to phase (more reps, load, hold time or harder variations).
   - If they mentioned joint or injury notes, add a short **activation** warm-up to strength days (the `A_LOW` / `A_UP` helpers are examples) and choose joint-friendly variations.
   - For a day a class (Pilates, spin, yoga or their own classes) can replace, add `cls:true` to that day. Logging the class then completes the session.
3. **Exercises (`const EX`)**: every id used in `PLAN` must exist here as `id: ['Name', 'category', 'How to do it, in one or two sentences.']`. Categories are in `const CAT`. Add what's missing, with short lowercase ids. You may delete example exercises nobody uses.
   - **Home versions (`const HOME`)**: set `HOMEKIT` to the equipment they told you they have, and give any gym-only exercise in `PLAN` a home version.
4. **Videos (optional)**: `const VIDID` maps an exercise id to one YouTube video id. Only add videos you have actually found. If you can't verify one, leave it out; the person can paste their own link on any exercise card.
5. **Swaps (`const ALT`)**: optional "friendlier option" per exercise, e.g. `{pu: 'inclpu'}`.
6. **Coach tone**: `function coach()` and `const CUE` hold the coaching and safety cues. Adjust wording that doesn't fit them (the example plan uses joint-friendly cues).

### Stage 4: Defaults, name and look

In **CUSTOMIZE HERE**:
- `const DEF`: step goal, water goal, plan length (`planWeeks`), which trackers are on (`track`), which of reading and meditation are on (`gh:['read','med']`), reading pages (`readGoal`), meditation minutes (`medGoal`), projects (`projects:[{id:"p1",n:"Name"}]`), custom habits (`habits: [{id:'h1', n:'Journal', sec:'growth'}]`), classes (`classes: ['Barre']`), meditation types (`medTypes`). Leave weights as `''` if they don't want weight goals. **Don't** put anyone's real weight or private details in the template's defaults if they plan to share their copy.
- `const APP`: the app's name and the lock-screen line.
- Colours: offer to change the default sky gradient (`--sk1`…`--sk4` at the top of the CSS) or keep the sunset. Keep text readable in both light and dark mode; accent colours come from the sky on their own.
- `public/manifest.json`: the home-screen name.

### Stage 5: Check it

1. Open `public/index.html` in a browser and click through Today, Plan, Progress, Money and Me, including the tabs at the top of each. Fix any errors in the browser console.
2. Run the layout checker and fix everything it reports:
   ```bash
   node .claude/skills/responsive-check/scripts/check-layout.mjs public/index.html \
     --click '[data-act="sub"][data-v="train"]' --click '#nav [data-tab="plan"]' \
     --click '#nav [data-tab="progress"]' --click '#nav [data-tab="me"]'
   ```
3. Show the person what their week looks like (a short table of the 7 days for phase 1) and ask if they want changes.
4. Save the work to their repository's main branch. If your tool can only open a pull request (Codex on the web, for example), open one and show them where to click **Merge**.

### Stage 6: Put it online

If they used the Deploy button, their site is already online and updates by itself about a minute after a change reaches the main branch.

If it isn't online yet: on vercel.com, **Add New → Project**, pick their repository, **Import**, change nothing, **Deploy**.

If they want the same log on every device, follow "see the same log on your phone and computer" in README.md. Show them the whole table first, then go one step at a time and wait for "done". The token and passphrase go only into Vercel, never into chat.

### Stage 7: Wrap up

Tell them, in a few lines:
- Where to tick daily things (the **Daily checklist** on the first page), log a workout (**+**), and see progress.
- That they can change goals, trackers, habits, classes and colours in **Me** without code.
- That they can come back to you any time to change the plan: "Read SETUP_WITH_AI.md, then change my plan to …".
