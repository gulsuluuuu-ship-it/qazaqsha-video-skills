# Скиллы для видео на казахском языке

Скиллы для Claude Code на казахском языке: сценарии, монтаж, субтитры, обложки, интро и подготовка видео для YouTube.

[Қазақша](README.md)

## Скиллы

| Скилл | Что делает |
|---|---|
| [video-scenariy](skills/video-scenariy/SKILL.md) | Пишет сценарии на казахском для Reels, Shorts и YouTube |
| [video-promt-zhazu](skills/video-promt-zhazu/SKILL.md) | Готовит покадровые промты для ИИ-видео (Veo, Kling, Runway) |
| [video-montazh](skills/video-montazh/SKILL.md) | Вырезает паузы, выравнивает звук, выводит видео в 9:16 или 16:9 |
| [video-subtitr](skills/video-subtitr/SKILL.md) | Делает субтитры на казахском или русском и накладывает их на видео |
| [youtube-format](skills/youtube-format/SKILL.md) | Готовит название, описание, главы и теги |
| [youtube-oblozhka](skills/youtube-oblozhka/SKILL.md) | Делает обложки через Canva |
| [video-intro](skills/video-intro/SKILL.md) | Делает короткие интро |
| [kino-3d](skills/kino-3d/SKILL.md) | Придаёт сцене Three.js кинематографичный вид |

## Установка

1. Нажмите **Code → Download ZIP** на этой странице и распакуйте архив.
2. Скопируйте нужную папку из `skills` в папку скиллов Claude Code:
   - Windows: `C:\Users\<имя>\.claude\skills\`
   - macOS, Linux: `~/.claude/skills/`
3. Перезапустите Claude Code и попросите, например: «Рилске сценарий жаз».

## Что понадобится

- Для монтажа и субтитров: [ffmpeg](https://ffmpeg.org). Для вырезания пауз нужен ещё Python 3.
- Для автоматического распознавания речи: Whisper.
- Для обложек: коннектор Canva, подключённый к Claude.
- Для 3D-видео: Node.js, Playwright и ffmpeg.

## О проекте

Скиллы созданы с помощью Claude. Проект новый, поэтому возможны ошибки. Если нашли ошибку или есть идея, напишите в **Issues**.

Лицензия: [MIT](LICENSE).
