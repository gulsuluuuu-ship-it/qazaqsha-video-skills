# Қазақша видео скилдер

Claude Code-қа арналған қазақша скилдер: сценарий жазу, монтаж, субтитр, обложка, интро және YouTube-қа дайындау.

[На русском](README.ru.md)

## Скилдер

| Скил | Не істейді |
|---|---|
| [video-scenariy](skills/video-scenariy/SKILL.md) | Reels, Shorts, YouTube видеосына қазақша сценарий жазады |
| [video-promt-zhazu](skills/video-promt-zhazu/SKILL.md) | ЖИ видеоға (Veo, Kling, Runway) кадр-кадр промт дайындайды |
| [video-montazh](skills/video-montazh/SKILL.md) | Кідірістерді кеседі, дыбысты теңестіреді, 9:16 не 16:9 етіп шығарады |
| [video-subtitr](skills/video-subtitr/SKILL.md) | Қазақша не орысша субтитр жасап, видеоға қояды |
| [youtube-format](skills/youtube-format/SKILL.md) | Атау, сипаттама, тараулар мен тегтер дайындайды |
| [youtube-oblozhka](skills/youtube-oblozhka/SKILL.md) | Canva арқылы обложка жасайды |
| [video-intro](skills/video-intro/SKILL.md) | Қысқа интро жасайды |
| [kino-3d](skills/kino-3d/SKILL.md) | Three.js көрінісін кино сияқты етеді |

## Орнату

1. Осы беттегі **Code → Download ZIP** батырмасымен жүктеп, архивті ашыңыз.
2. `skills` ішіндегі керекті папканы Claude Code скилдерінің папкасына көшіріңіз:
   - Windows: `C:\Users\<атыңыз>\.claude\skills\`
   - macOS, Linux: `~/.claude/skills/`
3. Claude Code-ты қайта ашып, қазақша сұраңыз: «Рилске сценарий жаз».

## Не керек

- Монтаж бен субтитрге: [ffmpeg](https://ffmpeg.org). Кідірістерді кесуге Python 3 те керек.
- Сөзді автоматты түрде мәтінге айналдыруға: Whisper.
- Обложкаға: Claude-қа қосылған Canva коннекторы.
- 3D видеоға: Node.js, Playwright және ffmpeg.

## Жоба туралы

Скилдер Claude көмегімен жасалған. Жоба жаңа, сондықтан қате кездесуі мүмкін. Қате тапсаңыз не ұсынысыңыз болса, **Issues** бөліміне жазыңыз.

Лицензия: [MIT](LICENSE).
