// Pilnuje, które czaty są nieprzeczytane i o których trzeba powiadomić.
class Unread {
  constructor() { this.known = new Map(); this.count = 0; }
  // rows: widoczne czaty od góry listy. baseline: pierwszy odczyt po wczytaniu strony.
  update(rows, baseline) {
    const fresh = [];
    rows.forEach((row, index) => {
      if (!row.unread || row.muted) { this.known.delete(row.href); return; }
      const isNew = this.known.get(row.href) !== row.preview;
      this.known.set(row.href, row.preview);
      // Nowa wiadomość przesuwa czat na górę; niżej są starsze, dopiero co doczytane przy przewijaniu.
      if (isNew && !baseline && !row.old && index < 6) fresh.push(row);
    });
    this.count = this.known.size;
    return fresh;
  }
  clear() { this.known.clear(); this.count = 0; }
}
module.exports = { Unread };
