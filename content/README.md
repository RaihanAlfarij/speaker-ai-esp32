# Content: the "Asisten Pintar" series

The build is published as a short-video series on Instagram and TikTok ([@raihan.alfarij](https://www.instagram.com/raihan.alfarij/)). *Asisten Pintar* means "smart assistant". Each episode is a faceless voice-over documentary of one real progress step, with one payoff you can see or hear. This folder holds the planning. The documents are in Indonesian.

| Path | Contents |
|---|---|
| [`plan.md`](plan.md) | Content plan in short: format, the two tracks (progress episodes and filler clips), the phase 2 episode map, export standards |
| [`episodes/`](episodes/) | One brief per episode: shot list, voice-over script, edit notes, caption, results |
| [`arsip/`](arsip/README.md) | Abandoned plans, templates and early vlog scripts. Not a reference |

Detailed status and data: [`docs/catatan/konten.md`](../docs/catatan/konten.md). The videos are edited by writing CapCut draft files with the Claude Code skill in [`.claude/skills/vo-dokumenter-capcut/`](../.claude/skills/vo-dokumenter-capcut/SKILL.md).

## Episodes

| Episode | Title (translated) | Files |
|---|---|---|
| EP 01–06 | Early vlogs and the phase 1 recap | [`arsip/`](arsip/README.md) |
| EP 07 | Phase 2 begins: a brain of its own | [`ep-07.md`](episodes/ep-07.md) |
| EP 08 | The new brain speaks for the first time | [`ep-08.md`](episodes/ep-08.md) |
| EP 09 | It knows today's gold price | [`ep-09.md`](episodes/ep-09.md) |
| EP 10 | My DIY speaker refuses to be called Jason | [`ep-10.md`](episodes/ep-10.md) · [script](episodes/ep-10-naskah.md) · [footage list](episodes/ep-10-inventaris.md) |
| EP 11 | My DIY speaker can play music now | [`ep-11.md`](episodes/ep-11.md) · [footage list](episodes/ep-11-inventaris.md) |
| EP 12 | My DIY speaker gets drivers from a broken speaker | [`ep-12.md`](episodes/ep-12.md) · [script](episodes/ep-12-naskah.md) · [footage list](episodes/ep-12-inventaris.md) · [sound analysis](episodes/ep-12-analisis-suara.md) |
| EP 13 | Five hours of soldering. Will it turn on? | [`ep-13-15-storytelling.md`](episodes/ep-13-15-storytelling.md) · [script](episodes/ep-13-story-naskah.md) · [POV version, no voice-over](episodes/ep-13.md) |
| EP 14 | I pull the power cable. Does Dexter die? | [`ep-13-15-storytelling.md`](episodes/ep-13-15-storytelling.md) · [script](episodes/ep-14-story-naskah.md) |

## Not in git

Raw and exported media are too big for git and are ignored:

| Folder | Contents |
|---|---|
| `Footage/` | Raw footage per episode. Don't move or rename the episode folders: the CapCut drafts use absolute paths into them |
| `Hasil/` | Exported episodes and masters |
| `_analisis-claude/` | Working files from video analysis |
| `kit-audio/` | Fixed audio kit (background music + SFX). Planned, not created yet |
