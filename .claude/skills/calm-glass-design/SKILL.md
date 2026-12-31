---
name: calm-glass-design
description: The owner's personal design style for websites, apps, dashboards and pages: calm, uncluttered glass panels over a soft sunset glow, with light and dark mode. Use whenever you design, build, restyle or mock up anything visual (HTML/CSS, artifacts, components, app screens), even if they don't mention a style, and whenever they say something looks chaotic, bulky, messy, off, or doesn't match the vibe.
---

# Calm glass design

Soft, dreamy and simple. When unsure, take something away.

If the project already has its own look, or the request names a different one, follow that. The layout rules below still apply.

## Always

1. **No small decorative logos or icons.** Not beside list rows, in card corners or next to headings. Text is enough. Allowed: menu bar icons, a tick that shows something is done, and one brand mark.
2. **No tiny arrows** (‹ › chevrons). Use words ("Last week", "Nov"), a swipe, or make the whole row tappable. If you use a swipe, also give a way to do it by tapping. Standard drop-down arrows are fine.
3. **Boxes in a row line up**, top and bottom. Stretch them to the same height and centre what's inside.
4. **Soft accents that belong to the palette.** Take ticks, progress bars and highlights from the page's own background colours, as pastels with dark ink on top. No loud orange, red or primary blue. If people can choose a theme, the accents change with it.
5. **Few colours at once.** Use one accent for "done". Use several colours only when each one means something, and show a key.
6. **Keep phones simple.** One header (tabs, greeting, one big number), then content. No boxes inside boxes, no picture panels, nothing shown twice. Remove things for phones; don't only shrink them.
7. **Form fields match the page.** Same font, radius and glass fill as everything else. Never bulky or browser-default.
8. **Little text.** Short labels. Put longer notes behind a tap.
9. **Light and dark**, with a Light / Dark / Auto switch that is remembered.

## Type

- **Inter Tight** for everything you read. Big numbers are light (300) and tight.
- **DM Mono**, small, uppercase and spaced, for labels, tabs, dates and the brand name in the side menu.
- Menu items: Inter Tight 500, about 14.5px.

## Look

- Background: a pale base with 3 or 4 large soft glows made from the palette.
- Panels: see-through white, 26–28px corners, a thin light edge, a soft lilac shadow.
- Real `backdrop-filter` blur only on floating parts (menu bar, sheets). It is slow on phones.
- The greeting or main panel gets its own gentle gradient so it stands out from the plain glass.
- On computers, painterly abstract pictures can sit behind the main numbers, with a white border and a pale fade under the text.
- Dark mode: deep plum, not black. Panels are lighter plum, text is soft white, accents stay pastel.
- Motion is subtle: gentle fades and slides, a small celebration when a list is finished. Turn it off for reduced motion.

Ready-to-use colours and CSS are in `references/tokens.css`.

## Before saying it's done

- [ ] Look at real screenshots on a phone and a computer, in light and dark.
- [ ] Try every theme colour, not only the default. Clashes hide in the others.
- [ ] Text contrast is at least 4.5:1.
- [ ] Tap areas are 40px or more, nothing is cut off, nothing scrolls sideways. Use the `responsive-check` skill if it's available.
- [ ] Go through the nine rules again and remove whatever breaks one.

## Adding to this skill

When the owner gives the same design feedback twice, suggest adding it here as one short rule.
