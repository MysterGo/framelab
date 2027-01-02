# Framelab

Ein Videoeditor im Browser: Video öffnen, Stile und Filter auf die Zeitleiste legen, Songtext setzen, als MP4 oder Bild sichern. Nichts wird installiert, und deine Videos bleiben auf deinem Gerät.

## Was drin ist
- Stile von Aquarell bis Comicseite, Arcade-Kampf, Pop-Art, Anatomie-Fenster, Sprechblasen, Filter, Tilt-Shift, Skins, MatrixMaker aus Songtext
- Zwei Videospuren, zwei Effektspuren, Text und eigene Audiospuren
- Personenerkennung direkt im Browser. Sie wird erst geladen, wenn ein Effekt sie braucht (rund 55 MB)

## Selbst starten
Der Ordner `public` ist die fertige Seite. Lokal zum Beispiel:

    cd public
    python3 -m http.server 8000

Dann `http://localhost:8000` öffnen. Empfohlen: aktuelles Chrome oder Safari.

## Ändern
- `quelle/vorlage.html` und `quelle/teile.json` sind die Quelle der Oberfläche. `python3 bau.py` im Ordner `quelle` erzeugt daraus `public/index.html`.
- Effekte stehen in `public/stile.js`, Stile mit Haltung und Takt (Arcade, Wackelkopf, Gekritzel, Anatomie, Explosion, Körper-Collage) in `public/buehne.js`, Figuren in `public/skins.js` und `public/spiel.js`, die Schnipsel-Collage in `public/collage.js`.

## Veröffentlichen
Cloudflare Workers liest `wrangler.jsonc` und stellt den Ordner `public` bereit. Keine Datei ist größer als 25 MiB.

## Lizenz
AGPL-3.0, siehe `LICENSE`. Die Bausteine anderer Entwickler und ihre Lizenzen stehen in `public/lizenzen/LIZENZEN.txt`.
