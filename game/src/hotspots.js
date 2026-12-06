"use strict";
/* hotspots.js — every place in the workshop Sari can look at, talk to
   or use, and the story-born puzzle chain that runs through them:
   coffee wakes Pak Darma's memory → the key sleeps in the biscuit tin
   → the tin opens the cabinet → the cabinet gives up its tube →
   the tube wakes the radio → the storm-loose antenna by the window
   brings the broadcast home. */

function hotspotLabel(S, h) {
  if (h.id === "radio" && S.selectedItem === "tube") return "Pasang Tabung Radio ke Radio Tua";
  if (h.id === "cabinet" && S.selectedItem === "key") return "Buka Lemari Kaca dengan Kunci";
  return h.label;
}

const HOTSPOTS = [
  {
    id: "darma", label: "Pak Darma", x: 150, y: 440, w: 140, h: 180, standX: 320, marker: [156, 486],
    use(S, say) {
      S.talkCount += 1;
      if (!S.flags.metDarma) {
        S.flags.metDarma = true;
        say(LINES.darmaFirst);
      } else if (S.flags.broadcastOn) {
        say([{ who: "Pak Darma", text: "Duduk, Nduk. Bagian pewayangan paling bagus selalu di tengah-tengah begini." }]);
      } else if (S.flags.tubeInstalled) {
        say(LINES.darmaAfterInstall);
      } else if (S.flags.tubeTaken) {
        say(LINES.darmaAfterTube);
      } else if (S.flags.keyTaken) {
        say(LINES.darmaAfterKey);
      } else if (S.flags.tinHintKnown) {
        say(LINES.darmaHintRepeat);
      } else if (S.talkCount >= 4) {
        say(LINES.darmaChatty);
      } else {
        say(LINES.darmaNoCoffee);
      }
    },
  },
  {
    id: "coffeepot", label: "Teko Kopi", x: 356, y: 428, w: 110, h: 76, standX: 420, marker: [392, 452],
    use(S, say) {
      if (!S.flags.coffeeGiven) {
        S.flags.coffeeGiven = true;
        S.flags.tinHintKnown = true;
        S.flags.metDarma = true;
        S.darmaMood = "smile";
        say(LINES.darmaCoffee);
      } else {
        say([{ who: "Sari", text: "Tekonya sudah kosong. Mbah sudah dapat kopinya — dan ingatannya langsung kembali." }]);
      }
    },
  },
  {
    id: "tin", label: "Kaleng Biskuit", x: 368, y: 128, w: 98, h: 66, standX: 415, marker: [417, 120],
    use(S, say) {
      if (!S.flags.tinOpened) {
        S.flags.tinOpened = true;
        S.flags.keyTaken = true;
        addToInventory(S, "key");
        if (S.flags.tinHintKnown) {
          say([
            { who: "Sari", text: "Di bawah biskuit paling bawah... betul kata Mbah. Kunci lemari!" },
            { who: "Sari", text: "Dapat: Kunci Lemari." },
          ]);
        } else {
          say([
            { who: "Sari", text: "Iseng buka kaleng biskuit... lho, kok ada kunci di bawah biskuitnya?" },
            { who: "Pak Darma", text: "Oh! Itu dia! Mbah ingat sekarang — Mbah yang menyembunyikannya dari kucing." },
            { who: "Sari", text: "Dapat: Kunci Lemari." },
          ]);
          S.flags.tinHintKnown = true;
        }
      } else if (!S.inventory.includes("key") && !S.flags.cabinetOpen) {
        say([{ who: "Sari", text: "Kalengnya tinggal remah biskuit. Kuncinya sudah di tangan." }]);
      } else {
        say([{ who: "Sari", text: "Tinggal remah biskuit. Yang manis-manis memang cepat habis di rumah ini." }]);
      }
    },
  },
  {
    id: "cabinet", label: "Lemari Kaca", x: 1086, y: 236, w: 150, h: 268, standX: 1030, marker: [1161, 224],
    use(S, say) {
      if (!S.flags.cabinetOpen) {
        if (S.selectedItem === "key") {
          S.flags.cabinetOpen = true;
          S.selectedItem = null;
          say([
            { who: "Sari", text: "Klik... kebuka. Engselnya memang rewel, persis kata Mbah." },
            { who: "Sari", text: "Di rak paling atas: tabung radio serep, masih mulus." },
          ]);
        } else {
          say([
            { who: "Sari", text: "Terkunci gembok kuningan. Tidak bisa dibuka paksa — kacanya bisa pecah." },
            { who: "Sari", text: "Harus pakai kuncinya. Mbah menyimpannya di suatu tempat yang aman... terlalu aman." },
          ]);
        }
      } else if (!S.flags.tubeTaken) {
        S.flags.tubeTaken = true;
        addToInventory(S, "tube");
        say([
          { who: "Sari", text: "Sari ambil tabungnya, dibungkus kain lap seperti menggendong bayi." },
          { who: "Sari", text: "Dapat: Tabung Radio." },
        ]);
      } else {
        say([{ who: "Sari", text: "Tabung-tabung tua lainnya sudah redup semua. Yang bagus tinggal yang di tangan Sari." }]);
      }
    },
  },
  {
    id: "radio", label: "Radio Tua", x: 694, y: 258, w: 312, h: 216, standX: 640, marker: [850, 246],
    use(S, say) {
      if (S.flags.broadcastOn) {
        say([{ who: "Sari", text: "Siaran wayangnya jernih sekali. Kerja sore ini tidak sia-sia." }]);
      } else if (S.selectedItem === "tube") {
        removeFromInventory(S, "tube");
        S.flags.tubeInstalled = true;
        say([
          { who: "Sari", text: "Tabungnya masuk... pas. Pelan-pelan... nah." },
          { who: "Sari", text: "Ada dengung halus! Radionya hidup lagi. Tapi kok belum ada suara siaran?" },
          ...LINES.darmaAfterInstall,
        ]);
      } else if (S.flags.tubeInstalled) {
        say([
          { who: "Sari", text: "Dengungnya ada, lampunya menyala, tapi siarannya belum masuk." },
          { who: "Sari", text: "Kata Mbah: kabel antena di dekat jendela copot kena badai kemarin." },
        ]);
      } else {
        say([
          { who: "Sari", text: "Radio kesayangan Mbah. Mati total sejak kemarin — tabung utamanya wafat." },
          { who: "Sari", text: "Yang serep ada di lemari kaca. Kalau lemari itu bisa dibuka..." },
        ]);
      }
    },
  },
  {
    id: "antenna", label: "Kabel Antena", x: 372, y: 262, w: 92, h: 130, standX: 430, marker: [410, 250],
    use(S, say) {
      if (S.flags.antennaFixed) {
        say([{ who: "Sari", text: "Kabelnya sudah tersambung rapat. Jangan disentuh lagi, nanti copot." }]);
      } else if (!S.flags.tubeInstalled) {
        say([{ who: "Sari", text: "Ujung kabel antenanya tergantung lepas di dekat jendela. Tapi percuma disambung — radionya sendiri belum hidup." }]);
      } else {
        S.flags.antennaFixed = true;
        S.flags.broadcastOn = true;
        S.darmaMood = "smile";
        const lines = [...LINES.ending];
        lines.push(...(S.flags.coffeeGiven ? LINES.endingCoffee : LINES.endingNoCoffee));
        say(lines);
      }
    },
  },
  {
    id: "clock", label: "Jam & Kalender", x: 946, y: 86, w: 220, h: 140, standX: 1000, marker: [1050, 76],
    use(S, say) {
      say([
        { who: "Sari", text: "Jam menunjukkan pukul 18.50. Siaran wayang mulai jam tujuh — masih ada waktu, tapi tidak banyak." },
        { who: "Sari", text: "Di kalender, tanggal 6 dilingkari merah: 'malam wayang, jangan sampai radio mati'." },
      ]);
    },
  },
  {
    id: "tools", label: "Papan Perkakas", x: 700, y: 96, w: 210, h: 150, standX: 800, marker: [805, 86],
    use(S, say) {
      say([
        { who: "Sari", text: "Obeng, tang, dan solder tersusun rapi. Empat puluh tahun Mbah merawat radio orang sekampung dari papan ini." },
      ]);
    },
  },
];

function hotspotAt(mx, my) {
  for (const h of HOTSPOTS) {
    if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) return h;
  }
  return null;
}
