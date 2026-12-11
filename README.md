# ABSURD.AI — Conceptual Art & Surrealist Ready-Made Studio

A desktop-first conceptual art studio web application that transforms everyday objects into museum-grade ready-made sculptures with minimalist studio cyclorama lighting, White Cube plinth staging, optional Anti-Gravity physics, Stage 2 locked-layer editing, and multi-tier archival & kinetic micro-motion exports.

## Live Web App (GitHub Pages)

- **Run Online:** https://illsound-cmd.github.io/absurd-ai/
- `docs/index.html` is a zero-build, zero-dependency standalone HTML version of the studio (with statically compiled Tailwind CSS, inline sculpture plates, and bundled `gifenc` GIF encoding) that runs directly on GitHub Pages or locally in any browser.

## Features

- **3-Column Dark Studio Workspace (`Figma` / `Blender` Aesthetic)**
  - **01 // Object Config**: 15 conceptual themes (`TH-01`–`TH-15`), **2,569 bilingual (EN / RU) ready-made objects** across 20 physical categories with category filter, instant EN/RU search, random object dice, and custom text entry, 4 conceptual art principles (*Dysfunctional Utility*, *Context Clash*, *Object Hybridization*, *Scale Inversion*), **White Cube Gallery** vs. **Studio Cyclorama** (7-swatch Color Matrix), **Anti-Gravity Mode** (`ZERO-G` / `1G`), and deterministic seed lock/reroll.
  - **Art Canvas**: Live DPR-scaled Canvas 2D studio compositor supporting `1:1` Square, `9:16` Story, and `3:4` Classic aspect ratios, toggleable **Curator Plaque** overlay, collapsible **Master Image Prompt** inspector, one-click **`Copy MJ v9`** formatted prompt export (`--ar <ratio> --v 9 --style raw --no ...`), and live **Kinetic** physics preview.
  - **02 // Layer Manager (Stage 2 Editor)**: Editable `BASE`, `MODIFIER`, and `DETAIL` component cards with quick-swap chips and per-layer **Lock / Freeze** toggles for selective regeneration (including Stage 2 image-to-image reference editing with Nano Banana) under the preserved seed.
- **Curator & Artist Engine**
  - Built-in deterministic Curator lexicon (`mulberry32`) + 8 photorealistic studio sculpture plates split into 800×800 WebP assets (`public/artworks/`, `src/data/plates/`, and self-contained inline `docs/index.html`).
  - Browser-side & Next.js live synthesis via **Google Gemini Nano Banana** (`gemini-nano-banana-3` up to `8K`, `gemini-nano-banana-2.1`, `gemini-3-pro-image`, `gemini-3.1-flash-image`, `gemini-3.1-flash-lite-image`, `gemini-2.5-flash-image`, custom model override, and optional Gemini 2.5 Flash Live AI Curator), plus optional OpenAI (`gpt-4o-mini` / `gpt-image-1`) and Fal.ai (`flux/dev`) routing in the Next.js server mode.
- **03 // Multi-Tier Export & Kinetic Engine**
  - **Digital**: Lossless `PNG`, quality-adjustable `JPG` (with optional Curator Plaque stamp), and **`Copy MJ v9`** Midjourney v9 prompt string.
  - **Print / Exhibition**: Standards-compliant 300-DPI uncompressed 24-bit RGB Baseline `TIFF` (`.tif`) and archival A4 Exhibition Sheet `PDF` (`.pdf`).
  - **Recipe**: Reproducible `.json` manifest containing prompt, seed, theme, studio stage hex, and layers.
  - **Kinetic GIF**: 32-frame seamless loop encoding (`Anti-Gravity Levitation`, `Minimalist Drift`, `3D Studio Parallax`) powered by `gifenc`.

## Tech Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State**: Zustand
- **Icons & Media**: Lucide React, Canvas 2D, `gifenc`, `jsPDF`

## Local Quickstart

```bash
npm install
npm run dev
```

To create and run a production build:

```bash
npm run build
npm run start
```
