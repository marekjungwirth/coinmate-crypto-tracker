const { app, BrowserWindow, ipcMain, nativeTheme, safeStorage } = require('electron');
const path = require('path');
const fetch = require('electron-fetch').default;
const crypto = require('crypto-js');
const Store = require('electron-store');

// Inicializace úložiště
const store = new Store();

// Výchozí nastavení
const defaultSettings = {
    apiClientId: "",
    apiPublicKey: "",
    trezorSats: 0,
    currency: "CZK", // NOVÉ: Výchozí měna
    selectedCurrencies: {
        BTC: true,
        ETH: false,
        LTC: false,
        XRP: false,
        ADA: false,
        SOL: false
    }
};

// --- Soukromý API klíč ---
// Ukládá se zašifrovaný přes Electron safeStorage (na macOS chráněný Klíčenkou),
// v config.json je jen šifrovaný text v base64. Do okna aplikace se nikdy neposílá.
function encryptKey(plain) {
    if (!plain) return '';
    if (!safeStorage.isEncryptionAvailable()) throw new Error('Šifrování (safeStorage) není dostupné');
    return safeStorage.encryptString(plain).toString('base64');
}

function getPrivateKey() {
    const enc = store.get('apiPrivateKeyEnc');
    if (!enc) return '';
    try {
        return safeStorage.decryptString(Buffer.from(enc, 'base64'));
    } catch (e) {
        console.error('[main.js] Nepodařilo se dešifrovat API klíč:', e.message);
        return '';
    }
}

// Převod ze starší verze: nešifrovaný klíč v settings přesuneme do šifrovaného úložiště
function migratePlaintextKey() {
    const saved = store.get('settings');
    if (saved && saved.apiPrivateKey && safeStorage.isEncryptionAvailable()) {
        store.set('apiPrivateKeyEnc', encryptKey(saved.apiPrivateKey));
        delete saved.apiPrivateKey;
        store.set('settings', saved);
    }
}

function getSettings() {
    const saved = store.get('settings') || {};
    // Sloučíme, aby se přidala i nová políčka (currency)
    return { 
        ...defaultSettings, 
        ...saved, 
        selectedCurrencies: { ...defaultSettings.selectedCurrencies, ...(saved.selectedCurrencies || {}) } 
    };
}

async function getCoinmateBalance() {
    const settings = { ...getSettings(), apiPrivateKey: getPrivateKey() };

    // Validace klíčů
    if (!settings.apiClientId || !settings.apiPublicKey || !settings.apiPrivateKey) {
        return { success: false, error: 'missing_keys' };
    }

    const nonce = Date.now();
    const signature = crypto.HmacSHA256(nonce + settings.apiClientId + settings.apiPublicKey, settings.apiPrivateKey).toString(crypto.enc.Hex).toUpperCase();
    
    const url = 'https://coinmate.io/api/balances'; 
    
    const body = new URLSearchParams({
        clientId: settings.apiClientId,
        publicKey: settings.apiPublicKey,
        nonce,
        signature
    });

    try {
        const response = await fetch(url, {
            method: 'POST',
            body: body,
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        
        const data = await response.json();

        if (data.error || !data.data) {
            return { success: false, error: data.errorMessage || 'API error' };
        }
        
        return { success: true, data: data.data };

    } catch (error) {
        console.error('[main.js] Chyba sítě:', error);
        return { success: false, error: 'network_error' };
    }
}

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 550,
        height: 750,
        frame: false,
        titleBarStyle: 'hidden',
        vibrancy: 'popover', 
        visualEffectState: 'active',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.loadFile('index.html');
    
    mainWindow.webContents.on('did-finish-load', () => {
        mainWindow.webContents.send('theme-updated', nativeTheme.shouldUseDarkColors);
    });
}

app.whenReady().then(() => {
    ipcMain.handle('get-coinmate-balance', getCoinmateBalance);
    
    migratePlaintextKey();

    // Do okna posíláme jen informaci, zda je klíč uložený, nikdy klíč samotný
    ipcMain.handle('get-settings', () => {
        const { apiPrivateKey, ...settings } = getSettings();
        return { ...settings, hasPrivateKey: Boolean(store.get('apiPrivateKeyEnc')) };
    });

    ipcMain.handle('save-settings', (event, newSettings) => {
        const { apiPrivateKey, hasPrivateKey, ...settings } = newSettings || {};
        try {
            // Prázdné pole = ponechat dosavadní klíč
            if (apiPrivateKey) store.set('apiPrivateKeyEnc', encryptKey(apiPrivateKey));
        } catch (e) {
            return { success: false, error: e.message };
        }
        store.set('settings', settings);
        return { success: true };
    });

    nativeTheme.on('updated', () => {
        const windows = BrowserWindow.getAllWindows();
        if (windows.length > 0) {
            windows[0].webContents.send('theme-updated', nativeTheme.shouldUseDarkColors);
        }
    });

    createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
