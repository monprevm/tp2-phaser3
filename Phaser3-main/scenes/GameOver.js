export default class GameOver extends Phaser.Scene {
  constructor() {
    super("gameover");
  }

  init(data) {
    this.won = data.won;
    this.score = data.score;
  }

  create() {
    const cx = this.cameras.main.width / 2;
    const cy = this.cameras.main.height / 2;

    this.add.rectangle(cx, cy, 800, 600, this.won ? 0x003300 : 0x330000);

    const titulo = this.won ? "¡GANASTE!" : "PERDISTE";
    const color = this.won ? "#00ff88" : "#ff4444";

    this.add.text(cx, cy - 100, titulo, {
      fontSize: "72px",
      fill: color,
      fontStyle: "bold",
      stroke: "#000000",
      strokeThickness: 6,
    }).setOrigin(0.5);

    const mensaje = this.won
      ? "¡Excelente! Superaste los 100 puntos."
      : "Se acabó el tiempo. ¡Intentalo de nuevo!";

    this.add.text(cx, cy, mensaje, {
      fontSize: "24px",
      fill: "#ffffff",
    }).setOrigin(0.5);

    this.add.text(cx, cy + 70, `Puntaje final: ${this.score}`, {
      fontSize: "32px",
      fill: "#ffff00",
      fontStyle: "bold",
    }).setOrigin(0.5);

    const btn = this.add.text(cx, cy + 160, "[ JUGAR DE NUEVO ]", {
      fontSize: "28px",
      fill: "#ffffff",
      backgroundColor: "#444444",
      padding: { x: 20, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on("pointerover", () => btn.setStyle({ fill: "#ffff00" }));
    btn.on("pointerout",  () => btn.setStyle({ fill: "#ffffff" }));
    btn.on("pointerdown", () => this.scene.start("game"));
  }
}