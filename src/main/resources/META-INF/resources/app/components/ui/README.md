# Dicekeeper Shared UI

Die UI-Primitives sind bewusst frameworkfrei und besitzen keine fachliche oder
fachliche Berechtigungslogik. Views liefern Daten und Event-Handler; diese
Dateien liefern Markup, semantische Zustände und die gemeinsamen CSS-Klassen.

```js
import {
  renderButton,
  renderPanel,
  renderStatus,
  renderTabs,
  createDialog
} from './components/ui/index.js';

container.innerHTML = renderPanel({
  title: 'Kampagne',
  content: '<p>Bestehender View-Inhalt</p>',
  actions: renderButton({ label: 'Öffnen', variant: 'primary' })
});

status.innerHTML = renderStatus('Verbindung wird wiederhergestellt…', 'warning');

const dialog = createDialog({
  title: 'Kampagne löschen',
  description: 'Diese Aktion kann nicht rückgängig gemacht werden.',
  content: '<p>Bitte bestätige die Aktion.</p>',
  actions: renderButton({ label: 'Löschen', variant: 'danger' })
});
dialog.open();
```

Verbindliche Varianten sind `primary`, `secondary`, `tertiary`, `success`,
`danger`, `ghost` und `compact`. Das Variantenset und die gemeinsamen Zustände
(`default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `empty`,
`error`, `success`, `selected`) werden aus `index.js` exportiert.

`componentGallery.js` ist eine Development-only-Galerie und registriert keine
öffentliche Route. Ein Dev-Surface kann `renderComponentGallery()` ausdrücklich
mounten. Dekorative Assets bleiben `aria-hidden` und `pointer-events: none`;
der funktionale Text und die bestehende View-/Service-Logik bleiben autoritativ.
