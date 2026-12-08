---
name: Hot Water Today
description: Van-door signage. Tall condensed caps, hard-cropped photo panels, white and charcoal, logo red for heat and for every tap.
colors:
  red: "#C30405"
  red-hover: "#A00304"
  red-on-dark: "#F0484A"
  charcoal: "#4A4A4A"
  charcoal-2: "#333333"
  dark: "#2A2A2A"
  paper: "#FFFFFF"
  mist: "#F4F4F4"
  line: "#DEDEDE"
  field-line: "#8A8A8A"
  muted: "#5E5E5E"
  on-dark: "#D4D4D4"
typography:
  display:
    fontFamily: "'League Gothic', Oswald, 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(3.6rem, 17vw, 8.5rem)"
    fontWeight: 400
    lineHeight: 0.92
  headline:
    fontFamily: "'League Gothic', Oswald, 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(2.8rem, 11vw, 5.25rem)"
    fontWeight: 400
    lineHeight: 0.92
  title:
    fontFamily: "'League Gothic', Oswald, 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(2rem, 7vw, 2.75rem)"
    fontWeight: 400
  body:
    fontFamily: "'Libre Franklin', 'Franklin Gothic Book', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    letterSpacing: "0.16em"
rounded:
  button: "3px"
spacing:
  gutter: "clamp(16px, 5vw, 48px)"
  max: "1200px"
  call-bar: "64px"
components:
  button-call:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    height: "56px"
  button-dark:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    height: "56px"
---

# Design System: Hot Water Today

Written by Impeccable's `document` step, done by hand from the skill's own rules
(scan mode). Source: `assets/site.css` and the pages built by `build.py`. The
`.impeccable/design.json` sidecar was skipped.

## 1. Overview

**Creative North Star: "The Van Door"**

The site reads like the lettering on Kyle's van: tall condensed capitals, red
from the logo, white and charcoal. Big photo panels, almost square corners,
and a phone number you can't miss. Someone with a cold shower should be able
to call in one tap from anywhere on the page.

It is not a soft, pastel home-services site and not a big franchise page. No
coupons, no stock smiles, no chat bubbles.

**Key Characteristics:**
- League Gothic caps for every heading, Libre Franklin for reading text.
- Red is the call color and the "hot" highlight. Charcoal is for other buttons.
- Hard-cropped photo hero with a dark overlay.
- A red call bar fixed to the bottom of phones.

## 2. Colors

### Primary
- **Logo Red** (#C30405): call buttons, the call bar and "hot" words.
- **Red Hover** (#A00304) and **Red on Dark** (#F0484A, small marks only).

### Neutral
- **Charcoal** (#4A4A4A, #333333, #2A2A2A): text, secondary buttons and dark bands.
- **Paper** (#FFFFFF) and **Mist** (#F4F4F4): page and alternate sections.
- **Line** (#DEDEDE), **Field Line** (#8A8A8A): rules and form borders.
- **Muted** (#5E5E5E), **On Dark** (#D4D4D4): secondary text.

### Named Rules
**The Red Means Call Rule.** Red is for the phone and the words "hot". On dark
panels, red words sit on a solid red block so they stay readable.

## 3. Typography

**Display font:** League Gothic (self-hosted), 400, uppercase.
**Body font:** Libre Franklin (self-hosted).

**Character:** signage on a work van, then plain, friendly reading text.

### Hierarchy
- **Display** (clamp 3.6rem to 8.5rem, 0.92): one hero line per page.
- **Headline** (clamp 2.8rem to 5.25rem): section titles.
- **Title** (clamp 2rem to 2.75rem): sub-sections like "Leaking right now?".
- **Body** (17px, 1.55): reading text, lead at about 1.15 to 1.35rem.
- **Label** (0.78rem, 700, 0.16em, uppercase): small lead-ins above headings.

## 4. Layout

Mobile first, 1200px max on desktop, fluid side gutters. Hero photo, a
three-point proof strip, services, "before you call" tips, the 36-town list,
then a tap-through quote form. The call bar stays fixed on phones.

## 5. Elevation & Depth

Flat. No shadows. Depth comes from photo panels and dark charcoal bands.

## 6. Shapes

Almost square: 3px on buttons, none on panels. Small red square bullets in the
proof strip.

## 7. Components

- **Buttons:** red call button with a phone icon; ghost outline on the photo
  hero; charcoal "Next" buttons in the form. All at least 56px tall.
- **Proof strip:** three big caps facts (towns, same-day, every type).
- **Quote form:** one question per step, tap to choose, then contact details.
- **Call bar:** fixed red "call" plus a smaller "quote" link on phones.

## 8. Do's and Don'ts

### Do:
- **Do** keep the phone number one tap away on every screen.
- **Do** use Kyle's real photos and real town names.
- **Do** keep red for calling and heat only.

### Don't:
- **Don't** invent reviews, star ratings or years in business.
- **Don't** add rounded, soft or pastel styling; it breaks the van-door look.
- **Don't** hand-edit the HTML; change `build.py` and rebuild.
