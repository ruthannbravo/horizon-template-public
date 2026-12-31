---
name: responsive-check
description: Check a web page or app for layout bugs at every screen size (phone, tablet, computer) before calling UI work done. Use whenever you build, restyle or change anything visual in HTML/CSS (pages, apps, dashboards, artifacts, components), and whenever someone reports something looking wrong on a phone or a bigger screen: cut-off or overlapping text, squashed fields or dates, buttons or boxes touching or collapsing into each other after something is added, sideways scrolling, boxes that don't fill the screen, buttons too small to tap. It runs an automatic checker across widths, including each CSS breakpoint, then you fix what it finds and rerun until it's clean.
---

# Responsive check

Layout bugs hide at the widths nobody looks at, especially **just past a breakpoint**, where a layout switches from 1 column to 2 or 3 and each column is suddenly narrow. One phone and one big screen aren't enough. This skill checks every width that matters, automatically, and you fix what it finds.

## When to run it

- After any visual change, **before** saying the work is done.
- When someone says "it looks weird on my phone/laptop", or sends a screenshot of overlapping or cut-off text.

## Steps

1. **Run the checker** (needs Node and Playwright; `require('playwright')` must work):
   ```bash
   node .claude/skills/responsive-check/scripts/check-layout.mjs path/to/index.html --out layout-check
   ```
   - It tests 320, 375, 390, 430, 768, 1024, 1280 and 1440px, **plus each `min-width`/`max-width` breakpoint in the CSS and just past it**.
   - **Visit every screen, not just the first one.** Add one `--click "<selector>"` per tab or state, in order. Each click is checked at every width. Example: `--click '#nav [data-tab="plan"]' --click '#nav [data-tab="me"]'`. "Could not tap" means that control isn't on that screen size, which is fine.
   - **Use realistic data**: long names, big numbers, many items. Empty screens hide overflow. Pass `--setup seed.js` with a script that fills localStorage or other state before the page loads.
   - For a URL, pass it instead of a file. For one width, use `--widths 1024`.

   - **Check lists at 0, 1 and many items.** Anything people can add (habits, projects, goals, tags) must be checked empty, with one item, and with several of every kind at once. Boxes that collapse into each other nearly always show up only after something is added. Seed each state with `--setup`, or `--click` the add button.

2. **Read the report.** Each line gives a width, the screen, the element and the problem:

   | kind | what it means | usual fix |
   |---|---|---|
   | `page-overflow` | the page scrolls sideways | find the too-wide element; `minmax(0,1fr)` grid columns, `min-width:0` on flex children, `max-width:100%` |
   | `off-screen` | an element sticks out past the screen edge | same as above; check fixed widths and negative margins |
   | `text-spill` | text wider than its box, overlapping neighbours (box can be 0px wide) | give the column a minimum (`minmax(80px,1fr)`), let it wrap, or switch to fewer columns at that width |
   | `text-cut` | text clipped or ellipsized | allow wrapping, or widen. If the cut is **on purpose** (a one-line preview), add `data-trunc` to that element |
   | `overlap` | two siblings in a row/grid sit on top of each other | fix the grid template or gaps; don't force fixed sizes |
   | `touching` | two separate buttons, fields or cards with no gap between them, usually after an item was added | put the space on the **parent** (`display:grid;gap:12px`), not on each item. Joined on purpose (a segmented control)? add `data-joined` to the parent |
| `field-narrow` / `field-clip` | an input (dates especially) is too narrow for its value | give dates a full row (`grid-column:1/-1`); `width:100%;min-width:0` |
   | `small-tap` | a control smaller than 32px on a phone | at least 34–44px tall/wide; enlarge the tap area with padding |
   | JS error | the page threw an error at that size | fix it first |

3. **Fix the causes, not just one width.** Prefer layouts that adapt (`minmax()`, `clamp()`, `auto-fill`, wrapping) over special cases. If a layout is too cramped just past a breakpoint, add a middle step: for example 2 columns from 960px, 3 from 1200px.

4. **Rerun until it says "No layout issues".** Then **look at screenshots** in the output folder for at least one phone width, the narrowest computer width, and the widest. The checker finds broken layouts; your eyes judge whether it looks good: boxes filling the space, balanced columns, nothing awkwardly empty.

5. **Report honestly:** which widths and screens you checked, what you fixed, and anything left (with why).

## Design rules that prevent most bugs

- Grids: `repeat(n, minmax(0,1fr))`, never bare `1fr` next to fixed columns. Label columns get a real minimum (`minmax(72px,1fr)`).
- Flex rows with text: put `min-width:0` on the text child, plus `flex:none` on icons and buttons.
- Wide screens: content can grow (e.g. `max-width:1120px` with 2 columns via `columns:2` or a grid), instead of a narrow strip in the middle of empty space.
- Forms: two fields per row only if each is ≥150px. Dates and long labels get their own row. Align fields with `align-items:end` so a wrapped label doesn't push its box out of line.
- Spacing in lists people can add to: the **container** sets it (`display:grid;gap:12px`). Margins on single items break as soon as a new kind of item lands next to them.
- Big numbers: `white-space:nowrap` with `clamp()` font sizes.
- Touch: controls ≥40px where possible, never below 32px.
- Test with long text and real amounts of data.
