---
name: "video-montazh"
description: "Шикі видеоны Claude Code арқылы ffmpeg-пен монтаждайды: кідірістерді кесу, дыбысты теңестіру, 9:16 рилс не 16:9 YouTube етіп шығару."
---

# Видео монтаж (ffmpeg арқылы)

Бұл скилді Claude өзі жазған (2026 ж. желтоқсан). Мақсаты — пайдаланушы шикі видеоны бергенде, оны дайын рилс не YouTube видеосына айналдыру. Пайдаланушы "монтажда", "видеоны қи", "паузаларды кес", "raw видео" десе қолдан.

## Бастамас бұрын
1. `ffmpeg -version` және `ffprobe -version` бар-жоғын тексер. Жоқ болса, орнатуды пайдаланушыдан сұра (macOS: `brew install ffmpeg`, Windows: `winget install ffmpeg`).
2. Түпнұсқа файлға ешқашан жазба. Барлық нәтиже `out/` папкасына түседі.
3. Видео туралы мәлімет ал:
   `ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate -of json INPUT`
4. Пайдаланушыдан бір рет сұра (айтпаған болса): қай формат керек (9:16 рилс / 16:9 YouTube / екеуі де), ұзақтығы қанша болу керек.

## Қадамдар

### 1. Үнсіз жерлер мен кідірістерді кесу
`cut_silence.py` скриптін қолдан. Ол жұмыс папкасында жоқ болса, алдымен осы скилдің соңындағы «cut_silence.py скрипті» бөлімінен көшіріп, файл етіп жаз:
```
python3 cut_silence.py INPUT out/cut.mp4 --threshold -35 --min-silence 0.6 --pad 0.15
```
- `--threshold` — dB, одан төмен дыбыс үнсіздік саналады (шулы бөлмеде -30, тыныш бөлмеде -40).
- `--min-silence` — осыдан ұзын үнсіздік кесіледі (секунд).
- `--pad` — сөздің басы-аяғы кесілмес үшін қалдырылатын қор.
Скрипт алдымен қай жерлер кесілетінін тізіп шығарады. Нәтиже тым «жұлмаланып» шықса, `--min-silence` мәнін үлкейт.

### 2. Қате дубльдерді алып тастау
Пайдаланушы қай жерін алып тастау керегін айтса (мысалы «1:20–1:35 керек емес»), сол бөліктерді кесіп, қалғанын біріктір:
```
ffmpeg -i out/cut.mp4 -vf "select='not(between(t,80,95))',setpts=N/FRAME_RATE/TB" -af "aselect='not(between(t,80,95))',asetpts=N/SR/TB" out/clean.mp4
```

### 3. Дыбысты теңестіру
```
ffmpeg -i out/clean.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy out/loud.mp4
```
(-14 LUFS — Instagram мен YouTube үшін қалыпты деңгей.)

### 4. Форматқа келтіру
- 9:16 рилс (1080×1920), ортасынан қиып:
  `ffmpeg -i out/loud.mp4 -vf "crop=ih*9/16:ih,scale=1080:1920" -c:a copy out/reel_9x16.mp4`
- 16:9 YouTube (1920×1080), тік видеоны бұлыңғыр фонмен:
  `ffmpeg -i out/loud.mp4 -filter_complex "[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=20[bg];[0:v]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0" -c:a copy out/youtube_16x9.mp4`

### 5. Тексеру
- `ffprobe` арқылы ұзақтығын, өлшемін тексер.
- Әр 10 секундтан бір кадр шығарып қара: `ffmpeg -i FILE -vf fps=1/10 out/check_%03d.jpg`
- Пайдаланушыға: түпнұсқа ұзақтығы → жаңа ұзақтығы, не кесілгені, файлдар қайда екенін қысқа айт.

## Ережелер
- Түпнұсқаны өшірме, үстінен жазба.
- Музыка қоссаң, тек пайдаланушы берген не авторлық құқығы еркін музыканы қос.
- Субтитр керек болса — `video-subtitr` скилін қолдан.

## cut_silence.py скрипті
```python
#!/usr/bin/env python3
"""Видеодағы үнсіз жерлерді ffmpeg silencedetect арқылы тауып, кесіп тастайды.
Claude жазған. Қолданылуы:
  python3 cut_silence.py INPUT OUTPUT [--threshold -35] [--min-silence 0.6] [--pad 0.15]
"""
import argparse, re, subprocess, sys

def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "default=nw=1:nk=1", path], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())

def silences(path, threshold, min_sil):
    proc = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af",
                           f"silencedetect=noise={threshold}dB:d={min_sil}", "-f", "null", "-"],
                          capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", proc.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", proc.stderr)]
    return list(zip(starts, ends + [None] * (len(starts) - len(ends))))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input"); ap.add_argument("output")
    ap.add_argument("--threshold", type=float, default=-35)
    ap.add_argument("--min-silence", type=float, default=0.6)
    ap.add_argument("--pad", type=float, default=0.15)
    a = ap.parse_args()
    total = duration(a.input)
    keep, cur = [], 0.0
    for s, e in silences(a.input, a.threshold, a.min_silence):
        e = total if e is None else e
        cut_from, cut_to = s + a.pad, e - a.pad
        if cut_to - cut_from <= 0.05:
            continue
        if cut_from > cur:
            keep.append((cur, cut_from))
        cur = cut_to
    if cur < total:
        keep.append((cur, total))
    if not keep:
        sys.exit("Сақталатын бөлік табылмады — threshold мәнін тексеріңіз.")
    removed = total - sum(e - s for s, e in keep)
    print(f"Ұзақтығы: {total:.1f} с → {total - removed:.1f} с ({removed:.1f} с кесіледі, {len(keep)} бөлік)")
    for s, e in keep:
        print(f"  сақталады: {s:.2f}–{e:.2f}")
    expr = "+".join(f"between(t,{s:.3f},{e:.3f})" for s, e in keep)
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", a.input,
                    "-vf", f"select='{expr}',setpts=N/FRAME_RATE/TB",
                    "-af", f"aselect='{expr}',asetpts=N/SR/TB", a.output], check=True)
    print("Дайын:", a.output)

if __name__ == "__main__":
    main()
```