# StoryPilot AI — Project Specification Document
### Version 1.0 | MVP Build Plan
---

## One-Line Description
An AI-powered content co-pilot for short-form cinematic storytelling channels that automates topic research, script generation, asset finding, caption creation, and publishing metadata — while keeping the creator in control at every creative decision point.

---

## Problem Statement
Creating one 20–25 second YouTube Short requires 4–6 hours of repetitive work: finding the right topic, researching facts, writing a hook-driven script, hunting for relevant footage, formatting captions, and generating titles and hashtags. This pipeline is largely mechanical and can be significantly accelerated with AI — without removing the creator's creative judgment.

---

## Solution
StoryPilot AI is a semi-automatic web dashboard where a creator inputs their channel style once, and the system handles all research, writing, and organization tasks. The creator makes every creative call. The AI does every repetitive task.

---

## Core Philosophy
- **Semi-automatic, not fully automatic** — AI proposes, human decides at every step
- **Free to run** — entirely built on free-tier APIs and open-source tools
- **Modular** — each module works independently and outputs to the next
- **General product, specific demo** — works for any channel, defaults to StorycraftX config

---

## System Architecture Overview

```
[Channel Config] → [Topic Engine] → [Backstory Research]
       → [Script Generator] → [Asset Finder]
            → [Caption Generator] → [Assembler]
                 → [Publishing Pack]
```

Each arrow is a user checkpoint. Nothing moves to the next stage without user confirmation.

---

## Module Breakdown

---

### MODULE 1 — Channel Config
**Purpose:** Store the channel's identity so every other module uses it automatically. Set once, loaded every session.

**What it captures:**
- Channel name and niche description
- Content categories (e.g. athlete scandals, crime, historical figures)
- Target video length in seconds
- Script word count target
- Hook style preferences (contrast, survival, reversal, question, stat)
- Narrator voice description (e.g. cold, cinematic, short punchy sentences)
- Emotion tones available (dark, mysterious, tragic, triumphant, shocking)
- Caption style rules (ALL-CAPS, bold emphasis words)
- Upload frequency goal
- Content guardrails (what to never do — unverified claims, speculation as fact, etc.)

**Output:** A saved `channel_config.json` that all other modules read from.

**User action:** Fill in once. Edit anytime.

---

### MODULE 2 — Topic Engine
**Purpose:** Generate a batch of relevant, emotionally strong video topic ideas based on trending data or a user-provided seed.

**Two input modes:**
1. **Trending mode** — pulls current trending topics from Google Trends (pytrends), filters for channel-relevant categories using LLM
2. **Specific mode** — user types a person, event, or keyword; LLM expands it into 5–10 topic angles

**What LLM outputs per topic:**
- Topic title (e.g. "Ben Johnson — The Man Who Stole an Olympic Gold")
- One-line hook preview
- Emotional category (dark / triumphant / mysterious etc.)
- Why it fits the channel (one sentence)
- Estimated audience recognition score (High / Medium / Low)

**User action:** Review the list. Pick one topic to proceed. Can regenerate.

---

### MODULE 3 — Backstory Research
**Purpose:** Automatically gather verified facts about the selected topic so the script is accurate and grounded.

**How it works:**
- LLM performs web research on the selected topic
- Extracts: key people involved, timeline of events, turning point, consequence/payoff
- Adds proper dates where available
- Flags any claims that are disputed or unverified
- Structures output as: Background → Rise → Turning Point → Consequence

**Output shown to user:**
- Structured fact sheet (bullet points with dates)
- Source references listed
- Any flagged uncertain claims highlighted in a different color

**User action:** Review facts. Edit, remove, or add any information before scripting begins. This step prevents hallucinated scripts.

---

### MODULE 4 — Script Generator
**Purpose:** Generate multiple hook-driven script variants based on the confirmed facts and channel style.

**User sets before generation:**
- Emotion tone (dark / mysterious / triumphant / tragic — from config options)
- Pacing style (slow build / fast punchy / mid-balanced)
- Whether to include a closing question (yes / no)
- Target word count (auto-calculated from video length, e.g. 65–80 words for 25 sec)

**Script structure enforced by LLM (mandatory for all variants):**
```
HOOK     → First 2–3 seconds. Shocking, curious, or contrasting opening line.
STORY    → Core facts, emotional beats, key turning point. Fast paced.
PAYOFF   → The consequence, result, or reveal. Satisfies the tension from the hook.
```

**Hook formula templates available:**
- Contrast Hook: "Everyone knew him as ___. Nobody knew he was ___."
- Survival Hook: "They [action] him. Then [action] him. He still survived."
- Reversal Hook: "In [year] he had everything. By [year] he had nothing."
- Question Hook: "What really happened the night ___ died?"
- Stat Hook: "[Number]. That's all it took to [shocking result]."

**Output:** 5 complete script variants shown side by side with word count and estimated duration per variant.

**User action:** Pick one. Edit freely in an inline text box. Confirm final script.

---

### MODULE 5 — Asset Finder
**Purpose:** Find relevant YouTube video clips for each scene/sentence of the final script.

**How it works:**
- LLM reads the final script and breaks it into scenes (one per sentence or beat)
- For each scene, LLM generates 1–2 specific YouTube search queries
  - e.g. Script line: "Johnson crossed the finish line" → Query: "Ben Johnson 1988 Olympics 100m finish"
- yt-dlp runs each search query and downloads the top 2 results per query
- Minimum 8 clips total, no duplicate sources

**What user sees:**
- A grid of downloaded clips with their search query shown above each
- Video preview for each clip
- A simple timeline drag handle per clip to mark start and end point (trim selection)

**User action:** For each scene, select which clip to use. Set trim points (drag handles). Confirm all selections before assembly.

**Technical note:** Original audio is automatically stripped from all clips at this stage. No audio from any source clip will carry into the final output.

---

### MODULE 6 — Caption Generator
**Purpose:** Convert the final confirmed script into properly formatted captions ready for Capcut import.

**How it works:**
- Final script is split into caption lines (by punctuation and natural breath points)
- LLM formats each line in ALL-CAPS
- LLM marks emphasis words per line (e.g. `[EM]DEAD[/EM]` for manual bolding in Capcut)
- Auto-calculates approximate timestamp per caption line based on word count and pacing setting

**Output formats:**
- `.SRT file` — importable into Capcut, CapCut auto, or any editor
- Plain text block — copy-paste fallback
- Emphasis markers listed separately for manual application

**User action:** Download the .SRT file. Import into Capcut. Apply bold/emphasis manually. No editing UI needed in the system.

---

### MODULE 7 — Assembler
**Purpose:** Stitch all selected and trimmed clips into a single rough-cut video file with background music suggestion.

**How it works:**
- FFmpeg assembles clips in scene order using user-confirmed trim timestamps
- All original audio is stripped (applied at Module 5 stage)
- LLM recommends BGM based on the script's dominant emotion tag:
  - Dark/mystery → suggests search terms for Freesound (e.g. "dark cinematic tension loop")
  - Tragic → "emotional piano underscore"
  - Triumphant → "epic orchestral rise"
- BGM is not auto-applied — user downloads recommended track and adds in Capcut
- Impact sound placement markers are noted in a simple text list (e.g. "Impact sound at 0:03, 0:09, 0:17")

**Output:** A rough-cut `.mp4` file with no audio, correct clip order and durations, ready for Capcut voiceover + BGM overlay.

**User action:** Open in Capcut. Add AI voiceover (manually recorded or Capcut TTS). Apply BGM. Apply captions from Module 6. Add sound effects at marked timestamps.

---

### MODULE 8 — Publishing Pack
**Purpose:** Generate all upload metadata so nothing has to be manually written at publish time.

**What LLM generates:**
- **5 video title options**, each using a different hook style, ranked by predicted click appeal
- **Hashtag set** — 10–15 hashtags, mix of broad (#shorts #viral) and niche (#truecrime #sportscandal)
- **Pinned comment** — either a curiosity question or a shocking fact not in the video (drives comment engagement)
- **Video description** — 2–3 line description optimized for search

**Optional:** Direct upload to YouTube via YouTube Data API v3 (requires one-time Google OAuth login). User can skip and upload manually.

**User action:** Copy titles, hashtags, description, and pinned comment. Paste into YouTube upload form. Or click upload button if connected.

---

## Full User Flow Summary

```
1. Set up channel config (once)           → SAVE CONFIG
2. Generate topic batch                   → PICK TOPIC
3. Auto-research backstory                → VERIFY FACTS
4. Generate 5 script variants             → PICK + EDIT SCRIPT
5. Auto-find and download clips           → SELECT + TRIM CLIPS
6. Auto-generate captions (.SRT)          → DOWNLOAD .SRT
7. Auto-assemble rough-cut video          → DOWNLOAD .MP4
8. Generate publishing pack              → COPY METADATA / UPLOAD
   [Manual step: Capcut voiceover + BGM + captions + effects]
```

**Estimated time savings per video:**
- Old workflow: 4–6 hours
- With StoryPilot AI: ~45–60 minutes (mostly clip selection + Capcut work)

---

## Tech Stack

| Layer | Tool | Cost |
|---|---|---|
| LLM (script, research, metadata) | Google Gemini API | Free tier |
| Trend research | pytrends | Free |
| Web research (backstory) | Gemini with web grounding | Free |
| YouTube clip download | yt-dlp (Python library) | Free |
| Video assembly | MoviePy + FFmpeg | Free / Open source |
| Background music | Freesound API | Free with account |
| Caption export | Python SRT library | Free |
| YouTube upload | YouTube Data API v3 | Free (10,000 units/day) |
| Frontend dashboard | React + Tailwind CSS | Free |
| Backend API | Python + FastAPI | Free |
| Frontend hosting | Vercel | Free |
| Backend hosting | Run locally OR Render free tier | Free |

**Total infrastructure cost: ₹0**

---

## MVP Scope — What Gets Built First

### IN (Version 1.0)
- Module 1: Channel Config
- Module 2: Topic Engine
- Module 3: Backstory Research
- Module 4: Script Generator (full — all 5 variants, hook formulas, pacing)
- Module 6: Caption Generator
- Module 8: Publishing Pack

**Reason:** These 6 modules are pure LLM + Python. No video handling. Immediately useful. Can run from day one for real StorycraftX videos. Demonstrates: LLM APIs, prompt engineering, structured output, Python, web integration.

### IN (Version 1.5)
- Module 5: Asset Finder (yt-dlp integration + clip preview grid)
- Module 7: Assembler (FFmpeg assembly + BGM suggestion)

**Reason:** Requires more infrastructure (file handling, video processing). Build after core pipeline is stable.

### OUT OF SCOPE (intentionally)
- Automated voiceover (manual in Capcut — better quality, creator's brand voice)
- Automated editing suggestions (too vague, too broad)
- Full auto-upload (optional feature, not core)

---

## What This Project Demonstrates for Zensar JD

| Zensar Requirement | StoryPilot AI Coverage |
|---|---|
| Work with LLM APIs (OpenAI, Claude, Hugging Face) | Gemini API for all generation tasks |
| Implement RAG pipelines | Backstory research: web data → context → script |
| Embedding-based search | Topic similarity ranking across generated ideas |
| Integrate AI into web applications | React dashboard controlling full pipeline |
| Python APIs | yt-dlp, pytrends, Freesound, YouTube Data API |
| JavaScript / Node.js / React | Frontend dashboard |
| NLP | Script structure, caption splitting, sentiment/emotion tagging |
| End-to-end system design | Complete 8-module pipeline with data flow |
| Document experiments and findings | README with real StorycraftX output examples |

---

## Folder Structure (High Level)

```
storypilot-ai/
│
├── backend/
│   ├── config/          # Channel config storage
│   ├── modules/
│   │   ├── topic_engine.py
│   │   ├── backstory_research.py
│   │   ├── script_generator.py
│   │   ├── asset_finder.py
│   │   ├── caption_generator.py
│   │   ├── assembler.py
│   │   └── publishing_pack.py
│   ├── llm/             # Gemini API wrapper
│   └── main.py          # FastAPI entry point
│
├── frontend/
│   ├── src/
│   │   ├── pages/       # One page per module step
│   │   ├── components/  # Reusable UI components
│   │   └── App.jsx
│   └── package.json
│
├── assets/              # Downloaded clips stored here temporarily
├── outputs/             # Final assembled videos + SRT files
├── channel_config.json  # Saved channel configuration
├── README.md            # Project documentation with real examples
└── requirements.txt     # Python dependencies
```

---

## Build Order (Week by Week)

| Week | What to Build | Why |
|---|---|---|
| Week 1 | Module 1 (Config) + Module 4 (Script Generator) | Immediately useful. Can test with real StorycraftX scripts. |
| Week 2 | Module 8 (Publishing Pack) + Module 6 (Captions) | Easy LLM tasks. Adds immediate daily value. |
| Week 3 | Module 2 (Topic Engine) + Module 3 (Backstory) | Adds research layer. Pipeline now complete from topic to publish pack. |
| Week 4 | Module 5 (Asset Finder) — yt-dlp + preview UI | Harder. Video file handling. Build after core is stable. |
| Week 5 | Module 7 (Assembler) — FFmpeg + rough cut | Final piece. Makes it a full end-to-end system. |

---

## README Strategy (for GitHub)

The README should include:
- Project description and problem statement
- Architecture diagram
- Demo GIF of the dashboard in action (record after Week 3)
- Real example: Rasputin or Ben Johnson script generated by the system
- Real output: caption .SRT file and publishing pack from a real video
- Tech stack table
- Setup instructions
- "Used for StorycraftX YouTube channel" — link to real channel

The real channel output is the proof. No recruiter will question authenticity when there's a live YouTube channel using the tool.

---

*Document Version: 1.0 | Project: StoryPilot AI | Creator: Adish Patil*
