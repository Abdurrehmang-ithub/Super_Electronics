# Super Electronic - POS System

A Point of Sale (POS), Inventory, Repair Management, and Reporting desktop & web application built with **Next.js**, **Supabase**, and **Electron**.

## Features
- **POS Billing**: Fast checkout, receipt printing, and invoice prefixes.
- **Inventory & Sales**: Product management, stock movements, and sales history.
- **Repairs & Customers**: Repair job tracking and customer records.
- **Admin Security Password**:
  - Protects **Reset Defaults** in Settings.
  - Locks **Backup & Excel Export** (download, restore, and export).
  - Configurable in **Settings → General → Admin Security Password** (default: `1234`).
- **Windows Desktop App (`.exe`)**: Packaged with Electron (`nsis` installer + `portable` executable).

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build Windows `.exe`
```bash
npm run electron:build
```
The generated installer and portable `.exe` files will be in `dist/`.
