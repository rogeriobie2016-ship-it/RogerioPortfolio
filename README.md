# Rogério Bié | Portfolio

Static portfolio site (HTML, CSS, JS), hosted on GitHub Pages.

## Structure

```
index.html      home
about.html      about
work.html       index of every project
xr.html, documentary.html, journalism.html, social.html, impact.html   one page per field
people.html     people and organizations
cases.html      case studies
research.html   research
press.html      press
feed.html       feed
game.html       game
radar/          opportunity radar, in Portuguese: weekly data in dados.js, olympiad directory in olimpiadas.js, logo stickers in logos/, videos in videos/
assets/         css, js, fonts, images, video, resume PDF
img/            project stills
media/          feed videos and posters
.nojekyll       tells GitHub Pages to serve files as-is (no Jekyll)
```

All paths are relative, so the site works both at `https://<user>.github.io/` and at `https://<user>.github.io/<repo>/`.

## Run locally

```
python -m http.server 8000
```
Then open http://localhost:8000

## Source

Build scripts and old versions live outside this repo, in `Portfolio_Site_v20/_build`.
