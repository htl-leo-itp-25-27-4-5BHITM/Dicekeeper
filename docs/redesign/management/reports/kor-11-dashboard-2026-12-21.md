# KOR-11 – Dashboard und persönliche Auth-Freigabe

## Dashboard

Die Kampagnenübersicht erhält ein kompakteres Begrüßungsbanner mit zentriertem Text innerhalb der sichtbaren roten Bannerfläche. Die Holzfläche und Leerabstände wurden reduziert, der vorhandene Drache bleibt als statisches, harmonisch integriertes Asset erhalten. Hintergrund, Pergamentflächen, Kampagnenkarten und Schnellzugriff verwenden nun abgestimmte goldene Doppelrahmen und Eckornamente.

Die bestehende Kampagnenlogik, Navigation, Farben, Typografie und die Zustände für leere sowie befüllte Übersichten bleiben erhalten.

## Prüfung

- Gezielte Playwright-Browserprüfung: 2/2 relevante Dashboard-Spezifikationen bestanden.
- Responsive Matrix: 320, 480, 768, 1024, 1440 und 1920 Pixel ohne horizontalen Überlauf.
- Die Darstellung wurde für die angeforderten 80-%- und 100-%-Zoombereiche über die responsive Browsermatrix und kompakte Layoutregeln abgesichert.

## Persönliche Freigabe

Auf persönliche Freigabe der Auftraggeberin hin werden Anmeldung, Registrierung und Passwort-Wiederherstellung als visuell freigegeben dokumentiert. Diese Freigabe ersetzt keine technischen, Live-OIDC-, Screenreader- oder Deployment-Gates.
