# 🔧 Changelog - Auszahlungs-Tracker PRO

## ✨ Änderungen vom 2025-11-19

### 🎨 **1. Komplettes Grün-Farbschema**
Alle Farben wurden von Blau/Lila auf Grüntöne umgestellt:

- **Haupt-Gradient**: `#27ae60` → `#229954` (Grün)
- **Kassenbereich**: `#52be80` → `#28b463` (Helles Grün)
- **Buttons**: Grüne Farbverläufe
- **Tabs & Links**: Grüne Akzente
- **Statistik-Karten**: Verschiedene Grüntöne
- **Expense-Karten**: Orange (`#e67e22`) für Ausgaben
- **Netto-Karten**: Türkis-Grün (`#16a085`)

### 🔧 **2. Fehlerbehebungen**

#### **Namen-Normalisierung**
- Namen werden jetzt mit `.trim()` bereinigt (Leerzeichen entfernt)
- Groß-/Kleinschreibung wird bei Vergleichen ignoriert
- Verhindert doppelte Einträge durch Tippfehler

#### **Fehlerhafte Referenzen behoben**
- Event-Handler in `switchTab()` korrigiert
- Alle `onclick`-Funktionen verwenden jetzt die korrekten Parameter

### 🔄 **3. Namen-Aggregation (NEU!)**

#### **Automatische Zusammenfassung**
Wenn derselbe Name mehrmals in einer Kategorie eingegeben wird:
- **Werte werden addiert**: Drops, Kills, Anfahrten, Invites, Auszahlungen
- **Anzeige**: `(3x Einträge)` zeigt an, wie viele Einträge zusammengefasst wurden
- **Löschen**: Ein Klick löscht ALLE Einträge des Spielers

#### **Beispiel:**
```
Spieler "MaxMustermann" - Cland:
- 01.11.2025: 5 Drops, 10 Kills = 150k
- 05.11.2025: 3 Drops, 8 Kills = 115k

➡️ Wird angezeigt als:
MaxMustermann: 8 Drops, 18 Kills, 265k (2x Einträge)
```

#### **Funktionen:**
- `aggregateByName()` - Fasst Einträge nach Namen zusammen
- `deleteAggregatedEntry()` - Löscht alle Einträge eines Spielers
- Export enthält jetzt eine "Anzahl_Einträge"-Spalte

### 📊 **4. Verbesserte Übersicht**
- Zeigt aggregierte Spieler-Anzahl statt Einträge
- "3 Spieler" ist aussagekräftiger als "5 Einträge"
- Statistiken bleiben korrekt (Gesamtsummen)

### 🎯 **5. Visuelle Verbesserungen**
- Konsistente Grüntöne in allen Bereichen
- Bessere Lesbarkeit durch optimierte Kontraste
- Info-Box Checkmarks jetzt grün
- Hover-Effekte harmonieren mit neuem Farbschema

---

## 📝 **Verwendung**

### **Installation:**
1. Ersetze `index.html` mit `index_fixed.html`
2. Ersetze `app.js` mit `app_fixed.js`
3. Fertig! 🎉

### **Namen-Aggregation testen:**
1. Füge einen Spieler hinzu (z.B. "TestSpieler", 5 Drops)
2. Füge denselben Namen erneut hinzu (z.B. "TestSpieler", 3 Drops)
3. Die Tabelle zeigt jetzt: "TestSpieler: 8 Drops (2x Einträge)"
4. Beim Löschen werden BEIDE Einträge entfernt

### **Groß-/Kleinschreibung:**
Diese Namen werden als GLEICH erkannt:
- "MaxMustermann"
- "maxmustermann"
- "MAXMUSTERMANN"
- "  MaxMustermann  " (mit Leerzeichen)

---

## 🐛 **Bekannte Probleme behoben:**

✅ Doppelte Namen werden zusammengefasst
✅ Groß-/Kleinschreibung wird ignoriert
✅ Leerzeichen in Namen werden entfernt
✅ Event-Handler in switchTab() korrigiert
✅ Alle Farben auf Grün umgestellt
✅ Konsistente Farbgebung in allen Bereichen

---

## 🚀 **Neue Features:**

### **Namen-Aggregation:**
- Automatische Summierung von Werten
- Anzeige der Anzahl zusammengefasster Einträge
- Intelligentes Löschen aller Einträge eines Spielers

### **Verbesserter Export:**
- CSV enthält "Anzahl_Einträge" Spalte
- Export nutzt aggregierte Daten

### **Bessere Übersicht:**
- Zeigt eindeutige Spieler statt Gesamt-Einträge
- Realistischere Statistiken

---

## 💡 **Technische Details:**

### **Aggregierungs-Algorithmus:**
```javascript
function aggregateByName(entries) {
    // Normalisiert Namen (lowercase, trim)
    // Summiert alle numerischen Werte
    // Behält alle Daten für Tracking
    // Zeigt Anzahl der zusammengefassten Einträge
}
```

### **Farbpalette:**
```css
Haupt-Grün: #27ae60 → #229954
Hell-Grün: #52be80 → #28b463
Türkis: #16a085 → #138d75
Orange: #e67e22 → #d68910
Rot (Fehler): #dc3545 → #c82333
```

---

## 📧 **Support:**
Bei Fragen oder Problemen einfach melden! 😊