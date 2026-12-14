# Pages of Us — Anniversary Scrapbook
🌐 **Language:** [Indonesia](README.md)

An interactive 20-page digital scrapbook with a classic romantic theme (*maroon & cream*), complete with a passcode lock, 3D page-turning effects, a vinyl music player, a photo lightbox, and an interactive candle-blowing feature via microphone.

## Web Preview

<p align="center">
  <img src="./assets/preview.png" alt="Pages of Us opening screen preview" width="800"/>
</p>

---

## Project Structure

```text
├── index.html          # Main HTML structure
├── style.css           # Custom styling, paper texture theme, 3D book & candle animations
├── script.js           # Configuration (CONFIG), 20 scrapbook pages & interaction logic
├── assets/
│   ├── photos.js       # Photo paths, focal positions (pos), and zoom settings per slide
│   ├── images/         # Folder for slide photos (empty in template repo)
│   └── slide20/        # Folder for 11 heart-collage photos on Slide 20 (empty in template repo)
└── music/              # Folder for .mp3 audio files for Slide 17 (empty in template repo)
```

---

## How to Use This Template

### 1. Running Locally
Because this project uses the Web Audio API (`getUserMedia` for the candle-blowing feature) and local assets, run it through a local server:

- **VS Code**: Right-click `index.html` → **Open with Live Server**
- **Python**:
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.

### 2. Customizing Couple Info, Passcode & Dates
Open `script.js` and edit the `CONFIG` section:
- `SECRET_PASSWORD`: The passcode to unlock the book (default: `"1809"`).
- `PARTNER_1` & `PARTNER_2`: Names, birthdates, zodiac signs, hobbies, favorite things, and quotes.
- `SPECIAL_DATE`, `CALENDAR_MONTH`, `CALENDAR_DAY`: Special date and calendar highlights on Slide 4 & Slide 14.

### 3. Adding Your Own Photos
1. Place your photos into each corresponding slide folder inside `assets/images/` and `assets/slide20/`.
2. Update the file names in `assets/photos.js`.
3. To adjust the focal position and zoom level so photos are not awkwardly cropped, use the object format:
   ```js
   slide9: {
     strip1: { src: "./assets/images/slide9/moment2.png", pos: "50% 35%", zoom: 1.1 }
   }
   ```

### 4. Adding MP3 Songs (Slide 17)
1. Place your `.mp3` files into the `music/` folder.
2. Update the title, artist, and `mp3` path under `CONFIG.SONGS` in `script.js`. If `mp3` is left empty (`""`) or the file does not exist, the player automatically falls back to the built-in music box melody.

---

## Application Flow (Flowchart)

```mermaid
flowchart TD
    A["Open index.html"] --> B["Padlock Screen (Welcome Screen)"]
    B --> C{"Enter Passcode (Numpad / Keyboard)"}
    C -- "Incorrect" --> D["Shake Animation & Try Again"]
    D --> C
    C -- "Correct" --> E["Padlock Unlocks + Petals & Sparkles"]
    E --> F["20-Page Scrapbook (3D Page Curl)"]
    F --> G["Slides 1-16: Stories, Photos, Calendar & Stickers"]
    F --> H["Slide 17: Vinyl Player (MP3 / Music Box)"]
    F --> I["Slide 18: Letter & Bunny Doodle"]
    F --> J["Slide 19: Blow Out Candle (Microphone / Click Flame)"]
    J --> K["White Smoke + Confetti + Birthday/Anniversary Wish"]
    F --> L["Slide 20: Heart Collage & Close Book Button"]
    L --> M["Back Cover (Year One)"]
    M -- "Open Again" --> B
```

---

## Copyright & License

**Copyright © 2026 Alvaro Raka Pratama (`seevaroo`). All rights reserved.**

The source code in this repository is published for viewing purposes only. You are **not permitted** to copy, modify, distribute, re-host, or use this code for personal or commercial purposes without written permission from the copyright holder.

### Commercial / Usage License
To obtain official permission to use this source code, a license fee of **IDR 50,000** applies.

**Terms after payment:**
- **Permitted:** Use the code for 1 personal project and modify its appearance/features to suit that project.
- **Prohibited:** Reselling the raw source code, distributing it publicly for free, or claiming it as your own work.

### How to Obtain a License
1. Make a payment of **IDR 50,000** via the QRIS code below:

<p align="center">
  <img src="./qr_ID1026632472795_05.11.26_1793845832_1793845832834.jpeg" alt="License Payment QRIS" width="250"/>
</p>

2. Send your proof of payment along with your GitHub username via one of the contacts below:

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/6285772029835)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://instagram.com/seevaroo)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:alvarorkpratama@gmail.com)

3. You will receive official confirmation and usage permission once your payment is verified.
