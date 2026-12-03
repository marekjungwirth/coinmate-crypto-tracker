# 💰 Crypto Tracker (Electron)

**[Česky](#česky) | [English](#english)**

---

# Česky

Lehká desktopová aplikace v Electronu pro sledování kurzu Bitcoinu a zůstatků na burze Coinmate v reálném čase. Umí režim soukromí, ukazuje vývoj hodnoty portfolia a započítá i úspory na hardwarové peněžence (Trezor).

## ✨ Hlavní funkce

* **Šifrované klíče:** soukromý API klíč se ukládá zašifrovaný pomocí Klíčenky macOS (Electron `safeStorage`), nikdy ne do zdrojového kódu.
* **Režim soukromí:** rozmaže zůstatky, dokud na ně nenajedete myší. Ideální do kavárny nebo vlaku.
* **Vývoj portfolia:** procentuální změna hodnoty za zvolené období (24 h, 7 d, 30 d, 1 rok).
* **Hardwarová peněženka:** ručně zadané úspory v cold storage (Trezor) se sčítají se zůstatkem na burze.
* **Nastavitelnost:** hlavní měna (CZK / EUR / USD) a jednotky (BTC / sats).
* **Tmavý / světlý režim:** automaticky podle systému macOS.

## 🛠️ Vývoj

Potřebujete Node.js (v18+) a npm.

```bash
npm install     # instalace závislostí
npm start       # spuštění ve vývojovém režimu
```

## 📦 Sestavení aplikace (macOS)

```bash
npm run build
```

Instalační `.dmg` se vytvoří ve složce `dist/`.

### ⚠️ macOS Gatekeeper

Aplikace není podepsaná placeným Apple Developer ID, takže ji macOS při prvním spuštění může zablokovat („neidentifikovaný vývojář“). Řešení:

1. Klikněte na ikonu aplikace **pravým tlačítkem** (nebo s klávesou Control).
2. Zvolte **Otevřít**.
3. V dialogu potvrďte **Otevřít**.

## ⚙️ Nastavení

Pro načtení zůstatků potřebujete API klíče z Coinmate (doporučujeme **jen oprávnění pro čtení**):

1. Klikněte na ikonu **Nastavení (⚙️)** vpravo nahoře.
2. Otevřete sekci **Coinmate API**.
3. Zadejte **Client ID**, **Public Key** a **Private Key**.

> **Bezpečnost:** Soukromý klíč se ukládá **zašifrovaný** přes Klíčenku macOS (Electron `safeStorage`) do `config.json` ve složce aplikace v *Application Support*. Po uložení se už nezobrazuje: pole zůstane prázdné, a když ho necháte prázdné, uložený klíč se nezmění. Starší verze ukládaly klíč nešifrovaně, nová verze ho při prvním spuštění sama zašifruje. I tak používejte klíč jen pro čtení, bez práva obchodovat a vybírat.

## 💻 Licence

Projekt je licencován pod licencí **ISC**.

---

# English

A lightweight Electron desktop app for tracking the Bitcoin exchange rate and your Coinmate balances in real time. It has a privacy mode, shows the trend of your portfolio value and can include savings on a hardware wallet (Trezor).

## ✨ Key features

* **Encrypted keys:** the private API key is stored encrypted with the macOS Keychain (Electron `safeStorage`), never in the source code.
* **Privacy mode:** blurs balances until you hover over them, perfect for working in public spaces.
* **Portfolio trend:** percentage change in portfolio value over a selected timeframe (24h, 7d, 30d, 1y).
* **Hardware wallet support:** manually entered cold storage funds (Trezor) are added to your exchange balance.
* **Customizable:** primary currency (CZK / EUR / USD) and units (BTC / sats).
* **Dark / light mode:** follows your macOS system theme automatically.

## 🛠️ Development

You need Node.js (v18+) and npm.

```bash
npm install     # install dependencies
npm start       # run in development mode
```

## 📦 Building the app (macOS)

```bash
npm run build
```

The `.dmg` installer is generated in the `dist/` folder.

### ⚠️ macOS Gatekeeper

The app is not signed with a paid Apple Developer ID, so macOS may block it on first launch ("unidentified developer"). To open it:

1. **Right-click** (or Control-click) the app icon.
2. Select **Open**.
3. Confirm with **Open** in the dialog.

## ⚙️ Configuration

To fetch balances you need Coinmate API keys (**read-only permission recommended**):

1. Click the **Settings (⚙️)** icon in the top-right corner.
2. Open the **Coinmate API** section.
3. Enter your **Client ID**, **Public Key** and **Private Key**.

> **Security note:** The private key is stored **encrypted** with the macOS Keychain (Electron `safeStorage`) in `config.json` in the app's folder under *Application Support*. Once saved it is never shown again: the field stays empty, and leaving it empty keeps the stored key. Older versions stored the key unencrypted; the new version encrypts it automatically on first launch. Still, use a read-only key without trading or withdrawal rights.

## 💻 License

This project is licensed under the **ISC** license.
