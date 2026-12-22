---
version: alpha
name: Every
description: High-contrast editorial commerce with luxury serif headlines, bold sans-serif utility text, and bright neon accents.
colors:
  primary: "#000000"
  secondary: "#c0f0fb"
  tertiary: "#8cff8a"
  neutral: "#ffffff"
  surface: "#111111"
  on-surface: "#ffffff"
  error: "#ff5a5f"
  border: "#e5e7eb"
  muted: "#a3a3a3"
typography:
  headline-display:
    fontFamily: Signifier
    fontSize: 52px
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0px"
  headline-lg:
    fontFamily: Switzer
    fontSize: 42px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline-md:
    fontFamily: Switzer
    fontSize: 35px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline-sm:
    fontFamily: Signifier
    fontSize: 29px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0px"
  body-lg:
    fontFamily: Switzer
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0px"
  body-md:
    fontFamily: Switzer
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0px"
  body-sm:
    fontFamily: Switzer
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0px"
  label-lg:
    fontFamily: Switzer
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "0px"
  label-md:
    fontFamily: Switzer
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0px"
  label-sm:
    fontFamily: Switzer
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.02em"
  overline:
    fontFamily: Switzer
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.08em"
rounded:
  none: 0px
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
  full: 9999px
spacing:
  xs: 6px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  gutter: 24px
  section: 96px
components:
  button-primary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 48px
  button-secondary:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 48px
  button-tertiary:
    backgroundColor: "transparent"
    textColor: "{colors.neutral}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: 0px
  card:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    rounded: "{rounded.lg}"
    padding: 16px
  input:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: 12px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 8px
---

# Every

## Overview

Every feels like a dark, editorial landing page with a premium media-brand attitude and a startup-product conversion path. The tone is bold, minimal, and high-contrast, with a mix of luxury typography and playful neon accents. It targets a design-conscious, productivity-minded audience that values AI tools, curated bundles, and clear calls to action. Spacing is generous and the layout is intentionally sparse so the headline and primary offer dominate the experience.

## Colors

- **Primary (#000000):** The core ink-black used for the page background, body text, and strong visual contrast. It creates the dramatic stage for the white logo and bright accent colors.
- **Secondary (#c0f0fb):** A pale sky-cyan used for secondary branding moments and the top-right subscribe button in the source. It reads as friendly, lightweight, and editorially polished.
- **Tertiary (#8cff8a):** A vivid neon green used for the main conversion button and the builder pack hero panel. This is the attention-grabbing action color and should remain reserved for key CTAs and highlights.
- **Neutral (#ffffff):** The clean white used for hero text, cards, and reversed surfaces. It balances the dark background and keeps content crisp.
- **Surface (#111111):** A deep charcoal used for elevated dark containers, chips, and cookie/banner-style utilities. It gives form without breaking the black-on-white contrast system.
- **On-surface (#ffffff):** The default text color on dark containers and chips. It should be used whenever content sits on black or charcoal fills.
- **Error (#ff5a5f):** A clear status color for destructive actions or alerts. It is not visually dominant in the screenshot but supports system feedback.
- **Border (#e5e7eb):** A light neutral border for subtle card outlines and separators. In practice, borders are minimal and often nearly invisible.
- **Muted (#a3a3a3):** A secondary text tone for supporting copy like utility links and descriptions. Use it sparingly to keep the hero hierarchy strong.

## Typography

The system combines a refined serif voice with a bold sans-serif utility layer. Signifier is the expressive serif used for the brand wordmark and editorial headlines, while Switzer provides the condensed, modern weight needed for strong campaign messaging and interface text. Headline styles should feel large, punchy, and compact, with tight leading and very little letter spacing; the display treatment is especially important for the main hero line. Body text should stay clean and readable in Switzer, while labels and buttons use medium weight for confidence without appearing heavy. Uppercase and strong title-case treatments work well for short, promotional copy, but avoid excessive tracking unless used for small meta labels.

## Layout & Spacing

The composition is centered and highly asymmetric in emphasis: a minimal top utility bar, a large hero center block, then a featured product panel near the lower fold. Content sits on a full-bleed background with generous whitespace, so the page feels spacious even though the headline is dense and compact. Use a rhythm based on 6px, 12px, 16px, 24px, 32px, and 48px increments, with 96px section breathing room for major vertical separation. Buttons and cards should use generous internal padding, but the overall layout should remain uncluttered and avoid dense multi-column grids unless necessary.

## Elevation & Depth

Depth is intentionally restrained. Most elements rely on tonal contrast rather than heavy shadow, with flat surfaces, subtle borders, and dark-on-dark layering for chips and banners. The main call-to-action stands out through color alone, and the card language should stay crisp and mostly flat. If elevation is needed, use only soft shadowing and keep it secondary to the strong color hierarchy.

## Shapes

The shape language is soft but controlled. Buttons and utility cards use modest radii in the 6px to 8px range, which keeps the interface modern and slightly friendly without becoming playful. The overall feel is architectural and editorial rather than bubbly. Full-pill shapes are appropriate for tags or tiny status chips, but not for primary content containers.

## Components

Buttons should be highly legible and conversion-oriented. `button-primary` uses the neon green tertiary fill, black text, 12px padding, and 48px height for the strongest action. `button-secondary` is lighter and can use white fill with black text for alternate actions like sign-in or secondary purchase paths. `button-tertiary` should be minimal, often text-only, with no border or fill. Button states should preserve the same typographic confidence and avoid dramatic hover effects; subtle opacity or tonal shifts are enough.

Cards should feel like clean editorial surfaces. `card` uses a white background, 8px radius, and 16px padding with little to no shadow. For dark callout panels, prefer `colors.surface` with white text and restrained borders. Inputs should match the card system: white or dark background depending on context, 6px to 8px radius, and comfortable 12px padding.

Chips and compact labels should be pill-shaped or gently rounded, with concise text and strong contrast. They work best as dark tags on dark overlays or as subtle metadata in support areas. Tooltips, banners, and cookie notices should remain low-profile and utility-driven, with rounded corners and simple button treatments. Lists and nav items should be sparse, aligned, and unembellished.

## Do's and Don'ts

- Do keep the page background near-black and let white typography carry the hierarchy.
- Do reserve the neon green tertiary color for primary conversion actions and marquee highlights.
- Do mix Signifier for editorial emphasis with Switzer for UI and campaign copy.
- Do keep corners modest, clean, and consistent across buttons and cards.
- Do render related choices as separate buttons with consistent gaps; use neon green for the selected choice and give each inactive choice its own subtle outline.
- Do use tonal surface contrast instead of a bordered or shadowed shell for date-picker popovers and similar floating utilities.
- Don't introduce heavy shadows or glossy effects that fight the flat, poster-like aesthetic.
- Don't use multiple accent colors at once; the system works because the palette is tightly controlled.
- Don't over-round primary buttons or panels; the brand should feel sharp and premium, not playful.
- Don't crowd the layout with dense content blocks; leave enough negative space for the hero to breathe.
- Don't wrap List/Calendar, Day/Week/Month, Previous/Next, or similar compact controls in an additional outer border or shared segmented-control frame.
