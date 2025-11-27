// ===================================
// AUSZAHLUNGS-TRACKER PRO - JavaScript
// ===================================

// Datenstruktur
const data = {
    'fort-zancudo': [],
    'spray-logs': [],
    'cland': [],
    'ammu': [],
    'invites': []
};

let orgBalance = 0;
let transactions = [];
let totalDeposits = 0;
let totalWithdrawals = 0;

// ===================================
// INITIALISIERUNG
// ===================================

window.addEventListener('DOMContentLoaded', () => {
    loadAllData();
    setTodayDate();
});

function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    document.querySelectorAll('input[type="date"]').forEach(input => {
        if (!input.value) {
            input.value = today;
        }
    });
}

async function loadAllData() {
    // Alle Kategorien laden
    for (const type of Object.keys(data)) {
        await loadData(type);
    }
    
    // Kassenstand laden
    await loadBalance();
    await loadTransactions();
    
    // Übersicht aktualisieren
    updateOverview();
    updateAllDisplays();
}

// ===================================
// KASSENSTAND VERWALTUNG
// ===================================

async function loadBalance() {
    try {
        const balanceData = localStorage.getItem('tracker:org-balance');
        if (balanceData) {
            const parsed = JSON.parse(balanceData);
            orgBalance = parsed.balance || 0;
            totalDeposits = parsed.totalDeposits || 0;
            totalWithdrawals = parsed.totalWithdrawals || 0;
        }
    } catch (error) {
        console.log('Kein gespeicherter Kassenstand');
    }
}

async function saveBalance() {
    try {
        const balanceData = {
            balance: orgBalance,
            totalDeposits: totalDeposits,
            totalWithdrawals: totalWithdrawals,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem('tracker:org-balance', JSON.stringify(balanceData));
    } catch (error) {
        console.error('Fehler beim Speichern des Kassenstands:', error);
        showMessage('Fehler beim Speichern!', 'error');
    }
}

async function adjustBalance(action) {
    const amountInput = document.getElementById('balance-amount-input');
    const descInput = document.getElementById('balance-description-input');
    
    const amount = parseFloat(amountInput.value);
    const description = descInput.value.trim();

    if (!amount || amount <= 0) {
        showMessage('Bitte einen gültigen Betrag eingeben!', 'error');
        amountInput.focus();
        return;
    }

    const oldBalance = orgBalance;
    let transactionDesc = '';

    if (action === 'add') {
        orgBalance += amount;
        totalDeposits += amount;
        transactionDesc = description || `Einzahlung: +${amount}k`;
        addTransaction('add', amount, transactionDesc);
        showMessage(`✅ ${amount}k erfolgreich eingezahlt!`, 'success');
    } 
    else if (action === 'subtract') {
        if (amount > orgBalance) {
            showMessage('❌ Nicht genug Geld in der Kasse!', 'error');
            return;
        }
        orgBalance -= amount;
        totalWithdrawals += amount;
        transactionDesc = description || `Auszahlung: -${amount}k`;
        addTransaction('subtract', amount, transactionDesc);
        showMessage(`✅ ${amount}k erfolgreich ausgezahlt!`, 'success');
    } 
    else if (action === 'set') {
        orgBalance = amount;
        transactionDesc = description || `Kassenstand manuell gesetzt auf ${amount}k`;
        addTransaction('set', amount, transactionDesc);
        showMessage(`✅ Kassenstand auf ${amount}k gesetzt!`, 'success');
    }

    await saveBalance();
    await saveTransactions();
    updateAllDisplays();
    updateOverview();

    // Eingabefelder leeren
    amountInput.value = '';
    descInput.value = '';
    amountInput.focus();
}

function updateAllDisplays() {
    updateBalanceDisplay();
    updateBalanceInfo();
}

function updateBalanceDisplay() {
    const displayEl = document.getElementById('org-balance-display');
    if (displayEl) {
        displayEl.textContent = `${formatNumber(orgBalance)}`;
        
        // Farbe basierend auf Wert
        displayEl.className = 'balance-amount-display';
        if (orgBalance < 0) {
            displayEl.classList.add('negative');
        } else if (orgBalance < 1000) {
            displayEl.classList.add('warning');
        }
    }
}

function updateBalanceInfo() {
    const totalDepositsEl = document.getElementById('total-deposits');
    const totalWithdrawalsEl = document.getElementById('total-withdrawals');
    const transactionCountEl = document.getElementById('transaction-count');
    
    if (totalDepositsEl) totalDepositsEl.textContent = `${formatNumber(totalDeposits)}`;
    if (totalWithdrawalsEl) totalWithdrawalsEl.textContent = `${formatNumber(totalWithdrawals)}`;
    if (transactionCountEl) transactionCountEl.textContent = transactions.length;
}

// ===================================
// TRANSAKTIONSVERWALTUNG
// ===================================

async function loadTransactions() {
    try {
        const stored = localStorage.getItem('tracker:transactions');
        if (stored) {
            transactions = JSON.parse(stored);
            updateTransactionDisplay();
        }
    } catch (error) {
        console.log('Keine gespeicherten Transaktionen');
    }
}

async function saveTransactions() {
    try {
        localStorage.setItem('tracker:transactions', JSON.stringify(transactions));
    } catch (error) {
        console.error('Fehler beim Speichern der Transaktionen:', error);
    }
}

function addTransaction(type, amount, description) {
    const transaction = {
        type: type,
        amount: amount,
        description: description,
        date: new Date().toLocaleString('de-DE'),
        timestamp: Date.now()
    };
    
    transactions.unshift(transaction);
    
    // Nur die letzten 100 Transaktionen behalten
    if (transactions.length > 100) {
        transactions = transactions.slice(0, 100);
    }
    
    updateTransactionDisplay();
}

function updateTransactionDisplay() {
    const listEl = document.getElementById('transaction-list');
    if (!listEl) return;

    if (transactions.length === 0) {
        listEl.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #999;">
                <i class="fas fa-inbox" style="font-size: 3em; margin-bottom: 15px; display: block;"></i>
                <p style="font-size: 1.2em;">Noch keine Transaktionen vorhanden</p>
            </div>
        `;
        return;
    }

    listEl.innerHTML = transactions.map(t => {
        const typeClass = t.type === 'add' ? 'transaction-add' : 
                         t.type === 'subtract' ? 'transaction-subtract' : 'transaction-set';
        const amountClass = t.type === 'add' ? 'positive' : 
                           t.type === 'subtract' ? 'negative' : 'neutral';
        const icon = t.type === 'add' ? 'fa-arrow-up' : 
                    t.type === 'subtract' ? 'fa-arrow-down' : 'fa-edit';
        const sign = t.type === 'add' ? '+' : t.type === 'subtract' ? '-' : '';
        
        return `
            <div class="transaction-item ${typeClass}">
                <div class="transaction-details">
                    <div class="transaction-description">
                        <i class="fas ${icon}"></i> ${t.description}
                    </div>
                    <div class="transaction-date">
                        <i class="far fa-clock"></i> ${t.date}
                    </div>
                </div>
                <div class="transaction-amount ${amountClass}">
                    ${sign}${formatNumber(t.amount)}
                </div>
            </div>
        `;
    }).join('');
}

async function clearTransactionHistory() {
    if (!confirm('⚠️ Möchten Sie den gesamten Transaktionsverlauf wirklich löschen?\n\nDieser Vorgang kann nicht rückgängig gemacht werden!')) {
        return;
    }
    
    transactions = [];
    await saveTransactions();
    updateTransactionDisplay();
    updateBalanceInfo();
    showMessage('✅ Transaktionsverlauf wurde gelöscht!', 'success');
}

// ===================================
// NAMEN-AGGREGATION
// ===================================

function aggregateByName(entries) {
    const aggregated = {};
    
    entries.forEach(entry => {
        const name = entry.name.toLowerCase().trim();
        
        if (!aggregated[name]) {
            aggregated[name] = {
                ...entry,
                originalName: entry.name,
                count: 1,
                dates: [entry.date],
                latestDate: entry.date
            };
        } else {
            // Werte addieren
            if (entry.payout) {
                const existingPayout = parseFloat(aggregated[name].payout) || 0;
                const newPayout = parseFloat(entry.payout) || 0;
                aggregated[name].payout = (existingPayout + newPayout);
            }
            if (entry.drops !== undefined) {
                aggregated[name].drops = (parseInt(aggregated[name].drops) || 0) + (parseInt(entry.drops) || 0);
            }
            if (entry.kills !== undefined) {
                aggregated[name].kills = (parseInt(aggregated[name].kills) || 0) + (parseInt(entry.kills) || 0);
            }
            if (entry.count !== undefined) {
                aggregated[name].count = (parseInt(aggregated[name].count) || 0) + (parseInt(entry.count) || 0);
            }
            if (entry.invites !== undefined) {
                aggregated[name].invites = (parseInt(aggregated[name].invites) || 0) + (parseInt(entry.invites) || 0);
            }
            
            // Neuestes Datum beibehalten
            if (entry.date > aggregated[name].latestDate) {
                aggregated[name].latestDate = entry.date;
            }
            
            aggregated[name].dates.push(entry.date);
            aggregated[name].count++;
        }
    });
    
    return Object.values(aggregated);
}

// ===================================
// KATEGORIEN-VERWALTUNG
// ===================================

async function loadData(type) {
    try {
        const stored = localStorage.getItem(`tracker:${type}`);
        if (stored) {
            data[type] = JSON.parse(stored);
            updateTable(type);
            updateStats(type);
        }
    } catch (error) {
        console.log(`Keine gespeicherten Daten für ${type}`);
    }
}

async function saveData(type) {
    try {
        localStorage.setItem(`tracker:${type}`, JSON.stringify(data[type]));
    } catch (error) {
        console.error('Fehler beim Speichern:', error);
        showMessage('Fehler beim Speichern der Daten!', 'error');
    }
}

async function addEntry(type) {
    let entry = {};

    if (type === 'fort-zancudo') {
        entry = {
            date: document.getElementById('fz-date').value,
            name: document.getElementById('fz-name').value.trim(),
            prize: document.getElementById('fz-prize').value,
            timestamp: Date.now()
        };
        if (!entry.date || !entry.name || !entry.prize) {
            showMessage('Bitte alle Felder ausfüllen!', 'error');
            return;
        }
    } 
    else if (type === 'spray-logs') {
        const place = document.getElementById('sl-place').value;
        const prizes = {'1': '100', '2': '50', '3': '25'};
        entry = {
            date: document.getElementById('sl-date').value,
            name: document.getElementById('sl-name').value.trim(),
            place: `Top ${place}`,
            payout: prizes[place],
            timestamp: Date.now()
        };
        if (!entry.date || !entry.name || !place) {
            showMessage('Bitte alle Felder ausfüllen!', 'error');
            return;
        }
    }
    else if (type === 'cland') {
        const drops = parseInt(document.getElementById('cl-drops').value) || 0;
        const kills = parseInt(document.getElementById('cl-kills').value) || 0;
        const payout = (drops * 25) + (kills * 5);
        entry = {
            date: document.getElementById('cl-date').value,
            name: document.getElementById('cl-name').value.trim(),
            drops: drops,
            kills: kills,
            payout: payout.toString(),
            timestamp: Date.now()
        };
        if (!entry.date || !entry.name || (drops === 0 && kills === 0)) {
            showMessage('Bitte Datum, Namen und mindestens Drops oder Kills angeben!', 'error');
            return;
        }
    }
    else if (type === 'ammu') {
        const count = parseInt(document.getElementById('am-count').value) || 0;
        const payout = count * 10;
        entry = {
            date: document.getElementById('am-date').value,
            name: document.getElementById('am-name').value.trim(),
            count: count,
            payout: payout.toString(),
            timestamp: Date.now()
        };
        if (!entry.date || !entry.name || count === 0) {
            showMessage('Bitte alle Felder ausfüllen!', 'error');
            return;
        }
    }
    else if (type === 'invites') {
        const place = document.getElementById('inv-place').value;
        const rewards = {'1': 'Heavy', '2': '250k', '3': '150k'};
        const invites = parseInt(document.getElementById('inv-count').value) || 0;
        entry = {
            date: document.getElementById('inv-date').value,
            name: document.getElementById('inv-name').value.trim(),
            invites: invites,
            place: `Top ${place}`,
            reward: rewards[place],
            timestamp: Date.now()
        };
        if (!entry.date || !entry.name || !place || invites === 0) {
            showMessage('Bitte alle Felder ausfüllen!', 'error');
            return;
        }
    }

    data[type].push(entry);
    await saveData(type);
    updateTable(type);
    updateStats(type);
    updateOverview();
    clearInputs(type);
    showMessage('✅ Eintrag erfolgreich hinzugefügt!', 'success');
}

function updateTable(type) {
    const tableId = type === 'fort-zancudo' ? 'fz-table' : 
                   type === 'spray-logs' ? 'sl-table' :
                   type === 'cland' ? 'cl-table' :
                   type === 'ammu' ? 'am-table' : 'inv-table';
    
    const tbody = document.querySelector(`#${tableId} tbody`);
    if (!tbody) return;
    
    tbody.innerHTML = '';

    if (data[type].length === 0) {
        const colspan = type === 'fort-zancudo' ? 4 : 
                       type === 'spray-logs' ? 5 :
                       type === 'cland' ? 6 :
                       type === 'ammu' ? 5 : 6;
        tbody.innerHTML = `
            <tr>
                <td colspan="${colspan}" style="text-align: center; padding: 40px; color: #999;">
                    <i class="fas fa-inbox" style="font-size: 2em; display: block; margin-bottom: 10px;"></i>
                    Noch keine Einträge vorhanden
                </td>
            </tr>
        `;
        return;
    }

    // Namen aggregieren
    const aggregated = aggregateByName(data[type]);
    
    // Sortieren nach neuestem Datum
    const sorted = [...aggregated].sort((a, b) => {
        const dateA = new Date(a.latestDate).getTime();
        const dateB = new Date(b.latestDate).getTime();
        return dateB - dateA;
    });

    sorted.forEach((entry, index) => {
        const row = tbody.insertRow();
        const dateDisplay = entry.count > 1 ? 
            `${formatDate(entry.latestDate)} <br><small>(${entry.count}x Einträge)</small>` :
            formatDate(entry.date);
        
        if (type === 'fort-zancudo') {
            row.innerHTML = `
                <td>${dateDisplay}</td>
                <td><strong>${entry.originalName}</strong></td>
                <td>${entry.prize}</td>
                <td>
                    <button class="delete-btn" onclick="deleteAggregatedEntry('${type}', '${entry.originalName.replace(/'/g, "\\'")}')">
                        <i class="fas fa-trash"></i> Löschen
                    </button>
                </td>
            `;
        } else if (type === 'spray-logs') {
            row.innerHTML = `
                <td>${dateDisplay}</td>
                <td><strong>${entry.originalName}</strong></td>
                <td><span style="color: #2ecc71; font-weight: bold;">${entry.place}${entry.count > 1 ? ' (Σ)' : ''}</span></td>
                <td><strong>${entry.payout}</strong></td>
                <td>
                    <button class="delete-btn" onclick="deleteAggregatedEntry('${type}', '${entry.originalName.replace(/'/g, "\\'")}')">
                        <i class="fas fa-trash"></i> Löschen
                    </button>
                </td>
            `;
        } else if (type === 'cland') {
            row.innerHTML = `
                <td>${dateDisplay}</td>
                <td><strong>${entry.originalName}</strong></td>
                <td>${entry.drops}</td>
                <td>${entry.kills}</td>
                <td><strong>${entry.payout}</strong></td>
                <td>
                    <button class="delete-btn" onclick="deleteAggregatedEntry('${type}', '${entry.originalName.replace(/'/g, "\\'")}')">
                        <i class="fas fa-trash"></i> Löschen
                    </button>
                </td>
            `;
        } else if (type === 'ammu') {
            row.innerHTML = `
                <td>${dateDisplay}</td>
                <td><strong>${entry.originalName}</strong></td>
                <td>${entry.count}</td>
                <td><strong>${entry.payout}</strong></td>
                <td>
                    <button class="delete-btn" onclick="deleteAggregatedEntry('${type}', '${entry.originalName.replace(/'/g, "\\'")}')">
                        <i class="fas fa-trash"></i> Löschen
                    </button>
                </td>
            `;
        } else if (type === 'invites') {
            row.innerHTML = `
                <td>${dateDisplay}</td>
                <td><strong>${entry.originalName}</strong></td>
                <td>${entry.invites}</td>
                <td><span style="color: #2ecc71; font-weight: bold;">${entry.place}${entry.count > 1 ? ' (Σ)' : ''}</span></td>
                <td><strong>${entry.reward}</strong></td>
                <td>
                    <button class="delete-btn" onclick="deleteAggregatedEntry('${type}', '${entry.originalName.replace(/'/g, "\\'")}')">
                        <i class="fas fa-trash"></i> Löschen
                    </button>
                </td>
            `;
        }
    });
}

function updateStats(type) {
    if (type === 'spray-logs') {
        const total = data[type].reduce((sum, entry) => {
            return sum + parseInt(entry.payout);
        }, 0);
        const totalEl = document.getElementById('sl-total');
        if (totalEl) totalEl.textContent = `${formatNumber(total)}`;
    } else if (type === 'cland') {
        const total = data[type].reduce((sum, entry) => {
            return sum + parseInt(entry.payout);
        }, 0);
        const totalEl = document.getElementById('cl-total');
        if (totalEl) totalEl.textContent = `${formatNumber(total)}`;
    } else if (type === 'ammu') {
        const total = data[type].reduce((sum, entry) => {
            return sum + parseInt(entry.payout);
        }, 0);
        const totalEl = document.getElementById('am-total');
        if (totalEl) totalEl.textContent = `${formatNumber(total)}`;
    }
}

async function deleteAggregatedEntry(type, name) {
    const normalizedName = name.toLowerCase().trim();
    
    const matchingEntries = data[type].filter(e => 
        e.name.toLowerCase().trim() === normalizedName
    );
    
    if (matchingEntries.length === 0) return;
    
    const confirmMsg = matchingEntries.length > 1 ?
        `❌ Alle ${matchingEntries.length} Einträge von "${name}" wirklich löschen?\n\nDieser Vorgang kann nicht rückgängig gemacht werden!` :
        `❌ "${name}" wirklich löschen?\n\nDieser Vorgang kann nicht rückgängig gemacht werden!`;
    
    if (!confirm(confirmMsg)) {
        return;
    }
    
    data[type] = data[type].filter(e => 
        e.name.toLowerCase().trim() !== normalizedName
    );
    
    await saveData(type);
    updateTable(type);
    updateStats(type);
    updateOverview();
    showMessage(`✅ ${matchingEntries.length} Eintrag(e) erfolgreich gelöscht!`, 'success');
}

async function resetData(type) {
    const typeNames = {
        'fort-zancudo': 'Fort Zancudo',
        'spray-logs': 'Spray-Logs',
        'cland': 'Cland',
        'ammu': 'Ammu',
        'invites': 'Invites'
    };
    
    if (!confirm(`⚠️ ACHTUNG!\n\nAlle Daten für "${typeNames[type]}" werden dauerhaft gelöscht!\n\nAnzahl Einträge: ${data[type].length}\n\nDieser Vorgang kann NICHT rückgängig gemacht werden!\n\nFortfahren?`)) {
        return;
    }
    
    data[type] = [];
    await saveData(type);
    updateTable(type);
    updateStats(type);
    updateOverview();
    showMessage('✅ Alle Daten wurden gelöscht!', 'success');
}

function clearInputs(type) {
    const prefix = type === 'fort-zancudo' ? 'fz' :
                  type === 'spray-logs' ? 'sl' :
                  type === 'cland' ? 'cl' :
                  type === 'ammu' ? 'am' : 'inv';
    
    document.querySelectorAll(`[id^="${prefix}-"]`).forEach(input => {
        if (input.type === 'text' || input.type === 'number') {
            input.value = '';
        } else if (input.type === 'date') {
            input.value = new Date().toISOString().split('T')[0];
        } else if (input.tagName === 'SELECT') {
            input.selectedIndex = 0;
        }
    });
}

// ===================================
// ÜBERSICHT
// ===================================

function updateOverview() {
    // Kassenstand
    const balanceEl = document.getElementById('overview-balance');
    if (balanceEl) {
        balanceEl.textContent = `${formatNumber(orgBalance)}`;
    }

    // Gesamtauszahlungen berechnen
    let totalSpray = 0;
    let totalCland = 0;
    let totalAmmu = 0;

    data['spray-logs'].forEach(entry => {
        totalSpray += parseInt(entry.payout);
    });

    data['cland'].forEach(entry => {
        totalCland += parseInt(entry.payout);
    });

    data['ammu'].forEach(entry => {
        totalAmmu += parseInt(entry.payout);
    });

    const totalExpenses = totalSpray + totalCland + totalAmmu;

    // Übersicht aktualisieren
    const expensesEl = document.getElementById('overview-total-expenses');
    if (expensesEl) {
        expensesEl.textContent = `${formatNumber(totalExpenses)}`;
    }

    const sprayEl = document.getElementById('overview-spray');
    if (sprayEl) {
        sprayEl.textContent = `${formatNumber(totalSpray)}`;
    }

    const clandEl = document.getElementById('overview-cland');
    if (clandEl) {
        clandEl.textContent = `${formatNumber(totalCland)}`;
    }

    const ammuEl = document.getElementById('overview-ammu');
    if (ammuEl) {
        ammuEl.textContent = `${formatNumber(totalAmmu)}`;
    }

    // Netto berechnen
    const net = orgBalance - totalExpenses;
    const netEl = document.getElementById('overview-net');
    if (netEl) {
        netEl.textContent = `${formatNumber(net)}`;
    }

    // Einträge zählen (aggregierte Anzahl)
    const counts = {
        'overview-fz-count': aggregateByName(data['fort-zancudo']).length,
        'overview-sl-count': aggregateByName(data['spray-logs']).length,
        'overview-cl-count': aggregateByName(data['cland']).length,
        'overview-am-count': aggregateByName(data['ammu']).length,
        'overview-inv-count': aggregateByName(data['invites']).length
    };

    Object.entries(counts).forEach(([id, count]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = count;
    });
}

// ===================================
// EXPORT
// ===================================

function exportData(type) {
    if (data[type].length === 0) {
        showMessage('Keine Daten zum Exportieren vorhanden!', 'error');
        return;
    }

    let csv = '';
    const entries = aggregateByName(data[type]);

    if (type === 'fort-zancudo') {
        csv = '\uFEFFDatum,Spielername,Gewinn,Anzahl_Einträge\n';
        entries.forEach(e => csv += `${e.latestDate},"${e.originalName}","${e.prize}",${e.count || 1}\n`);
    } else if (type === 'spray-logs') {
        csv = '\uFEFFDatum,Spielername,Platzierung,Auszahlung,Anzahl_Einträge\n';
        entries.forEach(e => csv += `${e.latestDate},"${e.originalName}","${e.place}",${e.payout},${e.count || 1}\n`);
    } else if (type === 'cland') {
        csv = '\uFEFFDatum,Spielername,Drops,Kills,Auszahlung,Anzahl_Einträge\n';
        entries.forEach(e => csv += `${e.latestDate},"${e.originalName}",${e.drops},${e.kills},${e.payout},${e.count || 1}\n`);
    } else if (type === 'ammu') {
        csv = '\uFEFFDatum,Spielername,Anfahrten,Auszahlung,Anzahl_Einträge\n';
        entries.forEach(e => csv += `${e.latestDate},"${e.originalName}",${e.count},${e.payout},${e.count || 1}\n`);
    } else if (type === 'invites') {
        csv = '\uFEFFDatum,Spielername,Invites,Platzierung,Belohnung,Anzahl_Einträge\n';
        entries.forEach(e => csv += `${e.latestDate},"${e.originalName}",${e.invites},"${e.place}","${e.reward}",${e.count || 1}\n`);
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showMessage(`✅ Daten erfolgreich als CSV exportiert!`, 'success');
}

// ===================================
// NAVIGATION
// ===================================

function switchTab(tabName) {
    // Tabs aktualisieren
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    
    event.currentTarget.classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===================================
// HILFSFUNKTIONEN
// ===================================

function formatNumber(num) {
    return num.toLocaleString('de-DE');
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function showMessage(text, type = 'success') {
    // Vorherige Nachrichten entfernen
    document.querySelectorAll('.message').forEach(m => m.remove());
    
    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        ${text}
    `;
    
    // In aktive Section einfügen
    const activeSection = document.querySelector('.section.active');
    if (activeSection) {
        activeSection.insertBefore(message, activeSection.firstChild);
        
        // Nach 4 Sekunden entfernen
        setTimeout(() => {
            message.style.transition = 'opacity 0.5s';
            message.style.opacity = '0';
            setTimeout(() => message.remove(), 500);
        }, 4000);
    }
}

// Tastatur-Shortcuts
document.addEventListener('keydown', (e) => {
    // Strg + S = Speichern verhindern
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        showMessage('💾 Alle Daten werden automatisch gespeichert!', 'success');
    }
});