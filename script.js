/**
 * Khan Bank Mobile App - JavaScript avec persistance durable
 * Solde initial : 900 000 000 MNT avec heure mongole
 * Les données restent sauvegardées même après fermeture du navigateur
 */

// Configuration
const CONFIG = {
    INITIAL_BALANCE: 900000000,
    TIMEZONE: 'Asia/Ulaanbaatar',
    STORAGE_KEY: 'khanBankPersistentData'
};

// Données par défaut
const defaultAccountData = {
    accountNumber: "MN50 0005 00 5018191771",
    balance: CONFIG.INITIAL_BALANCE,
    transactions: [
        {
            date: "2025.04.27",
            time: "17:20",
            description: "Ухаалаг мэдээ үйлчилгээний хураамж",
            amount: -50.00,
            type: "up",
            remainingBalance: CONFIG.INITIAL_BALANCE - 50.00
        },
        {
            date: "2025.04.27",
            time: "17:20",
            description: "QPay Payment",
            amount: -7800.00,
            type: "qr",
            remainingBalance: CONFIG.INITIAL_BALANCE - 7850.00
        }
    ]
};

// État de l'application avec persistance durable
let accountData;

/**
 * Initialisation de l'application au chargement de la page
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('Khan Bank App initialized');
    loadAccountData();
    setupEventListeners();
    showPage('homePage');
});

/**
 * Chargement des données du compte avec persistance durable
 */
function loadAccountData() {
    try {
        // Essayer de charger depuis localStorage (persistance durable)
        const savedData = getSavedData();
        if (savedData) {
            accountData = savedData;
            console.log('Données chargées depuis la persistance durable');
        } else {
            // Utiliser les données par défaut
            accountData = JSON.parse(JSON.stringify(defaultAccountData));
            saveAccountData();
            console.log('Utilisation des données par défaut - première utilisation');
        }
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        accountData = JSON.parse(JSON.stringify(defaultAccountData));
    }
    
    updateAccountData();
}

/**
 * Sauvegarde des données du compte avec persistance durable
 */
function saveAccountData() {
    try {
        saveDataToPersistence(accountData);
        console.log('Données sauvegardées de manière persistante');
    } catch (error) {
        console.error('Erreur lors de la sauvegarde:', error);
    }
}

/**
 * Méthodes de persistance durable (localStorage prioritaire)
 */
function getSavedData() {
    // 1. Essayer localStorage (persistance durable - priorité 1)
    try {
        if (typeof(Storage) !== "undefined" && localStorage) {
            const data = localStorage.getItem(CONFIG.STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
        }
    } catch (e) {
        console.warn('localStorage non disponible:', e.message);
    }
    
    // 2. Fallback sur sessionStorage (moins durable)
    try {
        if (typeof(Storage) !== "undefined" && sessionStorage) {
            const data = sessionStorage.getItem(CONFIG.STORAGE_KEY);
            if (data) {
                console.warn('Utilisation de sessionStorage (données moins durables)');
                return JSON.parse(data);
            }
        }
    } catch (e) {
        console.warn('sessionStorage non disponible:', e.message);
    }
    
    // 3. Essayer avec une variable globale persistante
    try {
        if (window.persistentBankData) {
            console.warn('Utilisation des données en mémoire (non persistantes)');
            return window.persistentBankData;
        }
    } catch (e) {
        console.warn('Variables globales non disponibles:', e.message);
    }
    
    // 4. Utiliser une méthode de stockage basée sur les cookies (longue durée)
    try {
        const cookieData = getCookieData(CONFIG.STORAGE_KEY);
        if (cookieData) {
            console.warn('Utilisation des cookies (limité en taille)');
            return JSON.parse(cookieData);
        }
    } catch (e) {
        console.warn('Cookies non disponibles:', e.message);
    }
    
    return null;
}

function saveDataToPersistence(data) {
    let savedSuccessfully = false;
    
    // 1. Essayer localStorage (persistance durable - priorité 1)
    try {
        if (typeof(Storage) !== "undefined" && localStorage) {
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(data));
            savedSuccessfully = true;
            console.log('✅ Données sauvegardées dans localStorage (persistance durable)');
        }
    } catch (e) {
        console.warn('Impossible de sauvegarder dans localStorage:', e.message);
    }
    
    // 2. Sauvegarder également dans sessionStorage comme backup
    try {
        if (typeof(Storage) !== "undefined" && sessionStorage) {
            sessionStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(data));
            if (!savedSuccessfully) {
                console.log('⚠️  Données sauvegardées dans sessionStorage (moins durable)');
            }
        }
    } catch (e) {
        console.warn('Impossible de sauvegarder dans sessionStorage:', e.message);
    }
    
    // 3. Sauvegarder dans une variable globale
    try {
        window.persistentBankData = data;
        if (!savedSuccessfully) {
            console.log('⚠️  Données sauvegardées en mémoire (non persistantes)');
        }
    } catch (e) {
        console.warn('Impossible de sauvegarder dans les variables globales:', e.message);
    }
    
    // 4. Sauvegarder dans un cookie (méthode de fallback avec longue durée)
    try {
        setCookieData(CONFIG.STORAGE_KEY, JSON.stringify(data), 365); // 1 an
        if (!savedSuccessfully) {
            console.log('⚠️  Données sauvegardées dans les cookies (limité en taille)');
        }
    } catch (e) {
        console.warn('Impossible de sauvegarder dans les cookies:', e.message);
    }
    
    if (!savedSuccessfully) {
        console.error('❌ Aucune méthode de sauvegarde persistante disponible!');
    }
}

/**
 * Fonctions utilitaires pour les cookies avec durée personnalisable
 */
function setCookieData(name, value, days = 365) {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires.toUTCString() + '; path=/; SameSite=Lax';
}

function getCookieData(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for(let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) {
            return decodeURIComponent(c.substring(nameEQ.length, c.length));
        }
    }
    return null;
}

/**
 * Configuration des écouteurs d'événements
 */
function setupEventListeners() {
    // Navigation bottom
    setupBottomNavigation();
    
    // Boutons d'action
    setupActionButtons();
    
    // Champs interactifs
    setupInteractiveFields();
    
    // Boutons de retour
    setupBackButtons();
}

/**
 * Configuration de la navigation du bas
 */
function setupBottomNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            // Réinitialiser tous les états actifs
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Activer l'élément cliqué
            this.classList.add('active');
            
            // Navigation par index
            switch(index) {
                case 0: // Home
                    showPage('homePage');
                    break;
                case 1: // QPay
                    showPage('qpayPage');
                    break;
                case 2: // Transfer
                    showPage('transactionPage');
                    break;
            }
        });
    });
}

/**
 * Configuration des boutons d'action
 */
function setupActionButtons() {
    // Bouton continuer
    const continueButton = document.querySelector('.continue-button');
    if (continueButton) {
        continueButton.addEventListener('click', processTransfer);
    }

    // Boutons d'action sur la page de confirmation
    const primaryButton = document.querySelector('.action-btn.primary');
    if (primaryButton) {
        primaryButton.addEventListener('click', () => showPage('homePage'));
    }
}

/**
 * Configuration des champs interactifs
 */
function setupInteractiveFields() {
    // Champ montant
    const amountField = document.querySelector('.amount');
    if (amountField) {
        amountField.addEventListener('click', function() {
            showAmountInput(this);
        });
    }

    // QR Code QPay
    const qrCode = document.querySelector('.qr-code');
    if (qrCode) {
        qrCode.addEventListener('click', processQPayPayment);
    }
}

/**
 * Configuration des boutons de retour
 */
function setupBackButtons() {
    const backButtons = document.querySelectorAll('.back-button');
    backButtons.forEach(button => {
        button.addEventListener('click', () => showPage('homePage'));
    });
}

/**
 * Affichage d'une page spécifique
 */
function showPage(pageId) {
    // Masquer toutes les pages
    document.querySelectorAll('.page').forEach(page => {
        page.style.display = 'none';
    });

    // Afficher la page sélectionnée
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.style.display = 'block';
        
        // Actions spécifiques par page
        handlePageDisplay(pageId);
    }
}

/**
 * Actions spécifiques lors de l'affichage d'une page
 */
function handlePageDisplay(pageId) {
    switch(pageId) {
        case 'homePage':
            updateHomePageData();
            break;
        case 'transactionPage':
            resetTransferForm();
            break;
        case 'confirmationPage':
            updateConfirmationDisplay();
            break;
    }
}

/**
 * Mise à jour des données du compte
 */
function updateAccountData() {
    // Calculer le solde réel basé sur les transactions
    let calculatedBalance = CONFIG.INITIAL_BALANCE;
    accountData.transactions.forEach(transaction => {
        calculatedBalance += transaction.amount;
    });
    
    // Si différence, utiliser le solde calculé
    if (Math.abs(accountData.balance - calculatedBalance) > 0.01) {
        accountData.balance = calculatedBalance;
        // Sauvegarder automatiquement si correction nécessaire
        saveAccountData();
    }
}

/**
 * Mise à jour de la page d'accueil
 */
function updateHomePageData() {
    updateBalanceDisplay();
    updateTransactionsList();
}

/**
 * Mise à jour de l'affichage du solde
 */
function updateBalanceDisplay() {
    // Solde principal sur la carte de compte
    const balanceElement = document.querySelector('.account-balance .balance');
    if (balanceElement) {
        balanceElement.textContent = formatAmount(accountData.balance);
    }

    // Solde sur la page de transaction
    const transactionBalance = document.querySelector('.account-select .balance');
    if (transactionBalance) {
        transactionBalance.textContent = `${formatAmount(accountData.balance)} ₮`;
    }
}

/**
 * Mise à jour de la liste des transactions
 */
function updateTransactionsList() {
    const transactionList = document.querySelector('.transaction-list');
    if (!transactionList) return;

    transactionList.innerHTML = '';

    // Grouper les transactions par date
    const transactionsByDate = groupTransactionsByDate();
    const sortedDates = Object.keys(transactionsByDate).sort().reverse();

    sortedDates.forEach(date => {
        // Créer l'en-tête de date
        const dateHeader = document.createElement('div');
        dateHeader.className = 'transaction-date';
        dateHeader.textContent = date;
        transactionList.appendChild(dateHeader);

        // Ajouter les transactions pour cette date
        transactionsByDate[date].forEach(transaction => {
            const transactionElement = createTransactionElement(transaction);
            transactionList.appendChild(transactionElement);
        });
    });
}

/**
 * Groupement des transactions par date
 */
function groupTransactionsByDate() {
    return accountData.transactions.reduce((groups, transaction) => {
        const date = transaction.date;
        if (!groups[date]) groups[date] = [];
        groups[date].push(transaction);
        return groups;
    }, {});
}

/**
 * Création d'un élément de transaction
 */
function createTransactionElement(transaction) {
    const transactionItem = document.createElement('div');
    transactionItem.className = 'transaction-item';

    const iconClass = transaction.type === 'qr' ? 'qrcode' : 'arrow-up';
    const amountClass = transaction.amount < 0 ? 'negative' : 'positive';
    const amountPrefix = transaction.amount < 0 ? '' : '+';
    
    // Vérifier si la transaction est confirmée (après transfert)
    const confirmationIcon = transaction.confirmed ? '<i class="fas fa-check transaction-confirmed" title="Transaction confirmée"></i>' : '';

    transactionItem.innerHTML = `
        <div class="transaction-time">${escapeHtml(transaction.time)}</div>
        <div class="transaction-details">
            <div class="transaction-icon ${transaction.type}">
                <i class="fas fa-${iconClass}"></i>
            </div>
            <div class="transaction-info">
                <p class="transaction-description">${escapeHtml(transaction.description)}</p>
                <p class="transaction-remaining">Rem: ${formatAmount(transaction.remainingBalance)}</p>
                ${confirmationIcon}
            </div>
        </div>
        <div class="transaction-amount ${amountClass}">
            ${amountPrefix}${formatAmount(Math.abs(transaction.amount))}
        </div>
    `;

    return transactionItem;
}

/**
 * Réinitialisation du formulaire de transfert
 */
function resetTransferForm() {
    // Réinitialiser le montant
    const amountElement = document.querySelector('.amount');
    if (amountElement) {
        amountElement.textContent = '0.00';
    }

    // Réinitialiser les champs de saisie
    const inputFields = document.querySelectorAll('.input-field input');
    inputFields.forEach(input => {
        input.value = '';
    });

    // Mettre à jour le solde affiché
    updateBalanceDisplay();
}

/**
 * Affichage de la saisie de montant
 */
function showAmountInput(amountElement) {
    const currentAmount = amountElement.textContent || '0.00';
    const newAmount = prompt("Entrez le montant:", currentAmount.replace(/,/g, ''));
    
    if (newAmount !== null && !isNaN(parseFloat(newAmount)) && parseFloat(newAmount) >= 0) {
        amountElement.textContent = formatAmount(parseFloat(newAmount));
    }
}

/**
 * Traitement du transfert
 */
function processTransfer() {
    try {
        const transferData = getTransferData();
        
        if (!validateTransferData(transferData)) {
            return;
        }

        executeTransfer(transferData);
        showPage('confirmationPage');
        
    } catch (error) {
        console.error('Erreur lors du transfert:', error);
        showError('Erreur lors du traitement du transfert');
    }
}

/**
 * Récupération des données du transfert
 */
function getTransferData() {
    const amountText = document.querySelector('.amount')?.textContent || '0.00';
    const amount = parseFloat(amountText.replace(/,/g, ''));
    
    return {
        amount: amount,
        recipientAccount: document.querySelector('input[placeholder="Enter account number"]')?.value?.trim() || '',
        recipientName: document.querySelector('input[placeholder="Enter recipient name"]')?.value?.trim() || '',
        description: document.querySelector('input[placeholder="Enter transaction description"]')?.value?.trim() || 'Transfer'
    };
}

/**
 * Validation des données de transfert
 */
function validateTransferData({ amount, recipientAccount, recipientName }) {
    if (!recipientAccount) {
        showError("Veuillez entrer le numéro de compte du destinataire.");
        return false;
    }

    if (!recipientName) {
        showError("Veuillez entrer le nom du destinataire.");
        return false;
    }

    if (amount <= 0 || isNaN(amount)) {
        showError("Veuillez entrer un montant valide supérieur à 0.");
        return false;
    }

    if (accountData.balance < amount) {
        showError("Solde insuffisant pour effectuer cette transaction.");
        return false;
    }

    return true;
}

/**
 * Exécution du transfert avec sauvegarde immédiate
 */
function executeTransfer({ amount, recipientAccount, recipientName, description }) {
    const transferAmount = -amount; // Négatif pour débit
    const newBalance = accountData.balance + transferAmount;
    const mongolDate = getMongolianDate();

    const newTransaction = {
        date: formatDateFromMongolian(mongolDate),
        time: formatTimeFromMongolian(mongolDate),
        description: description,
        amount: transferAmount,
        type: "up",
        remainingBalance: newBalance,
        confirmed: true // Marquer comme confirmé après transfert
    };

    // Ajouter la transaction
    accountData.transactions.unshift(newTransaction);
    accountData.balance = newBalance;
    
    // Sauvegarder immédiatement les données
    saveAccountData();

    // Mettre à jour la page de confirmation
    updateConfirmationPage(amount, recipientName, recipientAccount, description);
}

/**
 * Mise à jour de la page de confirmation
 */
function updateConfirmationPage(amount, recipientName, recipientAccount, description) {
    const mongolDate = getMongolianDate();
    
    // Montant de succès
    const successAmount = document.querySelector('.success-amount');
    if (successAmount) {
        successAmount.textContent = `${formatAmount(amount)} MNT`;
    }

    // Date et heure
    const dateTimeElement = document.querySelector('.transaction-date-time');
    if (dateTimeElement) {
        const formattedDate = formatDateSlashFromMongolian(mongolDate);
        const formattedTime = formatTimeFromMongolian(mongolDate);
        dateTimeElement.textContent = `${formattedDate} ${formattedTime} (UTC+8)`;
    }

    // Détails de la transaction
    updateTransactionDetails(recipientName, recipientAccount, description);
}

/**
 * Mise à jour des détails de transaction
 */
function updateTransactionDetails(recipientName, recipientAccount, description) {
    const detailRows = document.querySelectorAll('.detail-row');
    
    // Solde restant
    if (detailRows[0]) {
        const balanceValue = detailRows[0].querySelector('.detail-value');
        if (balanceValue) {
            balanceValue.innerHTML = `${formatAmount(accountData.balance)} ₮ <i class="fas fa-eye"></i>`;
        }
    }

    // Destinataire
    if (detailRows[1]) {
        const recipientValue = detailRows[1].querySelector('.detail-value');
        if (recipientValue) {
            const truncatedName = truncateText(recipientName, 10);
            recipientValue.innerHTML = `${escapeHtml(truncatedName)} <span class="currency-badge small">₮</span>`;
        }
    }

    // Compte destinataire
    if (detailRows[2]) {
        const accountLabel = detailRows[2].querySelector('.detail-label');
        if (accountLabel) {
            accountLabel.textContent = recipientAccount;
        }
    }

    // Description
    if (detailRows[3]) {
        const descValue = detailRows[3].querySelector('.detail-value');
        if (descValue) {
            descValue.textContent = description;
        }
    }
}

/**
 * Mise à jour de l'affichage de confirmation
 */
function updateConfirmationDisplay() {
    // Mettre à jour le solde si nécessaire
    updateBalanceDisplay();
}

/**
 * Traitement du paiement QPay avec sauvegarde immédiate
 */
function processQPayPayment() {
    try {
        const amount = prompt("Entrez le montant du paiement QPay:", "0.00");
        
        if (amount === null || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
            return;
        }

        const paymentAmount = parseFloat(amount);

        if (accountData.balance < paymentAmount) {
            showError("Solde insuffisant pour effectuer ce paiement.");
            return;
        }

        executeQPayPayment(paymentAmount);
        showSuccess("Paiement QPay effectué avec succès!");
        showPage('homePage');
        
    } catch (error) {
        console.error('Erreur QPay:', error);
        showError('Erreur lors du paiement QPay');
    }
}

/**
 * Exécution du paiement QPay avec sauvegarde immédiate
 */
function executeQPayPayment(amount) {
    const paymentAmount = -amount; // Négatif pour débit
    const newBalance = accountData.balance + paymentAmount;
    const mongolDate = getMongolianDate();

    const newTransaction = {
        date: formatDateFromMongolian(mongolDate),
        time: formatTimeFromMongolian(mongolDate),
        description: "QPay Payment",
        amount: paymentAmount,
        type: "qr",
        remainingBalance: newBalance,
        confirmed: true // Marquer comme confirmé après paiement QPay
    };

    accountData.transactions.unshift(newTransaction);
    accountData.balance = newBalance;
    
    // Sauvegarder immédiatement les données
    saveAccountData();
}

// =================== FONCTIONS UTILITAIRES ===================

/**
 * Obtention de la date/heure en heure mongole
 */
function getMongolianDate() {
    const mongolTime = new Date().toLocaleString("en-CA", {
        timeZone: CONFIG.TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    
    const [datePart, timePart] = mongolTime.split(', ');
    const [year, month, day] = datePart.split('-');
    const [hour, minute] = timePart.split(':');
    
    return {
        year: parseInt(year),
        month: parseInt(month),
        day: parseInt(day),
        hour: parseInt(hour),
        minute: parseInt(minute)
    };
}

/**
 * Formatage de la date (YYYY.MM.DD)
 */
function formatDateFromMongolian(mongolDate) {
    const year = mongolDate.year;
    const month = String(mongolDate.month).padStart(2, '0');
    const day = String(mongolDate.day).padStart(2, '0');
    return `${year}.${month}.${day}`;
}

/**
 * Formatage de la date avec slash (YYYY/MM/DD)
 */
function formatDateSlashFromMongolian(mongolDate) {
    const year = mongolDate.year;
    const month = String(mongolDate.month).padStart(2, '0');
    const day = String(mongolDate.day).padStart(2, '0');
    return `${year}/${month}/${day}`;
}

/**
 * Formatage de l'heure (HH:MM)
 */
function formatTimeFromMongolian(mongolDate) {
    const hours = String(mongolDate.hour).padStart(2, '0');
    const minutes = String(mongolDate.minute).padStart(2, '0');
    return `${hours}:${minutes}`;
}

/**
 * Formatage des montants avec séparateurs
 */
function formatAmount(amount) {
    return Math.abs(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

/**
 * Troncature de texte
 */
function truncateText(text, maxLength) {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

/**
 * Échappement HTML pour la sécurité
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Affichage d'un message d'erreur
 */
function showError(message) {
    alert(`❌ ${message}`);
}

/**
 * Affichage d'un message de succès
 */
function showSuccess(message) {
    alert(`✅ ${message}`);
}

// =================== FONCTIONS DE DÉBOGAGE ET GESTION ===================

/**
 * Réinitialisation des données (pour débogage)
 */
function resetData() {
    if (confirm("Êtes-vous sûr de vouloir réinitialiser toutes les données? Cette action est irréversible.")) {
        accountData = JSON.parse(JSON.stringify(defaultAccountData));
        
        // Sauvegarder les données réinitialisées
        saveAccountData();
        
        updateHomePageData();
        showSuccess("Données réinitialisées avec succès!");
        showPage('homePage');
    }
}

/**
 * Affichage des informations de débogage
 */
function debugInfo() {
    console.log('=== KHAN BANK DEBUG INFO ===');
    console.log('Balance:', formatAmount(accountData.balance), 'MNT');
    console.log('Transactions:', accountData.transactions.length);
    console.log('Mongolian Time:', getMongolianDate());
    console.log('Account Data:', accountData);
    console.log('Storage Methods Available:');
    
    // Test localStorage
    try {
        if (typeof(Storage) !== "undefined" && localStorage) {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
            console.log('- localStorage: ✅ Available (PERSISTENT)');
        } else {
            console.log('- localStorage: ❌ Not available');
        }
    } catch (e) {
        console.log('- localStorage: ❌ Error:', e.message);
    }
    
    // Test sessionStorage
    try {
        if (typeof(Storage) !== "undefined" && sessionStorage) {
            console.log('- sessionStorage: ✅ Available (Session only)');
        } else {
            console.log('- sessionStorage: ❌ Not available');
        }
    } catch (e) {
        console.log('- sessionStorage: ❌ Error:', e.message);
    }
    
    console.log('- cookies:', document.cookie !== undefined ? '✅ Available' : '❌ Not available');
    console.log('- window object:', '✅ Available (Memory only)');
    
    checkPersistenceStatus();
}

/**
 * Fonction utilitaire pour vérifier l'état de persistance
 */
function checkPersistenceStatus() {
    console.log('=== PERSISTENCE STATUS ===');
    
    // localStorage
    try {
        if (typeof(Storage) !== "undefined" && localStorage) {
            const data = localStorage.getItem(CONFIG.STORAGE_KEY);
            console.log('localStorage: ✅ Available, Data present:', !!data, data ? '(' + (JSON.stringify(data).length) + ' chars)' : '');
        } else {
            console.log('localStorage: ❌ Not available');
        }
    } catch (e) {
        console.log('localStorage: ❌ Error:', e.message);
    }
    
    // sessionStorage
    try {
        if (typeof(Storage) !== "undefined" && sessionStorage) {
            const data = sessionStorage.getItem(CONFIG.STORAGE_KEY);
            console.log('sessionStorage: Available, Data present:', !!data);
        } else {
            console.log('sessionStorage: Not available');
        }
    } catch (e) {
        console.log('sessionStorage: Error:', e.message);
    }
    
    // Window persistence
    try {
        console.log('Window persistence: Available, Data present:', !!window.persistentBankData);
    } catch (e) {
        console.log('Window persistence: Error:', e.message);
    }
    
    // Cookies
    try {
        const cookieData = getCookieData(CONFIG.STORAGE_KEY);
        console.log('Cookies: Available, Data present:', !!cookieData, cookieData ? '(' + cookieData.length + ' chars)' : '');
    } catch (e) {
        console.log('Cookies: Error:', e.message);
    }
}

/**
 * Fonction pour forcer une sauvegarde manuelle
 */
function forceSave() {
    saveAccountData();
    console.log('Sauvegarde forcée effectuée');
    checkPersistenceStatus();
}

/**
 * Fonction pour vider toutes les sauvegardes
 */
function clearAllSavedData() {
    if (confirm("Êtes-vous sûr de vouloir supprimer TOUTES les données sauvegardées? Cette action est irréversible.")) {
        try {
            // Supprimer de localStorage
            if (typeof(Storage) !== "undefined" && localStorage) {
                localStorage.removeItem(CONFIG.STORAGE_KEY);
                console.log('✅ Données supprimées de localStorage');
            }
            
            // Supprimer de sessionStorage
            if (typeof(Storage) !== "undefined" && sessionStorage) {
                sessionStorage.removeItem(CONFIG.STORAGE_KEY);
                console.log('✅ Données supprimées de sessionStorage');
            }
            
            // Supprimer de la mémoire
            if (window.persistentBankData) {
                delete window.persistentBankData;
                console.log('✅ Données supprimées de la mémoire');
            }
            
            // Supprimer des cookies
            setCookieData(CONFIG.STORAGE_KEY, '', -1);
            console.log('✅ Cookies supprimés');
            
            showSuccess("Toutes les données sauvegardées ont été supprimées!");
            
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            showError("Erreur lors de la suppression des données");
        }
    }
}

/**
 * Fonction pour exporter les données
 */
function exportData() {
    try {
        const dataToExport = {
            exportDate: new Date().toISOString(),
            accountData: accountData,
            version: '1.0'
        };
        
        const dataStr = JSON.stringify(dataToExport, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `khan_bank_data_${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        showSuccess("Données exportées avec succès!");
        
    } catch (error) {
        console.error('Erreur lors de l\'export:', error);
        showError("Erreur lors de l'export des données");
    }
}

/**
 * Fonction pour importer des données
 */
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                
                // Vérifier la structure des données
                if (importedData.accountData && 
                    importedData.accountData.accountNumber && 
                    typeof importedData.accountData.balance === 'number' &&
                    Array.isArray(importedData.accountData.transactions)) {
                    
                    if (confirm("Êtes-vous sûr de vouloir importer ces données? Cela remplacera toutes les données actuelles.")) {
                        accountData = importedData.accountData;
                        saveAccountData();
                        updateHomePageData();
                        showSuccess("Données importées avec succès!");
                        showPage('homePage');
                    }
                } else {
                    showError("Format de fichier invalide");
                }
                
            } catch (error) {
                console.error('Erreur lors de l\'import:', error);
                showError("Erreur lors de l'import: fichier invalide");
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

/**
 * Auto-sauvegarde périodique (optionnelle)
 */
function startAutoSave(intervalMinutes = 5) {
    setInterval(() => {
        saveAccountData();
        console.log('Auto-sauvegarde effectuée:', new Date().toLocaleTimeString());
    }, intervalMinutes * 60 * 1000);
}

/**
 * Vérification de l'intégrité des données au démarrage
 */
function verifyDataIntegrity() {
    try {
        // Vérifier que les transactions correspondent au solde
        let calculatedBalance = CONFIG.INITIAL_BALANCE;
        accountData.transactions.forEach(transaction => {
            calculatedBalance += transaction.amount;
        });
        
        const balanceDifference = Math.abs(accountData.balance - calculatedBalance);
        
        if (balanceDifference > 0.01) {
            console.warn(`⚠️ Incohérence détectée dans le solde. Calculé: ${calculatedBalance}, Enregistré: ${accountData.balance}`);
            
            // Corriger automatiquement
            accountData.balance = calculatedBalance;
            saveAccountData();
            console.log('✅ Solde corrigé automatiquement');
        }
        
        // Vérifier la structure des transactions
        accountData.transactions.forEach((transaction, index) => {
            if (!transaction.date || !transaction.time || typeof transaction.amount !== 'number') {
                console.error(`❌ Transaction ${index} invalide:`, transaction);
            }
        });
        
        return true;
        
    } catch (error) {
        console.error('Erreur lors de la vérification d\'intégrité:', error);
        return false;
    }
}

/**
 * Fonction pour obtenir des statistiques
 */
function getAccountStatistics() {
    const stats = {
        totalTransactions: accountData.transactions.length,
        totalDebits: 0,
        totalCredits: 0,
        averageTransaction: 0,
        oldestTransaction: null,
        newestTransaction: null
    };
    
    if (accountData.transactions.length > 0) {
        let totalAmount = 0;
        
        accountData.transactions.forEach(transaction => {
            if (transaction.amount < 0) {
                stats.totalDebits += Math.abs(transaction.amount);
            } else {
                stats.totalCredits += transaction.amount;
            }
            totalAmount += Math.abs(transaction.amount);
        });
        
        stats.averageTransaction = totalAmount / accountData.transactions.length;
        
        // Trier par date pour trouver la plus ancienne et la plus récente
        const sortedTransactions = [...accountData.transactions].sort((a, b) => {
            const dateA = new Date(a.date.replace(/\./g, '-') + ' ' + a.time);
            const dateB = new Date(b.date.replace(/\./g, '-') + ' ' + b.time);
            return dateA - dateB;
        });
        
        stats.oldestTransaction = sortedTransactions[0];
        stats.newestTransaction = sortedTransactions[sortedTransactions.length - 1];
    }
    
    return stats;
}

/**
 * Affichage des statistiques
 */
function showStatistics() {
    const stats = getAccountStatistics();
    
    console.log('=== STATISTIQUES DU COMPTE ===');
    console.log('Solde actuel:', formatAmount(accountData.balance), 'MNT');
    console.log('Nombre total de transactions:', stats.totalTransactions);
    console.log('Total des débits:', formatAmount(stats.totalDebits), 'MNT');
    console.log('Total des crédits:', formatAmount(stats.totalCredits), 'MNT');
    console.log('Montant moyen par transaction:', formatAmount(stats.averageTransaction), 'MNT');
    
    if (stats.oldestTransaction) {
        console.log('Transaction la plus ancienne:', stats.oldestTransaction.date, stats.oldestTransaction.time);
    }
    if (stats.newestTransaction) {
        console.log('Transaction la plus récente:', stats.newestTransaction.date, stats.newestTransaction.time);
    }
    
    alert(`📊 Statistiques du compte:
    
Solde: ${formatAmount(accountData.balance)} MNT
Transactions: ${stats.totalTransactions}
Débits: ${formatAmount(stats.totalDebits)} MNT  
Crédits: ${formatAmount(stats.totalCredits)} MNT
Moyenne: ${formatAmount(stats.averageTransaction)} MNT`);
}

// =================== ÉVÉNEMENTS DE CYCLE DE VIE ===================

/**
 * Sauvegarde avant fermeture de la page
 */
window.addEventListener('beforeunload', function(event) {
    // Sauvegarder une dernière fois
    saveAccountData();
    console.log('💾 Sauvegarde avant fermeture de la page');
});

/**
 * Sauvegarde lors de la perte de focus de la page
 */
window.addEventListener('blur', function() {
    saveAccountData();
    console.log('💾 Sauvegarde lors de la perte de focus');
});

/**
 * Vérification lors du retour de focus
 */
window.addEventListener('focus', function() {
    // Recharger les données au cas où elles auraient été modifiées dans un autre onglet
    const savedData = getSavedData();
    if (savedData && JSON.stringify(savedData) !== JSON.stringify(accountData)) {
        console.log('🔄 Données mises à jour depuis un autre onglet');
        accountData = savedData;
        updateHomePageData();
    }
});

// =================== INITIALISATION AVANCÉE ===================

/**
 * Initialisation avancée avec vérifications
 */
function advancedInit() {
    console.log('🚀 Initialisation avancée de Khan Bank...');
    
    // Vérifier l'intégrité des données
    verifyDataIntegrity();
    
    // Démarrer l'auto-sauvegarde (toutes les 5 minutes)
    startAutoSave(5);
    
    // Afficher les statistiques en mode debug
    if (window.location.search.includes('debug=true')) {
        setTimeout(() => {
            debugInfo();
            showStatistics();
        }, 1000);
    }
    
    console.log('✅ Initialisation avancée terminée');
}

// Appeler l'initialisation avancée après le chargement
document.addEventListener('DOMContentLoaded', function() {
    // Petit délai pour s'assurer que tout est chargé
    setTimeout(advancedInit, 500);
});

// =================== FONCTIONS D'AIDE POUR DÉVELOPPEUR ===================

/**
 * Console helper - ajouter des transactions de test
 */
function addTestTransaction(amount, description = "Test Transaction") {
    const mongolDate = getMongolianDate();
    const newTransaction = {
        date: formatDateFromMongolian(mongolDate),
        time: formatTimeFromMongolian(mongolDate),
        description: description,
        amount: amount,
        type: amount < 0 ? "up" : "qr",
        remainingBalance: accountData.balance + amount,
        confirmed: true // Les transactions de test sont automatiquement confirmées
    };

    accountData.transactions.unshift(newTransaction);
    accountData.balance += amount;
    saveAccountData();
    updateHomePageData();
    
    console.log('✅ Transaction de test ajoutée:', amount, 'MNT');
}

/**
 * Console helper - simuler plusieurs transactions
 */
function simulateTransactions(count = 5) {
    const descriptions = [
        "Achat en ligne",
        "Paiement restaurant", 
        "Transfert reçu",
        "Retrait ATM",
        "Paiement facture",
        "Remboursement",
        "Achat supermarché"
    ];
    
    for (let i = 0; i < count; i++) {
        const amount = (Math.random() - 0.5) * 10000; // Entre -5000 et +5000
        const description = descriptions[Math.floor(Math.random() * descriptions.length)];
        setTimeout(() => addTestTransaction(amount, description), i * 100);
    }
    
    console.log(`🎲 Simulation de ${count} transactions lancée`);
}

// Exposer certaines fonctions globalement pour debug
if (typeof window !== 'undefined') {
    window.khanBankDebug = {
        resetData,
        debugInfo,
        checkPersistenceStatus,
        forceSave,
        clearAllSavedData,
        exportData,
        importData,
        showStatistics,
        addTestTransaction,
        simulateTransactions,
        getAccountStatistics
    };
    
    console.log('🔧 Fonctions de debug disponibles via window.khanBankDebug');
}