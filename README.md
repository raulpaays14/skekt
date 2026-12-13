# Skek'T – Heb je een idee? Skek't!

Website gemaakt van het Figma-prototype **Afstudeerproject | SKEK** (studentenflow).
Pure HTML, CSS en JavaScript: geen build-stap nodig, dus direct te hosten met GitHub Pages.

## Pagina's

| Route | Scherm in Figma |
| --- | --- |
| `#/` | Homepagina: alle ideeën, stemmen via het pijltje |
| `#/zoeken` | Zoeken, filteren op status en sorteren |
| `#/idee/kledingruil` (enz.) | Detailpagina: stemmen, voortgang, reacties plaatsen |
| `#/indienen` | Idee indienen (formulier) |
| `#/bedankt` | Bevestiging: "You ate. Je idee is ingestuurd!" |

Stemmen, reacties en je laatste inzending worden lokaal in de browser bewaard (`localStorage`).
Er is geen server: het is een klikbaar prototype.

## Online zetten met GitHub Pages

1. Maak op GitHub een nieuwe (lege) repository aan, bijvoorbeeld `skekt`.
2. Upload alle bestanden uit deze map (`index.html`, `styles.css`, `app.js`, `assets/`, `.nojekyll`),
   via **Add file → Upload files** of met git.
3. Ga naar **Settings → Pages**, kies bij *Source* **Deploy from a branch**, branch `main`, map `/ (root)` en klik **Save**.
4. Na een minuutje staat de site op `https://<jouw-gebruikersnaam>.github.io/skekt/`.

## Lokaal bekijken

```bash
python3 -m http.server 8000
```

Open daarna http://localhost:8000.
