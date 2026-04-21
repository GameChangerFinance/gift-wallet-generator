# Gift Wallet Generator

A simple web tool to generate and fund **GameChanger Gift Wallets in bulk** for events, workshops and classrooms.

It helps organizers create many redeemable gift wallets at once, each one with its own:

- password
- label / name
- hint
- description
- QR gift wallet file

After generating the wallets, the app can also prepare the **multi-output funding transactions** needed to fund them in bulk, which is especially useful when onboarding many people at the same time.

## Live app

**Online deploy:** https://gift-wallet-generator.netlify.app/

## Real-world use

This tool was used at this event:

- https://x.com/blockdev_id/status/1875363843758854462

## What this app does

The generator is designed for scenarios where you want to prepare many gift wallets ahead of time and then distribute them physically or digitally.

Typical use cases:

- blockchain workshops
- classrooms
- conferences
- community onboarding events
- hackathons
- product demos

Main workflow:

1. Configure the event details and wallet patterns.
2. Generate many gift wallets in bulk.
3. Download the generated wallet QR files.
4. Build the bulk funding transactions.
5. Sign and submit those transactions with GameChanger Wallet.
6. Hand out the funded gift wallets so attendees can scan and redeem them with their password.

## Features

- Bulk generation of GameChanger Gift Wallets
- Custom wallet naming patterns using `{index}`
- Custom password patterns using `{index}`
- Custom hint patterns
- Custom description patterns
- Bulk funding through multi-output transactions
- Configurable number of outputs per transaction
- Preprod and mainnet support
- Pure client-side flow with GameChanger Wallet integration
- Local state persistence in the browser
- Monitoring workspace generation for created wallets

## How it works

This app uses the **GameChanger Wallet** browser library and generates action URLs that are executed wallet-side.

In practice, the web app helps you prepare the data and the transaction definitions, while the wallet handles the signing flow.

The app works in two main phases:

### 1) Wallet generation

The app creates gift wallets in bulk using patterns such as:

- `wallet-name-pattern`: `Class A {index}`
- `wallet-password-pattern`: `Secret_{index}`
- `wallet-hint-pattern`: `Ask the teacher`

This makes it easy to prepare many unique wallets quickly.

### 2) Bulk funding

Once wallets are generated, the app prepares one or more transactions to fund all generated addresses.

This reduces manual work and is ideal for large groups.

## Default configurable fields

Some of the main inputs supported by the app are:

- `event-name`
- `event-URL`
- `event-msg`
- `number-of-wallets`
- `wallet-name-pattern`
- `wallet-password-pattern`
- `wallet-hint-pattern`
- `coin-amount`
- `num-of-outputs-per-tx`
- `use-testnet`
- `use-debug`

Patterns can use `{index}` so each generated wallet gets its own unique value.

## Running locally

This project is fully static and can be served locally with a simple HTTP server.

### Option 1: use the included script

```bash
./serve.sh
```

### Option 2: run Python directly

```bash
python3 -m http.server -d www
```

Then open the local URL shown by the server in your browser.

## Project structure

```text
www/
  index.html          # app entry point
  main.js             # UI state and app flow
  walletGenerator.js  # bulk gift wallet generation action
  airdrop.js          # bulk funding transaction builder
  pair.js             # monitoring workspace creation
  utils.js            # local storage and form helpers
  style.css           # app styles
serve.sh              # local static server helper
```

## Notes

- This is a **client-side** app.
- It relies on **GameChanger Wallet** to execute the generated actions.
- Browser local storage is used to keep app state and captured exports.
- The tool is especially useful when preparing onboarding packs for many attendees.

## License

MIT
