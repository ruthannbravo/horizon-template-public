# Horizon (template)

A personal planner web app: food check, training plan, steps, daily checklist, growth habits and progress, in one file (`public/index.html`) with an optional sync API (`api/data.js`) for Vercel + Upstash.

- The person is probably **new to coding**. Use plain words, make the change yourself, say what changed in a few lines, and tell them exactly what to click next.
- **Setting it up for someone:** follow `SETUP_WITH_AI.md` stage by stage. Ask before you build; one stage at a time. If you can't edit files in this chat, guide them through `README.md` one click at a time instead.
- **Changing it later:** `CUSTOMIZE.md` maps where everything lives.
- Keep `public/index.html` a single file with no build step. Every exercise id in `PLAN` must exist in `EX`; each phase has exactly 7 days.
- Don't rename the saved-data keys (`horizon.v1`, `horizon.key`, …) once someone has data.
- Never put secrets or personal data in the code. Secrets live only in Vercel Environment Variables.
- After any visual change, run the layout checker (command in `CUSTOMIZE.md`) and fix what it reports. Design rules are in `.claude/skills/calm-glass-design/SKILL.md`. Any AI tool can read both.
