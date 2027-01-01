"""Generate the static site. Update site.json when changing the domain or links."""
from pathlib import Path
from html import escape as e
import json

root = Path(__file__).resolve().parent
c = json.loads((root / 'site.json').read_text())
url = c['url'].rstrip('/')
title = c['name'] + ' | 公式サイト'
image = c.get('hero')
og = c.get('ogImage')
socials = c['socials']
for s in socials:
    assert s['url'].startswith('https://'), 'SNS links must use HTTPS'
for asset in [image, og]:
    if asset:
        assert (root / asset).is_file(), f'Missing asset: {asset}'
meta_image = f'<meta property="og:image" content="{e(url + "/" + og)}"><meta name="twitter:image" content="{e(url + "/" + og)}"><meta property="og:image:alt" content="ちび猫ちゃん">' if og else ''
portrait = f'<div class="portrait"><img src="{e(image)}" alt="銀青のボブ、白いねこ耳、ピンクのワンピース姿のちび猫ちゃん" width="1122" height="1402" fetchpriority="high"></div>' if image else ''
social_icons = {
    'X':'<span class="x-mark" aria-hidden="true">𝕏</span>',
    'YouTube':'<svg class="youtube-mark" viewBox="0 0 48 34" aria-hidden="true"><rect x="2" y="2" width="44" height="30" rx="9" fill="currentColor"/><path d="M20 10l11 7-11 7z" fill="#fff"/></svg>',
    'TikTok':'<svg class="tiktok-mark" viewBox="0 0 44 44" aria-hidden="true"><path d="M27 6v17.5a8.5 8.5 0 1 1-5.2-7.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M27 6c1.5 5 4.4 7.5 9 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'
}
links = ''.join(f'<a class="button social-icon social-{s["label"].lower()}" href="{e(s["url"])}" aria-label="{e(s["label"])}を開く">{social_icons.get(s["label"], e(s["label"]))}</a>' for s in socials)
social_section = f'<section class="social wrap" id="social"><img class="social-character" src="social-happy.png" alt="" aria-hidden="true"><p class="eyebrow">FOLLOW</p><p class="social-main">SNSで待ってるにゃ🐾</p><div class="social-links">{links}</div><p class="social-note">ちび猫ちゃんは、たまごぼーろのSNSで活躍中</p></section>' if socials else ''
schema = {'@context':'https://schema.org','@type':'WebSite','name':c['name']+'公式サイト','alternateName':c['englishName'],'url':url+'/','inLanguage':'ja','description':c['description']}
html = f'''<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(c['description'])}"><link rel="canonical" href="{e(url)}/">
<meta property="og:type" content="website"><meta property="og:locale" content="ja_JP"><meta property="og:site_name" content="ちび猫ちゃん"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(c['description'])}"><meta property="og:url" content="{e(url)}/">{meta_image}<meta name="twitter:card" content="{'summary_large_image' if og else 'summary'}"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(c['description'])}"><meta name="theme-color" content="#e7f1f8">
<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="style-social-final.css"><script type="application/ld+json">{json.dumps(schema,ensure_ascii=False).replace('<','&#60;')}</script><link rel="stylesheet" href="/style-shrine-event.css">
</head>
<body><a class="skip" href="#main">本文へ移動</a><div class="wrap"><header><img class="header-character" src="header-title-art.png" alt="" aria-hidden="true"><a class="brand" href="./">ちび猫ちゃん<span aria-hidden="true">🐾</span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-menu"><span class="menu-icon" aria-hidden="true"></span><span class="sr-only">メニューを開く</span></button><nav id="main-menu" aria-label="メインメニュー"><a href="#about">About</a><a href="#charm">LITTLE MOMENTS</a>{'<a href="#social">SNS</a>' if socials else ''}<a href="https://x.com/ShionKisahragi/status/2068076751985741829?s=20" target="_blank" rel="noopener noreferrer">GUIDELINES</a><a href="#play">PLAY</a></nav></header>
</div><main id="main">
<section class="wrap shrine-event" id="play" aria-labelledby="omikuji-title">
  <article class="shrine-stage">
    <div class="shrine-art"><img src="/omikuji/assets/title.webp" alt="鳥居の前でおみくじ箱を持つ、巫女姿のちび猫ちゃん" width="1254" height="1254"></div>
    <div class="shrine-copy">
      <span class="shrine-sparkle shrine-sparkle-left" aria-hidden="true">✦</span>
      <span class="shrine-sparkle shrine-sparkle-right" aria-hidden="true">✧</span>
      <p class="shrine-season">お正月のあそびば · ちび猫神社</p>
      <h2 id="omikuji-title"><img class="shrine-logo" src="/omikuji/assets/labels/logo.webp" alt="ちび猫みくじ"></h2>
      <p class="shrine-invite">おみくじ引いていくにゃ？</p>
      <a class="shrine-cta" href="/omikuji/">引いてみるにゃ！ <span aria-hidden="true">→</span></a>
    </div>
  </article>
</section>
<div class="wrap"><section class="hero {'text-only' if not image else ''}"><div><p class="eyebrow">OFFICIAL WEBSITE</p><h1>ちび猫ちゃん🐾</h1><p class="english">CHIBI NEKOCHAN</p><p class="intro">ちいさな、ねこちゃんのような女の子。<br>いつも一緒にいたくなる、<br>やさしくて甘えんぼうな女の子。</p></div>{portrait}</section></div>
<section class="about" id="about"><img class="about-character" src="character-portrait.png" alt="" aria-hidden="true"><div class="wrap section-grid"><div><p class="eyebrow">ABOUT</p><h2>ちび猫ちゃんについて</h2></div><div class="about-copy"><p class="about-lead">ちいさな、ねこちゃんの<span class="mobile-break"><br></span>ような女の子。</p><p>銀青のボブに白いねこ耳、<br>きらきらした青い瞳。</p><p>赤いリボンとピンクのワンピースが<br>ちび猫ちゃんのトレードマークです。</p><p>好奇心いっぱいで、ちょっぴり不器用。<br>がんばってみたり、転んでみたり、<br>ときどき小さな事件を起こしてみたり。</p><p>言葉は少なくても、<br>表情やしぐさで気持ちを伝えてくれます。</p><p class="about-final">いつもの一日に、<br>ほんの少しだけ「かわいい」を増やしてくれる。</p><p class="about-final">それが、ちび猫ちゃんです。</p></div></div></section><section class="charm wrap" id="charm"><div class="charm-heading"><p class="eyebrow">LITTLE MOMENTS</p><h2>ちいさな表情に、きゅん。</h2><p>にっこりしたり、びっくりしたり。<br>どんな顔も、そばで見ていたくなる。</p></div><div class="charm-grid"><article class="charm-card"><button class="image-open" type="button" data-image="smile.png" data-alt="目を細めてにっこり笑うちび猫ちゃん" aria-label="笑顔のちび猫ちゃんを大きく見る"><img src="smile.png" width="1024" height="1024" alt="目を細めてにっこり笑うちび猫ちゃん" loading="lazy"></button><div class="charm-copy"><span class="moment">01 / SMILE</span><h3>つられて、にっこり。</h3><p>目を細めた、うれしい笑顔。<br class="mobile-card-break">見ているこっちまで、にっこり。</p></div></article><article class="charm-card"><button class="image-open" type="button" data-image="surprise.png" data-alt="青い瞳をまんまるにしてびっくりするちび猫ちゃん" aria-label="びっくり顔のちび猫ちゃんを大きく見る"><img src="surprise.png" width="1024" height="1024" alt="青い瞳をまんまるにしてびっくりするちび猫ちゃん" loading="lazy"></button><div class="charm-copy"><span class="moment">02 / SURPRISE</span><h3>あれっ？ なあに？</h3><p>まんまるな青い瞳と、<br class="mobile-card-break">小さなおくちに、きゅん。</p></div></article><article class="charm-card"><button class="image-open" type="button" data-image="close-by.png" data-alt="寄り添いながら頭をなでられて、にっこり笑うちび猫ちゃん" aria-label="寄り添うちび猫ちゃんを大きく見る"><img src="close-by.png" width="1024" height="1024" alt="寄り添いながら頭をなでられて、にっこり笑うちび猫ちゃん" loading="lazy"></button><div class="charm-copy"><span class="moment">03 / CLOSE BY</span><h3>おそばが、いちばん。</h3><p>そばにいると、ほっとする。<br class="mobile-card-break">やさしい時間を、いっしょに。</p></div></article></div></section>{social_section}</main>
<dialog class="image-dialog" aria-label="画像を拡大表示"><button class="dialog-close" type="button" aria-label="拡大表示を閉じる">×</button><img src="" alt=""></dialog><script>const menuButton=document.querySelector('.menu-toggle');const menu=document.querySelector('#main-menu');menuButton.addEventListener('click',()=>{{const open=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!open));menu.classList.toggle('is-open',!open);menuButton.querySelector('.sr-only').textContent=open?'メニューを開く':'メニューを閉じる'}});menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{{menuButton.setAttribute('aria-expanded','false');menu.classList.remove('is-open');menuButton.querySelector('.sr-only').textContent='メニューを開く'}}));const dialog=document.querySelector('.image-dialog');const dialogImage=dialog.querySelector('img');document.querySelectorAll('.image-open').forEach(button=>button.addEventListener('click',()=>{{dialogImage.src=button.dataset.image;dialogImage.alt=button.dataset.alt;dialog.showModal()}}));dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{{if(event.target===dialog)dialog.close()}});</script><div class="wrap"><section class="creator" aria-label="クリエイター"><p><small>Creator</small><br>たまごぼーろ</p><p class="english">CHIBI NEKOCHAN<br>OFFICIAL WEBSITE</p></section><footer><span>© たまごぼーろ 2026</span><a href="https://x.com/ShionKisahragi/status/2068076751985741829?s=20" target="_blank" rel="noopener noreferrer">二次創作について</a></footer></div></body></html>'''
(root/'index.html').write_text(html)
(root/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {url}/sitemap.xml\n')
(root/'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{e(url)}/</loc></url></urlset>')
(root/'.nojekyll').touch()
print('Generated index.html, robots.txt, sitemap.xml')
