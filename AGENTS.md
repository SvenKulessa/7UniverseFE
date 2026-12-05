# AGENTS.md — 7UniverseFE

Geltungsbereich: dieses Repository. Bestehende Spiel-/Demo-Grenzen,
serverseitige Autorisierung und belegte Produktionsfreigaben beachten.
Spielzustände und Spielpunkte autorisieren keine Engineering-Aktionen.

## HOLD/BLOCKED aktiv auflösen — SOLO2_HOLD_RESOLUTION@1

Owner-Auftrag 2026-12-05; gilt für die Arbeit in diesem Repository.
HOLD bezeichnet eine gesperrte Aktion, BLOCKED ein konkret blockiertes
Arbeitsergebnis. Beide benötigen eine Begründung und einen bearbeitbaren
Auflösungspfad; sie sind kein pauschaler Arbeitsstopp.

- **Begründen:** Im bestehenden PR/Task die betroffene Aktion, Ursache,
  Quelle der Sperre (aktueller Auftrag, Root-Regel, aktiver GitHub-Schutz,
  fehlendes Recht oder konkreter technischer Befund), Auswirkung,
  zuständige Rolle und das prüfbare Auflösungskriterium festhalten.
  Technische Fehler, fehlende Evidence, laufende Checks und fehlende
  Berechtigungen getrennt behandeln. Laufende Checks als WAIT, unbekannte
  Ergebnisse als NOT_PROVEN führen; keinen Erfolg ableiten.
- **Korrelieren:** Aktuellen Main-, PR-Head- und tatsächlich getesteten SHA,
  relevante Checks/Run-IDs, Dateischnittmengen und semantische Abhängigkeiten
  gezielt abgleichen. Gültige Evidence verlinken und wiederverwenden.
  Nur durch einen relevanten Diff, eine geänderte Abhängigkeit oder einen
  nachgewiesenen Fehler ungültige Nachweise neu erheben.
- **Bearbeiten:** Innerhalb des aktuellen autorisierten Scopes die kleinste
  vollständige reversible Reparatur im vorhandenen Scope-PR umsetzen,
  passende Prüfungen ausführen und deren tatsächliches Ergebnis auswerten.
  Höchstens zwei sachlich verschiedene Reparaturansätze; kein Blind-Retry.
  Ein blockierter Pfad hält unabhängige autorisierte Arbeit nicht auf.
- **Freigabe prüfen:** Eine aktuelle ausdrückliche Owner-Anweisung kann
  frühere auftragsbezogene HOLDs nur im tatsächlich freigegebenen Scope
  ersetzen. Die Zuordnung von alter Sperre, neuer Autorisierung und
  erlaubter Aktion nachvollziehbar festhalten. Kein Entfernen einer Sperre
  aufgrund von Alter, RAG, Logs, CI-Erfolg, Score oder Graphzustand.
  Fehlende Toolrechte, Kosten-, Lizenz-, Security- und Produktionsgrenzen
  durch die jeweils erforderliche reale Voraussetzung auflösen.
- **Abschließen:** Vorherigen Status, Reparatur/Autorisierungsquelle,
  geprüften SHA, Ergebnisnachweis und Restgrenzen im bestehenden PR/Task
  aktualisieren. Erst nach erfülltem Auflösungskriterium die konkrete
  Sperre als aufgehoben dokumentieren. Mergefähigkeit separat anhand der
  lokalen Root-Regeln, aktiven Rulesets, relevanten Checks, Reviews und
  aktuellen Main/Head-SHAs prüfen; Merge mit Head-SHA-Absicherung.
  Implementiert, getestet, mergefähig, gemergt und live verifiziert bleiben
  getrennte Aussagen.
- **Gezielt eskalieren:** Bleibt eine echte Owner-Entscheidung, fehlende
  Berechtigung oder ein materielles Risiko offen, Ursache, bereits geprüfte
  Ansätze und kleinste notwendige Entscheidung nennen. Bereits erteilte
  gültige Autorisierung nicht erneut anfordern.

Diese Arbeitsregel ergänzt den vorhandenen PR-/Evidence-Pfad. Sie schafft
keinen neuen Required Check, Pflichtreport, Scheduler, Orchestrator oder
Providerzugang und erteilt keine pauschale Merge-, Deploy-, Publishing- oder
Kostenfreigabe. Lokale Geräte-, Review-, Release- und Sicherheitsbedingungen
bleiben maßgeblich; fremde Repository-Regeln werden nicht importiert.
