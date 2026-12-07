/**
 * =========================================================
 * ASET FOTO PER SLIDE — SCRAPBOOK ANNIVERSARY
 * =========================================================
 * Simpan file foto milikmu di folder `assets/images/slideX/`
 * sesuai nama file di bawah ini (atau ubah path-nya sesuai
 * nama & ekstensi file foto kamu, misalnya .jpg / .png / .webp).
 *
 * CARA MENGATUR POSISI & ZOOM FOTO:
 * Setiap foto bisa ditulis sebagai teks biasa, ATAU objek:
 *   { src: "./assets/images/slide7/him.png", pos: "50% 20%", zoom: 1.15 }
 * - `pos`  : posisi fokus foto ("center", "top", "bottom", "left", "right", atau "50% 20%")
 * - `zoom` : perbesaran foto (1 = normal, 1.2 = zoom 120%)
 *
 * Slide yang memiliki foto:
 * - Slide 1  : Cover (2 foto dalam hati kembar)
 * - Slide 6  : How We Met (1 foto polaroid)
 * - Slide 7  : Partner 1 Bio (1 foto)
 * - Slide 8  : Partner 2 Bio (1 foto)
 * - Slide 9  : Filmstrip Vertikal (3 foto)
 * - Slide 11 : Simple Story Mini-Timeline (4 foto lingkaran)
 * - Slide 12 : Our First Date Photobooth Strips (6 foto)
 * - Slide 13 : 10 Things I Love (3 foto hati)
 * - Slide 14 : You're The Best Part Collage (4 foto polaroid)
 * - Slide 15 : Polka Dot 3-Frame Vertical Reel (3 foto)
 * - Slide 16 : Giant Center Heart (1 foto besar)
 * - Slide 20 : My Only Love Heart Mosaic (11 foto)
 */
const SLIDE_PHOTOS = {
  // Slide 1: The day of Anniversary (2 foto hati kembar)
  slide1: {
    cover1: "./assets/images/slide1/image.png",
    cover2: "./assets/images/slide1/image 2.png"
  },

  // Slide 6: How we met for the 1st time (1 foto)
  slide6: {
    met: "./assets/images/slide6/image 6.png"
  },

  // Slide 7: Partner 1 Bio (1 foto)
  slide7: {
    him: "./assets/images/slide7/him.png"
  },

  // Slide 8: Partner 2 Bio (1 foto)
  slide8: {
    her: "./assets/images/slide8/her.png"
  },

  // Slide 9: Vertical 3-Photo Filmstrip (3 foto)
  slide9: {
    strip1: { src: "./assets/images/slide9/moment2.png", pos: "50% 35%" },
    strip2: "./assets/images/slide9/moment.png",
    strip3: { src: "./assets/images/slide9/moment3.png", pos: "50% 75%" }
  },

  // Slide 11: Simple Story Horizontal Mini-Timeline (4 foto)
  slide11: {
    timelineUs: "./assets/images/slide11/love.png",
    timelinePartner1: "./assets/images/slide11/partner1.jpeg",
    timelinePartner2: "./assets/images/slide11/partner2.png",
    timelineLove: "./assets/images/slide11/love.png"
  },

  // Slide 12: Our First Date — 2 Vertical Photobooth Strips (6 foto)
  slide12: {
    booth1: "./assets/images/slide12/booth1.png",
    booth2: { src:"./assets/images/slide12/booth2.png", pos:"50% 30%"},
    booth3: "./assets/images/slide12/booth3.png",
    booth4: "./assets/images/slide12/booth4.png",
    booth5: "./assets/images/slide12/booth5.png",
    booth6: "./assets/images/slide12/booth6.png"
  },

  // Slide 13: Stacked LOVE + 2 Polaroids
  slide13: {
    love1: "./assets/images/slide13/love1.png",
    love2: "./assets/images/slide13/love2.png"
  },

  // Slide 20: MY ONLY LOVE — 11-Photo Heart Mosaic Collage (11 foto)
  slide20: {
    heart1: "./assets/slide20/heart1.png",
    heart2: "./assets/slide20/heart2.png",
    heart3: "./assets/slide20/heart3.png",
    heart4: "./assets/slide20/heart4.png",
    heart5: "./assets/slide20/heart5.png",
    heart6: "./assets/slide20/heart6.png",
    heart7: "./assets/slide20/heart7.png",
    heart8: "./assets/slide20/heart8.png",
    heart9: "./assets/slide20/heart9.png",
    heart10: "./assets/slide20/heart10.png",
    heart11: "./assets/slide20/heart11.png"
  }
};

