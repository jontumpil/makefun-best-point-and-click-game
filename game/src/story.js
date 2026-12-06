"use strict";
/* story.js — the evening's small story and everything Pak Darma
   remembers. The puzzle chain is born here, not bolted on:
   the radio died before tonight's wayang broadcast, its spare tube
   sleeps in the locked cabinet, and the cabinet key sleeps in the
   biscuit tin — where Pak Darma hid it after the cat knocked the
   cabinet over last week. He remembers more once he has his coffee. */

function freshStoryState() {
  return {
    flags: {
      metDarma: false,       // Sari has greeted her grandfather
      coffeeGiven: false,     // the coffee reached Pak Darma (he remembers kindness)
      tinHintKnown: false,    // he has told her where the key sleeps
      tinOpened: false,
      keyTaken: false,
      cabinetOpen: false,
      tubeTaken: false,
      tubeInstalled: false,
      antennaFixed: false,
      broadcastOn: false,
    },
    talkCount: 0,             // Pak Darma counts conversations, and comments on them
    sariX: 470,
    sariFacing: 1,
    darmaMood: "calm",
    animTick: 0,
  };
}

/* Every line the game can say, keyed so hotspots.js reads like a script. */
const LINES = {
  opening: [
    { who: "Sari", text: "Radio Mbah Darma mati total... Padahal siaran wayang mulai jam tujuh." },
    { who: "Pak Darma", text: "Tabungnya yang wafat, Nduk. Yang serep ada di lemari kaca itu." },
    { who: "Sari", text: "Lemarinya terkunci. Kuncinya di mana, Mbah?" },
    { who: "Pak Darma", text: "Hmm... Mbah lupa. Ngantuk. Seandainya ada kopi..." },
  ],
  darmaFirst: [
    { who: "Pak Darma", text: "Sari? Sudah makan? Mbah dari tadi menatap radio itu saja." },
    { who: "Sari", text: "Biar Sari yang bereskan, Mbah. Mbah duduk saja." },
  ],
  darmaNoCoffee: [
    { who: "Sari", text: "Kunci lemari kaca itu Mbah simpan di mana?" },
    { who: "Pak Darma", text: "Di... aduh, di ujung lidah. Kepala Mbah berat, Nduk. Kopi dulu, mungkin." },
  ],
  darmaCoffee: [
    { who: "Sari", text: "Ini kopinya, Mbah. Masih panas, hati-hati." },
    { who: "Pak Darma", text: "Nah! Kepala langsung terang. Kunci lemari itu..." },
    { who: "Pak Darma", text: "...Mbah selipkan di KALENG BISKUIT di rak, sejak kucing mengobrak-abrik lemari minggu lalu." },
    { who: "Sari", text: "Pantas dicari ke mana-mana tidak ketemu. Makasih, Mbah!" },
  ],
  darmaHintRepeat: [
    { who: "Pak Darma", text: "Kaleng biskuit di rak itu, Nduk. Kuncinya di dalam, di bawah biskuit paling bawah." },
  ],
  darmaAfterKey: [
    { who: "Pak Darma", text: "Sudah ketemu kuncinya? Lemari kaca itu bukanya pelan-pelan, engselnya rewel." },
  ],
  darmaAfterTube: [
    { who: "Pak Darma", text: "Pasang tabungnya pelan-pelan, Nduk. Kaca tabung itu rapuh, seperti hati orang tua." },
    { who: "Sari", text: "Siap, Mbah. Sari pegang pakai kain, tidak pakai tangan kosong." },
  ],
  darmaAfterInstall: [
    { who: "Pak Darma", text: "Sudah bunyi dengung? Berarti tinggal antenanya. Kemarin badai, kabelnya copot di dekat jendela." },
    { who: "Sari", text: "Yang di jendela itu? Biar Sari sambungkan lagi." },
  ],
  darmaChatty: [
    { who: "Pak Darma", text: "Kamu bolak-balik bertanya terus, Nduk. Persis ibumu dulu. Mbah senang." },
  ],
  ending: [
    { who: "Sari", text: "Bunyi! Siarannya bunyi, Mbah!" },
    { who: "Pak Darma", text: "Ha! Dalangnya sudah mulai. Duduk sini, Nduk. Malam ini kita dengar sampai selesai." },
  ],
  endingCoffee: [
    { who: "Pak Darma", text: "Radio bunyi, kopi masih hangat. Malam yang sempurna. Terima kasih, Nduk." },
  ],
  endingNoCoffee: [
    { who: "Pak Darma", text: "Radio bunyi... tapi kopi Mbah mana? Hahaha. Bercanda, Nduk. Terima kasih." },
  ],
};
