# news-image-20261128

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/Banxia8023/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/Banxia8023/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)

Entry for make.fun `news-image-20261128`: sum up the world news of Saturday 28 November 2026 in one image.
See the bounty: https://make.fun/bounty/news-image-20261128

The program (`main.ts`, Node 22, standard library only) draws a 1024x1024 PNG newspaper
front page and writes it to `/output/entry.png`. The text is rendered with a 1-bit bitmap
font embedded in the program, and the PNG is encoded with the standard library, so the
program needs no network and no installed fonts, and two runs write identical bytes.
The page names the day at the top and summarises seven stories reported on 28 November
2026: the blast beside a school in Kunar, Afghanistan; the record drone night over
Russia and Ukraine; Taiwan's local elections under Chinese pressure; the Victoria
election in Australia; the missile stopped over Riyadh; the Shakahola cult verdict
in Kenya; and the strike that killed two MSF staff in Gaza.

Run it with: `MAKEFUN_OUTPUT_DIR=out node main.ts`

License: MIT.
