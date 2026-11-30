# Galla — demo video script

**Length:** 4:28 · **Format:** 1280×720, H.264 + AAC · **File:** `demo/Galla-demo.mp4`

The video was recorded automatically by [`record.mjs`](record.mjs) against the real app in headless Chrome, then pauses were trimmed by [`tighten.py`](tighten.py). Every spoken line was produced with macOS text-to-speech and sent through the same code path the microphone uses. The video says this on screen ("Demo recording · voice input simulated with text-to-speech").

**Voices:** narrator = Aman (Indian English). Everyone speaking Hindi = Lekha (Hindi), pitch-shifted so each character sounds different: the shopkeeper and Gupta ji lower, Sunita didi higher.

**On-screen captions:** every Hindi line has an English caption, so judges who don't read Hindi can follow.

---

## 0:00 – 0:27 · The problem (pitch deck slides 1, 2, 4)

| Time | Who | Says | Screen |
|---|---|---|---|
| 0:00 | Narrator | "This is Galla: a voice-first khata, or credit ledger, for India's kirana shops." | Slide 1, title |
| 0:01 | Narrator | "Built for India Runs on Voice, in the small business track." | Slide 1 |
| 0:05 | Narrator | "A kirana owner gives udhaar, or credit, many times a day, and writes it in a paper notebook, or just remembers it." | Slide 2, the problem |
| 0:12 | Narrator | "In rush hours, entries get skipped. At night the cash in the drawer doesn't match, and at month-end nobody is sure who owes what." | Slide 2 |
| 0:17 | Narrator | "Typing into an app during a sale is a chore, so most shopkeepers go back to the notebook." | Slide 2 |
| 0:22 | Narrator | "Galla turns the day's bookkeeping into a cricket match. The shopkeeper just speaks, and wins the day when the cash drawer matches the books." | Slide 4, the product |

## 0:27 – 1:49 · Galla Ledger: the shopkeeper's tool (`ledger.html`)

| Time | Who | Says (Hindi) | English caption | What the app does |
|---|---|---|---|---|
| 0:27 | Narrator | "Here's the shopkeeper's screen. The phone sits on the counter and listens. Every entry is spoken, and every answer is spoken back." | | Ledger opens empty |
| 0:34 | Shopkeeper | गल्ले में शुरुआत 1000 | The drawer starts with ₹1,000 | Sets opening cash |
| 0:40 | Shopkeeper | रमेश को 200 का उधार | ₹200 on credit to Ramesh | Opens Ramesh's khata, +2 runs |
| 0:47 | Shopkeeper | 500 की बिक्री | ₹500 cash sale | Logs sale, +1 run |
| 0:52 | Shopkeeper | रमेश ने 100 दिए | Ramesh paid ₹100 | "Four!" Balance now ₹100 |
| 0:58 | Shopkeeper | रमेश का कितना बाकी | How much does Ramesh owe? | Speaks "₹100" |
| 1:02 | Narrator | "At closing time, the shopkeeper says: galla band." | | |
| 1:05 | Shopkeeper | गल्ला बंद | Close the drawer | "Last over! ₹1,600 should be in the drawer" |
| 1:13 | Narrator | "Galla expects sixteen hundred in the drawer. Our shopkeeper counts only fifteen hundred." | | |
| 1:18 | Shopkeeper | 1500 | I counted ₹1,500 | "₹100 short. Let's take a review!" |
| 1:28 | Shopkeeper | 100 का खर्चा, दूध वाले को दिया | ₹100 expense, paid to the milkman | "Review successful, not out!" Day won |
| 1:39 | Narrator | "Not out. The winning streak and the Bahi score build a record of clean books that a lender can trust." | | Scoreboard shows streak 1, Bahi 100 |
| 1:44 | Narrator | "And the khata shows who owes what, with a polite WhatsApp reminder one tap away." | | Scrolls to the khata |

## 1:49 – 4:04 · Galla Bazaar: the 3D voice street (`index.html`)

| Time | Who | Says (Hindi) | English caption | What happens |
|---|---|---|---|---|
| 1:49 | Narrator | "Now the other side of the counter. Galla Bazaar is a 3D mohalla street, where everything happens by voice." | | Intro card |
| 1:55 | Narrator | "The shopper has a hundred and fifty rupees, and a shopping list from Maa." | | Street view, list and ₹150 |
| 2:00 | Bazaar | नमस्ते! माँ ने सामान की लिस्ट दी है… | Hello! Maa gave you a list and ₹150. | |
| 2:07 | Customer | किराना चलो | Go to the kirana store | Camera walks to the kirana stall |
| 2:11 | Gupta ji | आइए आइए! गुप्ता किराना में स्वागत है। | Welcome to Gupta Kirana! | Shopkeeper turns and talks |
| 2:15 | Customer | दो पारले जी और एक किलो चीनी देना | Two Parle-G and a kilo of sugar | Items appear on the counter, ₹65 |
| 2:24 | Customer | पैसे ले लो | Here's the money | Pays ₹65, items ticked off the list |
| 2:30 | Narrator | "In a noisy shop, speech gets misheard. When Galla isn't sure, it never guesses with money. It repeats what it heard, and asks." | | |
| 2:37 | Customer | एक साबुन *(low recognition confidence)* | One soap | "I heard: one soap. Is that right?" |
| 2:43 | Customer | नहीं | No | "Okay, dropped it." Nothing added |
| 2:47 | Customer | एक किलो आटा भी | A kilo of atta too | ₹40 on the counter |
| 2:53 | Customer | उधार लिख दो | Put it on my credit | ₹40 written as udhaar |
| 3:02 | Narrator | "At the sabzi stall, you can even bargain." | | |
| 3:05 | Customer | सुनीता दीदी के पास चलो | Go to Sunita didi's stall | Walks to the sabzi stall |
| 3:14 | Customer | आधा किलो टमाटर, एक किलो प्याज और एक गड्डी धनिया | Half a kilo of tomatoes, a kilo of onions and a bunch of coriander | Three items in one sentence, ₹60 |
| 3:26 | Customer | थोड़ा कम करो दीदी | A little discount, didi? | 10% off, ₹54 |
| 3:33 | Customer | पैसे ले लो | Here's the money | Pays ₹54 |
| 3:38 | Customer | राजू चाय वाले के पास चलो | Go to Raju's chai stall | Walks to the chai stall |
| 3:48 | Customer | एक कटिंग चाय देना | One cutting chai | ₹10 |
| 3:53 | Customer | पैसे ले लो | Here's the money | List complete, result card |
| 3:58 | Narrator | "List complete, three stars. Walking, ordering, bargaining, credit and paying, all without touching the screen." | | Three-star result card |

## 4:04 – 4:28 · Why voice, impact and risk (slides 6, 8, 10, end card)

| Time | Who | Says | Screen |
|---|---|---|---|
| 4:04 | Narrator | "Voice isn't a feature here. It's the only input that works when your hands are full, and your eyes are on the customer." | Slide 6 |
| 4:11 | Narrator | "We'll prove it with a hundred-shop, sixty-day pilot: daily voice logging, how often the cash matches, and overdue credit. These are targets, not results yet." | Slide 8 |
| 4:15 | Narrator | "The biggest risk is mishearing a money amount in a noisy shop. That's why Galla always speaks amounts back, and confirms when it's unsure." | Slide 10 |
| 4:22 | Narrator | "Galla. Bolo, aur hisaab jeeto: speak, and win your accounts. Try it live in Chrome." | End card with live and code links |

---

## Re-recording

```bash
node demo/record.mjs . /tmp/galla-video        # about 6 minutes; writes demo/Galla-demo.mp4 and demo/thumbnail.jpg
python3 demo/tighten.py /tmp/galla-video/raw.mp4 demo/Galla-demo.mp4 /tmp/galla-video/timeline.json
```

`record.mjs` writes straight to `demo/Galla-demo.mp4`; move that file to `raw.mp4` in the work folder before running `tighten.py`. Needs macOS (for `say` and the Lekha and Aman voices), Google Chrome and ffmpeg.

## Optional: a real-microphone take

For extra credibility, record a 20–30 second screen capture of yourself saying two or three ledger entries into the live site in Chrome, and splice it in after 1:49 or add it as a second unlisted video.
