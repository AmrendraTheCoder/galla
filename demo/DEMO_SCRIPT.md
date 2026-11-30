# Galla — demo video script

**Length:** 2:57 (limit 3:00) · **Format:** 1280×720, H.264 + AAC · **File:** `demo/Galla-demo.mp4`

The video was recorded automatically by [`record.mjs`](record.mjs) against the real app in headless Chrome. [`tighten.py`](tighten.py) then trimmed long pauses, and [`shorten.py`](shorten.py) cut whole lines to fit under three minutes. Every spoken line was produced with macOS text-to-speech and sent through the same code path the microphone uses. The video says so on screen ("Demo recording · voice input simulated with text-to-speech").

**Voices:** narrator = Aman (Indian English). Everyone speaking Hindi = Lekha (Hindi), pitch-shifted so each character sounds different: the shopkeeper and Gupta ji lower, Sunita didi higher.

**On-screen captions:** every Hindi line has an English caption, so judges who don't read Hindi can follow.

---

## 0:00 – 0:18 · The problem (pitch deck slides 1, 2, 4)

| Time | Who | Says | Screen |
|---|---|---|---|
| 0:00 | Narrator | "This is Galla: a voice-first khata, or credit ledger, for India's kirana shops." | Slide 1, title |
| 0:01 | Narrator | "A kirana owner gives udhaar, or credit, many times a day, and writes it in a paper notebook, or just remembers it." | Slide 2, the problem |
| 0:08 | Narrator | "In rush hours, entries get skipped. At night the cash in the drawer doesn't match, and at month-end nobody is sure who owes what." | Slide 2 |
| 0:13 | Narrator | "Galla turns the day's bookkeeping into a cricket match. The shopkeeper just speaks, and wins the day when the cash drawer matches the books." | Slide 4, the product |

## 0:18 – 1:17 · Galla Ledger: the shopkeeper's tool (`ledger.html`)

| Time | Who | Says (Hindi) | English caption | What the app does |
|---|---|---|---|---|
| 0:18 | Narrator | "Here's the shopkeeper's screen. The phone sits on the counter and listens. Every entry is spoken, and every answer is spoken back." | | Ledger opens empty |
| 0:25 | Shopkeeper | गल्ले में शुरुआत 1000 | The drawer starts with ₹1,000 | Sets opening cash |
| 0:31 | Shopkeeper | रमेश को 200 का उधार | ₹200 on credit to Ramesh | Opens Ramesh's khata, +2 runs |
| 0:38 | Shopkeeper | 500 की बिक्री | ₹500 cash sale | Logs sale, +1 run |
| 0:43 | Shopkeeper | रमेश ने 100 दिए | Ramesh paid ₹100 | "Four!" ₹100 still due |
| 0:49 | Shopkeeper | गल्ला बंद | Close the drawer | "Last over! ₹1,600 should be in the drawer" |
| 0:56 | Shopkeeper | 1500 | I counted ₹1,500 | "₹100 short. Let's take a review!" |
| 1:07 | Shopkeeper | 100 का खर्चा, दूध वाले को दिया | ₹100 expense, paid to the milkman | "Review successful, not out!" Day won |

## 1:17 – 2:38 · Galla Bazaar: the 3D voice street (`index.html`)

| Time | Who | Says (Hindi) | English caption | What happens |
|---|---|---|---|---|
| 1:17 | Narrator | "Now the other side of the counter. Galla Bazaar is a 3D mohalla street, where everything happens by voice." | | Intro card, then the street |
| 1:24 | Customer | किराना चलो | Go to the kirana store | Camera walks to the kirana stall |
| 1:28 | Gupta ji | आइए आइए! गुप्ता किराना में स्वागत है। | Welcome to Gupta Kirana! | Shopkeeper turns and talks |
| 1:32 | Customer | दो पारले जी और एक किलो चीनी देना | Two Parle-G and a kilo of sugar | Items appear on the counter, ₹65 |
| 1:41 | Narrator | "In a noisy shop, speech gets misheard. When Galla isn't sure, it never guesses with money. It repeats what it heard, and asks." | | |
| 1:49 | Customer | एक साबुन *(low recognition confidence)* | One soap | "I heard: one soap. Is that right?" |
| 1:55 | Customer | नहीं | No | "Okay, dropped it." Nothing added |
| 1:59 | Customer | सुनीता दीदी के पास चलो | Go to Sunita didi's stall | Walks to the sabzi stall |
| 2:08 | Customer | आधा किलो टमाटर, एक किलो प्याज और एक गड्डी धनिया | Half a kilo of tomatoes, a kilo of onions and a bunch of coriander | Three items in one sentence, ₹60 |
| 2:20 | Customer | थोड़ा कम करो दीदी | A little discount, didi? | 10% off, ₹54 |
| 2:27 | Customer | पैसे ले लो | Here's the money | Pays ₹54, list ticked off |
| 2:32 | Narrator | "List complete, three stars. Walking, ordering, bargaining, credit and paying, all without touching the screen." | | Three-star result card |

## 2:38 – 2:57 · Why voice, the main risk, end card (slides 6, 10)

| Time | Who | Says | Screen |
|---|---|---|---|
| 2:38 | Narrator | "Voice isn't a feature here. It's the only input that works when your hands are full, and your eyes are on the customer." | Slide 6 |
| 2:45 | Narrator | "The biggest risk is mishearing a money amount in a noisy shop. That's why Galla always speaks amounts back, and confirms when it's unsure." | Slide 10 |
| 2:52 | Narrator | "Galla. Bolo, aur hisaab jeeto: speak, and win your accounts. Try it live in Chrome." | End card with live and code links |

## What was cut to fit three minutes

These were recorded but cut from the final video: the hackathon-track line, "typing is a chore", the balance question, the Bahi-score line, the kirana payment, atta on credit at the kirana, the chai stall, and the impact slide. The impact targets are still in the pitch deck.

---

## Re-recording

```bash
node demo/record.mjs . /tmp/galla-video                 # about 6 minutes; writes demo/Galla-demo.mp4
mv demo/Galla-demo.mp4 /tmp/galla-video/raw.mp4
python3 demo/tighten.py /tmp/galla-video/raw.mp4 /tmp/galla-video/tight.mp4 /tmp/galla-video/timeline.json
python3 demo/shorten.py /tmp/galla-video/tight.mp4 demo/Galla-demo.mp4 /tmp/galla-video/timeline.tight.json
```

Needs macOS (for `say` and the Lekha and Aman voices), Google Chrome and ffmpeg.
