# Sagen Sandiego Redux

Öffne `index.html` im Browser. Wähle **Spiel starten** und nach der Einleitung **进入酒吧，寻找理查德**. Klick oder Tipp auf den Boden bewegt Lili und Leilei gemeinsam. Mit fokussierter Spielfläche gehen auch die Pfeiltasten. Klick oder Tipp auf den Tresen bewegt das Paar dorthin. Personen, Flaschen und Getränkekarte kannst du direkt anklicken. Die Märchenonkel-App findest du im Nuckel. Der Gastraum bleibt hinter den Dialogen sichtbar.

Für Electron im Projektordner einmal `npm install --no-save electron@45.6.1` ausführen. Danach startet `npx --no-install electron sprint-01/electron.cjs` das Spiel mit lokalen Bildern und Tönen. Das Electron-Fenster blockiert externe Webanfragen.

`engine/navigation.js` berechnet Wege und Figurengrößen. `engine/walking-scene.js` steuert und zeichnet das Paar. Der Gastraum und der Uferweg am Loreleyfelsen laden ihre Kulissen, Laufböden und Klickziele aus `scenes/walking-scenes.js`. Dialoge und Rätsel bleiben in `spiel.js`.

Die Sprite-Zellen sind 124 Pixel hoch und 164 Pixel breit (Paar) bzw. 100 Pixel breit (Einzelfigur). Die Bodenlinie liegt in allen Zellen auf y = 120.


## Klickziele einer Szene

Die Aloha-Bar und der Loreleyfelsen definieren ihre Klickziele in `scenes/walking-scenes.js`. Ein Ziel hat eine eindeutige `id`, ein `label`, ein Klick-Rechteck `rect` in Prozent (links, oben, Breite, Höhe), einen Haltepunkt `approach` in Szenenpixeln und den Aktionstext `feedback`. Optional sind ein Figurenbild (`asset`), eine sichtbare Beschriftung (`caption`) und ein Werkzeugleisten-Kurzbefehl (`shortcut`).

`engine/scene-hotspots.js` verbindet die Daten mit der Navigation. Das Spiel stellt die Aktionen `dialogue` (Figur und Audio), `quiz` (Station), `read` (Lehrtexte einer Station), `view` (Ansicht) und `script` (Sonderverhalten) bereit. Neue Klickziele für vorhandene Aktionen brauchen nur Szenendaten.

## Creator

Öffne `creator.html` neben `index.html`. Der Editor öffnet den Hamburger Hafen.
Zeichne den Laufbereich über „Laufbereich“ ein. Über „Startpunkt“ und „Ankunft“
setzt du fest, wo das Paar erscheint und wohin es zuerst geht. Wähle ein Klickziel,
ziehe ein Rechteck um den Gegenstand und setze seinen Haltepunkt. Im rechten
Bereich weist du das Sprite und eine vorhandene Spielaktion zu.

„Probespielen“ lädt die bearbeitete Szene in die Spiel-Engine. Exportierte
`redux-*.json`-Dateien kannst du im Creator wieder importieren. Eigene hochgeladene
Kulissen sind in der JSON-Datei enthalten. Die veröffentlichte Offline-Fassung
enthält die Standardszenen, die Spielvorschau verwendet deinen Entwurf.
