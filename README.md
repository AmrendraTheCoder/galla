# Galla — bolo, aur hisaab jeeto

A voice-first khata (credit ledger) for India's kirana shops, built for the **India Runs on Voice** hackathon (Scaler × Wispr Flow). Theme: **Small business**.

Kirana shopkeepers give udhaar all day and track it in a paper bahi or in memory. Entries get skipped in rush hours, so the cash in the galla (drawer) does not match at night and nobody is sure who owes what. Galla lets the shopkeeper do the books by speaking, in Hindi or Hinglish, while their hands stay on the counter.

**Live:** <https://amrendrathecoder.github.io/galla/> (open in Chrome) · Ledger: <https://amrendrathecoder.github.io/galla/ledger.html> · Pitch deck: [`pitch/Galla-pitch-deck.pdf`](pitch/Galla-pitch-deck.pdf)

## What is in this repo

| Page | What it is |
|---|---|
| `index.html` — **Galla Bazaar** | A 3D mohalla bazaar with three stalls (kirana, sabzi, chai). You walk, order, bargain, take udhaar and pay entirely by voice. It shows the customer side of voice commerce and doubles as a practice world. |
| `ledger.html` — **Galla Ledger** | The shopkeeper's tool. Every spoken entry scores runs, and the nightly cash tally is a cricket match: if the counted cash matches the books, you win the day. A mismatch triggers a spoken "review" to find the missed entry. |

## Run it

One command with Docker:

```bash
docker compose up --build
```

Then open <http://localhost:8080> in **Google Chrome** (the bazaar) or <http://localhost:8080/ledger.html> (the ledger).

Without Docker:

```bash
python3 -m http.server 8080
```

No API keys, accounts or secrets are needed. Everything is static files.

## Try saying

**Bazaar:** "kirana chalo" → "do Parle-G aur ek kilo cheeni dena" → "kitna hua" → "udhaar likh do" or "paise le lo". At the sabzi stall: "aadha kilo tamatar aur ek kilo pyaaz" → "thoda kam karo didi".

**Ledger:** "Ramesh ko 200 ka udhaar" · "500 ki bikri" · "Sunita ne 300 diye" · "Ramesh ka kitna baaki" · "galla band" → then say the cash you counted.

No microphone? Every step also works through the text box and the tappable example phrases.

## How it handles noise, accents and mixed language

- Understands Devanagari and Latin transcripts, and Hindi-English mixing ("ek packet", "total kitna hua").
- Accepts spelling and accent variants (cheeni / chini / shakkar / sugar) and quantities as digits, Hindi words or fractions (do, aadha kilo, paav, dedh, 250 gram).
- When the recogniser is unsure and the sentence would change an order or take money, it repeats what it heard and asks "sahi hai?" before acting.
- A stray single word that matches nothing is treated as background noise and ignored.
- "Galat" undoes the last entry. Every amount is spoken back before money moves.
- Listening pauses while the app is speaking, so it never hears itself.

## What it depends on

- **Chrome's Web Speech API** for speech recognition (`hi-IN`) and speech synthesis. Recognition needs an internet connection and Chrome or Edge; Safari and Firefox fall back to typing.
- **three.js r160** (vendored in `vendor/`, MIT licence) for the 3D world.
- **No backend.** Language understanding is a rule-based parser in the page. Ledger data stays in the browser's `localStorage`.

## Known limits

- The same name heard in two scripts ("Ramesh" and "रमेश") becomes two separate khatas.
- Data lives in one browser; there is no sync or backup yet.
- The WhatsApp reminder opens a pre-filled text message, not yet a recorded voice note.

## Roadmap

1. Swap browser speech for an Indic speech model so it works on low-cost Android phones and in more languages.
2. Phone-number khata with WhatsApp voice-note reminders.
3. 100-shop pilot in one town, measuring daily voice logging, cash-tally match rate and overdue udhaar.
