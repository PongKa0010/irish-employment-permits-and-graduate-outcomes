# Screencast voice-over

The video is 4:25 and silent. Each block below starts when the thing it talks about appears on screen,
and must finish before the next block starts. Every block has a second or two to spare at an easy pace.
Calm, clear and unhurried, like explaining the work to a lecturer across a desk.

## How to record

1. **Where:** a small quiet room with soft things around (a bedroom beats a kitchen). Phone or laptop
   about a hand's width from your mouth, slightly to the side so "p" and "b" don't pop.
2. **App:** Voice Memos (iPhone or Mac) or QuickTime (File > New Audio Recording). Either is fine.
3. **One clip per block.** Press record, wait half a second, read the block, wait half a second, stop.
   If you stumble, just record that block again. Nobody has to do it in one take.
4. **Name each clip by its block number:** `01.m4a`, `02.m4a`, ... `14a.m4a` to `14f.m4a`, ... `23.m4a` (28 clips). Same voice level each time:
   don't move the mic between clips.
5. **Practise with the cue video first.** `out/screencast_cues.mp4` has this script as subtitles
   (QuickTime: View > Subtitles > English). Play it once, read along out loud, and you'll feel the pace.
   `out/screencast_guide_voice.mp4` is the same video read by the Mac's computer voice: it shows the
   timing only. Your real voice can be a little quicker and should sound far more natural.
6. **Send:** put all the clips in one folder and share it (Google Drive, WhatsApp as files, or AirDrop).
   They go in `video/vo/`, then `python3 add_voice.py` starts each clip's speech on the frame its visual
   appears, levels the voice and writes `out/screencast_voice.mp4`. A clip that would run into the next
   one gets its long pauses tightened, then a small speed-up (at most 10%). Missing clips are skipped.

**Speaker:** Sami records every clip.

**Delivery cues:** *(slow)* slow down, this matters · *(beat)* a short pause · *(smile)* let it sound warm.
Numbers are written as digits: say them naturally (2017 is "twenty seventeen", 4.6 is "four point six").

## Title and question

**01 · 0:00 to 0:10** · *Title appears.* Warm, relaxed, like the first line of a conversation.

> Hi, I'm Sami. So, with Zhou Hao, I wanted to find out who is actually filling Ireland's jobs: its own graduates, or workers from overseas?

**02 · 0:10 to 0:16** · *The big orange number counts up.* Slightly surprised.

> In 2017, 11,000 permits. By 2022, almost 40,000.

**03 · 0:17 to 0:22** · *The graduates line appears.*

> And every year, about 33,000 Irish students graduate.

**04 · 0:23 to 0:29** · *"Our question" fills the screen.* *(slow)* Let it land.

> So which sectors depend on permit workers instead of graduates, and is that changing?

## Data

**05 · 0:30 to 0:49** · *Raw, silver, gold boxes build left to right.* Matter of fact.

> To find out, we worked through 31 files from 5 public bodies, and most of them were Excel sheets that change their layout every year.
> So we cleaned everything in pandas, in 3 layers: raw files, cleaned tables, and small tables that each answer one question.

**06 · 0:50 to 1:00** · *The counter runs up to 62.* A little proud.

> And every number had to add up. We wrote 62 checks that re-add the published totals, and they actually caught 2 errors in our own brief.

## Exploration

**07 · 1:01 to 1:08** · *First draft chart (permits per year).*

> Our first drafts showed something big: permits more than tripled from 2017, and peaked in 2022.

**08 · 1:09 to 1:17** · *Second draft (graduates against permits).*

> In 2019, permits were already half the number of Irish graduates, and 3 times the international ones.

**09 · 1:18 to 1:25** · *Third draft (graduates who stay).*

> And most international graduates didn't show up in Irish records a year later.

**10 · 1:26 to 1:29** · *"So we narrowed it down".* Short. A turning point.

> So we narrowed it down to one question.

## Design

**11 · 1:31 to 1:35** · *The paper sketch appears.*

> It started on paper: graduates left, permits right.

**12 · 1:36 to 1:41** · *The static draft appears.*

> A static draft worked, but it was stuck in one year.

**13 · 1:42 to 1:49** · *The interactive page appears.*

> But the story needed movement, so we made it an interactive page that moves through time.

*Six design choices light up one by one: one short clip each (14a to 14f).*

**14a · 1:51 to 1:54** · *First choice lights up.*

> One fixed scale, so bars stay honest.

**14b · 1:55 to 1:58** · *Second choice.*

> Sectors ranked by permits per graduate.

**14c · 1:59 to 2:01** · *Third choice.*

> Above the line, permits outnumber graduates.

**14d · 2:02 to 2:05** · *Fourth choice.*

> Cyan and orange, safe for colour blindness.

**14e · 2:06 to 2:09** · *Fifth choice.*

> Estimates clearly marked after 2023.

**14f · 2:10 to 2:13** · *Sixth choice.*

> And 4 story steps to lead the way.

## Live demo

**15 · 2:15 to 2:28** · *The real page; play runs 2020 to 2026.* Slightly livelier.

> This is the live page. When I press play, you can see the dashed line going down as more sectors cross it.
> From 2024, the graduate bars are estimates.

**16 · 2:29 to 2:43** · *Story steps get clicked.*

> The story steps walk you through it: 4 sectors in 2020, the peak in 2022, and 9 by 2023.
> Each one jumps to that year and explains what changed.

**17 · 2:44 to 2:59** · *Hovering ICT, then health, agriculture, industry.*

> If you hover over any sector, it explains itself. ICT in 2022 had 4.6 permits for every new graduate.
> And each card shows both counts, the change, and the trend.

**18 · 3:00 to 3:12** · *Keyboard only.*

> It also works without a mouse. Arrow keys change the year, Tab goes into the chart,
> and up and down move through the sectors.

**19 · 3:14 to 3:31** · *The folded table opens and switches views.* Calm.

> And if you want the exact figures, there's a plain table folded underneath.
> You can switch between permits, graduates, and permits per graduate, and the estimates are clearly marked.

## Findings, limits, close

**20 · 3:33 to 3:46** · *"4 → 9" appears.* *(slow)* This is the main point.

> So, what did we find? *(beat)* In 2020, permit workers outnumbered new graduates in 4 of 14 sectors.
> *(beat)* By 2023, that more than doubled, to 9.

**21 · 3:47 to 3:56** · *Health card, then the graduates-finding-work card.*

> Health alone took over 10,000 permits in 2023. *(beat)* But graduates are not being left behind: 81% are working within a year.

**22 · 3:58 to 4:15** · *Three limit cards, one at a time (4:03, 4:07).* Honest, not apologetic.

> Of course, there are limits. The two counts can overlap. *(beat)* Permits include renewals, about 1 in 6 before 2020,
> so 9 sectors could really be 8. *(beat)* And graduate data stops at 2023, so the later years are estimates.

**23 · 4:17 to 4:25** · *Closing line on screen.* *(smile)* on the last two words.

> So, in 9 of 14 sectors, overseas hires now outnumber new graduates. *(beat)* From Zhou Hao and me, thank you.

---

## Putting the voice on the video

The final video uses one continuous take, left exactly as recorded. The video is timed to the voice:

```bash
python3 sync_video.py sami-voice-over.mp3  # finds where each line starts -> src/warp.json, public/voice.mp3
npx remotion render src/index.ts Screencast out/screencast.mp4 --crf=16
ffmpeg -i out/screencast.mp4 -i public/voice.mp3 -map 0:v -map 1:a -c copy out/screencast_voice.mp4
```

The take needs a longer pause between lines than inside them; `sync_video.py` prints where each line starts
and how much each stretch of video was slowed or sped up to meet it. (`split_take.py` and `add_voice.py`
are the older route that cuts the take into clips and moves the audio instead.)
