# Horizon

A calm, personal planner for your training, habits, goals, to-dos, savings and growth. It works on your phone and your computer.

This is a **template**. It's empty, it's free, and you make it yours. **You don't need to know how to code.**

## Start here: 3 steps, about 15 minutes

| # | Step | What you need |
|---|---|---|
| 1 | Put your own copy online | A free GitHub account and a free Vercel account |
| 2 | Add it to your phone | Your phone |
| 3 | Let an AI make your plan | ChatGPT, Claude, Gemini or any AI chat |

**Came here from Instagram or TikTok?** Open this page in **Safari** or **Chrome** first. Signing in often fails inside those apps.

### Where is my data saved? You choose

| | Best for | What you need | Where your log lives |
|---|---|---|---|
| **On one device** (start here) | Keeping everything to yourself | The 3 steps on this page | Only on your phone or computer. It's never sent anywhere |
| **On all your devices** | Using your phone and your computer | The 3 steps, plus a free database ([how](#optional-see-the-same-log-on-your-phone-and-computer)) | In your own database, behind your passphrase |
| **As a Claude artifact** | Trying it with no Vercel account | Claude Code. Ask it: *"Read this repository and make public/index.html an artifact for me"* | In that browser, unless you ask Claude to add storage. Copy a backup often |

You can start on one device and add the database later. Anyone with your website address can open the app, but not your log. If you ask an AI to change the app, tell it to keep health details and other private things out of the code.

### New to all this? Let your AI walk you through it

Open **ChatGPT**, **Claude** or **Gemini**, and send this message:

> I'm new to this. Read https://github.com/ruthannbravo/horizon-template-public and help me set up my own copy of Horizon. Explain it like I'm 16. Give me one small step at a time and wait until I say "done". Never ask me for a password.

**Keep that chat open.** You'll use the same one in Step 3.

### Step 1: Put your own copy online

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fruthannbravo%2Fhorizon-template-public&project-name=horizon&repository-name=horizon)

1. Click the **Deploy** button above.
2. Sign in with **GitHub**. If you don't have an account, it lets you make one. (GitHub keeps your copy of the app. Vercel puts it on the internet.)
3. If it asks whether your copy should be private, choose **private**.
4. Click **Create** or **Deploy**, and wait a minute or two.
5. Open your new site. Its address ends in `.vercel.app`. Save that address.

### Step 2: Add it to your phone

Do this **before** you make your plan. On an iPhone, the app on your Home Screen keeps its own log, separate from Safari.

1. On your phone, open your new site in **Safari** (iPhone) or **Chrome** (Android).
2. **iPhone:** tap **Share**, then **Add to Home Screen**. **Android:** tap **⋮**, then **Add to Home screen** or **Install app**.
3. **From now on, open Horizon from that new icon.**

Only using it on a computer? Skip this step.

### Step 3: Let an AI make your plan

The app shows you one small step at a time:

| # | Where | What to do |
|---|---|---|
| 1 | Your new app | Type your name, tap **Set it up with AI**, then **Copy the interview** |
| 2 | Your AI chat | Go back to **the same chat** you used in Step 1. No chat yet? Open a new one. On a phone, press and hold the message box and tap **Paste**. On a computer, press **Ctrl+V** (**⌘V** on a Mac). Then send |
| 3 | Your AI chat | Answer its questions, like texting a coach. It tells you what it heard and shows you a plan. Ask for any changes |
| 4 | Your AI chat | At the end it sends a **box of code**. Tap **Copy** on that box |
| 5 | Your new app | Tap **I sent it**, then **I copied the box**. Paste it in and tap **Build my app** |

If the app says something is missing, tell your AI: *"Send the full box again."*

Don't want to use an AI? Tap **Use the example plan**, then **Start my plan**, and edit any day yourself.

**Want to change something later?** In the app, go to **Me → Change anything with AI**, type what you want and tap **Copy my request**. Paste it into an AI that can edit your GitHub project, like Codex or Claude Code.

**That's it.** Your log is saved on the device you set it up on. Go to **Me → Backup → Copy backup** now and then to keep a copy. Progress photos aren't in the backup, so keep the originals in your camera roll.

> Without the database, your phone and your computer each keep their own log.

---

## If something goes wrong

| What you see | What to do |
|---|---|
| "That isn't the box yet" | Finish answering your AI's questions, tell it the plan looks good, then tap **Copy** on the box of code it sends |
| "That looks cut off" | Tell your AI: *Send the full box again* |
| "The plan needs 7 days in every phase" | Tell your AI exactly that, then paste its new reply |
| My plan is missing when I open the icon | Your plan is in Safari, not in the icon. In Safari: **Me → Backup → Copy backup**. Then open the icon, tap **I have a backup** and paste it |
| You're lost | Send your AI a screenshot and ask: *What do I click next?* |

---

## Optional: see the same log on your phone and computer

This adds a passphrase and a free database. It takes about 10 minutes. You can do it any time.

| # | Where | What to do |
|---|---|---|
| 1 | Your app | **Me → Backup → Copy backup**, so you can bring your log along |
| 2 | [console.upstash.com](https://console.upstash.com) | Sign up, then **Create Database → Redis**. Choose the **Free** plan and the region closest to you |
| 3 | Upstash, **Details** tab | Copy the **Endpoint** (hover over it and choose **HTTPS**) and the **Token** (not "Readonly Token") |
| 4 | Vercel → your project → **Settings → Environment Variables** | Add the three settings below, each with **Production** ticked |
| 5 | Vercel → **Deployments** | Click **⋯** on the top one, then **Redeploy**. Wait for **Ready** |
| 6 | Your app | Type your passphrase, then **Me → Backup → Restore from backup** |

| Key | Value |
|---|---|
| `UPSTASH_REDIS_REST_URL` | the endpoint you copied (starts with `https://`) |
| `UPSTASH_REDIS_REST_TOKEN` | the token you copied |
| `APP_KEY` | a passphrase you make up, like four random words |

- **Never paste the token or your passphrase into an AI chat.** They go only into Vercel.
- **Skip the "Connect" buttons** between Upstash and Vercel. They often fail. Copying the values by hand works.
- **Forgot your passphrase?** Change `APP_KEY` in Vercel and redeploy. Your log stays. For progress photos, open the app first on a device you already use, because photos are locked with the passphrase. If no device still has them, they can't be recovered, so keep the originals.

**If the app says "Not synced", tap it to see why:**
- *APP_KEY is not set:* add it, then redeploy.
- *Database is not connected:* check the two `UPSTASH_…` names are spelled exactly, then redeploy.
- *Vercel blocked it (401):* go to **Settings → Deployment Protection** and turn off Vercel Authentication. Your passphrase still protects your data.

---

## Optional: change how the app looks or works

You can already change a lot in **Me**, with no AI: sky colours, light or dark, what to track, your habits (reading, meditation, a language, projects, anything) and classes.

For bigger changes, use an AI that can edit files. Your site updates by itself a minute after the change is saved to GitHub.

| You use | How |
|---|---|
| **ChatGPT** | Use **Codex**, the part of ChatGPT that can edit files. Go to [chatgpt.com/codex](https://chatgpt.com/codex), connect GitHub and choose your copy. When it's done, create the pull request and merge it on GitHub. (Codex may need a paid plan.) |
| **Claude** | Use **Claude Code** at [claude.ai/code](https://claude.ai/code), connect GitHub and choose your copy. (It may need a paid plan.) |
| **Cursor or another AI editor** | Open your copy of the project in it |

Then paste this, and say what you want:

> Read AGENTS.md first. This is my personal planner app and I'm new to coding, so explain things simply. I'd like to change: …

Ideas to copy are in [CUSTOMIZE.md](CUSTOMIZE.md).

---

## Good to know

- **Privacy:** this template holds no one's data. Your log stays in your browser, or in your own database if you add one.
- **Not medical advice:** the example plan and anything your AI suggests are general guidance. Check with a professional first if you have an injury, a health condition or joint problems, or if you're pregnant.
- **What's inside:** `public/index.html` is the whole app. `api/data.js` is the private sync, used only if you turn it on.
