/* Einstellungen dieser App-Kopie (gehört nicht zum Kern, wird bei Updates nie überschrieben) */
window.App = window.App || {};
App.konfig = {
  name: '{{NAME}}',
  trigger: '{{TRIGGER_ID}}',   // ID der nächtlichen Aufgabe (wird bei der Einrichtung eingetragen)
  uhrzeit: '{{UHRZEIT}}',      // Uhrzeit der nächtlichen Aufgabe (nur Anzeige)
  kernQuelle: { repo: 'https://github.com/SoecMa/Wissensreise', zweig: 'stabil' }
};
