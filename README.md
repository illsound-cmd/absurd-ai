# ABSURD.AI — Conceptual Art & Surrealist Ready-Made Studio

A desktop-first conceptual art studio web application that transforms everyday objects into museum-grade ready-made sculptures with minimalist studio cyclorama lighting, White Cube plinth staging, optional Anti-Gravity physics, Stage 2 locked-layer editing, and multi-tier archival & kinetic micro-motion exports.

## Live Web App (GitHub Pages)

- **Run Online:** https://illsound-cmd.github.io/absurd-ai/
- `docs/index.html` is a zero-build, zero-dependency standalone HTML version of the studio (with statically compiled Tailwind CSS, inline sculpture plates, and bundled `gifenc` GIF encoding) that runs directly on GitHub Pages or locally in any browser.

## Features

- **3-Column Dark Studio Workspace (`Figma` / `Blender` Aesthetic)**
  - **01 // Object Config**: 15 conceptual themes (`TH-01`–`TH-15`), searchable 30-object catalog + custom text entry, 4 conceptual art principles (*Dysfunctional Utility*, *Context Clash*, *Object Hybridization*, *Scale Inversion*), **White Cube Gallery** vs. **Studio Cyclorama** (7-swatch Color Matrix), **Anti-Gravity Mode** (`ZERO-G` / `1G`), and deterministic seed lock/reroll.
  - **Art Canvas**: Live DPR-scaled Canvas 2D studio compositor supporting `1:1` Square, `9:16` Story, and `3:4` Classic aspect ratios, toggleable **Curator Plaque** overlay, collapsible **Master Image Prompt** inspector, and live **Kinetic** physics preview.
  - **02 // Layer Manager (Stage 2 Editor)**: Editable `BASE`, `MODIFIER`, and `DETAIL` component cards with quick-swap chips and per-layer **Lock / Freeze** toggles for selective regeneration under the preserved seed.
- **Curator & Artist Engine**
  - Built-in deterministic Curator lexicon (`mulberry32`) + 8 photorealistic studio sculpture plates split into lazy-loaded 800×800 WebP chunks (`public/artworks/` & `src/data/plates/`).
  - Optional live LLM & diffusion API routing (`Google Gemini / Imagen 3`, `OpenAI GPT-4o / gpt-image-1`, `Fal.ai Flux Dev`) configurable in Studio Engine settings.
- **03 // Multi-Tier Export & Kinetic Engine**
  - **Digital**: Lossless `PNG` and quality-adjustable `JPG` (with optional Curator Plaque stamp).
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
