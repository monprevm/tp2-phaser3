export default class Game extends Phaser.Scene {
  constructor() {
    super("game");
  }

  init() {
    this.score = 0;
    this.timeLeft = 60;        // Mejora 1: 60 segundos
    this.collected = [];       // Array de recolectados
    this.gameOver = false;
  }

  preload() {
    this.load.image("bg",       "public/assets/images/fondo.png");
    this.load.image("platform", "public/assets/images/platform.png");
    this.load.image("ninja",    "public/assets/images/ninja.png");
    this.load.image("square",   "public/assets/images/square.png");
    this.load.image("diamond",  "public/assets/images/rombo.png");
    this.load.image("triangle", "public/assets/images/triangle.png");
    this.load.image("bomb",     "public/assets/images/bomb.png"); 
  }

  create() {
    this.add.image(400, 300, "bg").setScale(0.555);

    // Plataformas (Mejora 4: múltiples)
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(400, 568, "platform").setScale(2).refreshBody(); // piso
    this.platforms.create(150, 420, "platform").refreshBody();             // extra 1
    this.platforms.create(650, 350, "platform").refreshBody();             // extra 2
    this.platforms.create(400, 260, "platform").refreshBody();             // extra 3

    // Jugador
    this.player = this.physics.add.sprite(100, 450, "ninja");
    this.player.setCollideWorldBounds(true);

    // Grupo de figuras
    this.shapesGroup = this.physics.add.group();

    // Colisiones
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.shapesGroup, this.platforms, this.onShapeBounce, null, this);

    // Overlap jugador + figuras → recolectar
    this.physics.add.overlap(
      this.player,
      this.shapesGroup,
      this.collectShape,
      null,
      this
    );

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();

    // --- UI ---
    this.scoreTxt = this.add.text(16, 16, "Puntos: 0", {
      fontSize: "20px", fill: "#ffffff"
    });

    // Mejora 1: texto del temporizador
    this.timerTxt = this.add.text(16, 44, "Tiempo: 60", {
      fontSize: "20px", fill: "#ffff00"
    });

    // Mejora 1: evento que descuenta tiempo cada segundo
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.tickTimer,
      callbackScope: this,
      loop: true,
    });

    // Mejora 3: intervalo 0.5s en vez de 1s
    this.time.addEvent({
      delay: 500,
      callback: this.addShape,
      callbackScope: this,
      loop: true,
    });
  }

  update() {
    if (this.gameOver) return;

    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-250);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(250);
    } else {
      this.player.setVelocityX(0);
    }

    if (this.cursors.up.isDown && this.player.body.touching.down) {
      this.player.setVelocityY(-330);
    }
  }

  // ─── Mejora 1: cuenta regresiva ───────────────────────────────
  tickTimer() {
    if (this.gameOver) return;
    this.timeLeft--;
    this.timerTxt.setText(`Tiempo: ${this.timeLeft}`);

    if (this.timeLeft <= 0) {
      this.endGame(false); // pierde por tiempo
    }
  }

  // ─── Spawnear figuras ─────────────────────────────────────────
  addShape() {
    if (this.gameOver) return;

    // Mejora 5: incluye "bomb" con 10% de probabilidad
    const tipos = ["diamond", "square", "triangle", "triangle", "square",
                   "diamond", "square", "triangle", "bomb", "square"];
    const tipo = Phaser.Math.RND.pick(tipos);
    const x    = Phaser.Math.RND.between(30, 770);

    const shape = this.shapesGroup.create(x, 0, tipo);
    shape.shapeType  = tipo;
    shape.shapeScore = this.getScore(tipo); // Mejora 2: puntaje por tipo
    shape.setBounce(0.4);
    shape.setCollideWorldBounds(true);
  }

  // ─── Mejora 2: puntaje por tipo ──────────────────────────────
  getScore(tipo) {
    const scores = {
      square:   10,
      triangle: 20,
      diamond:  30,
      bomb:    -15,  // Mejora 5: resta puntos
    };
    return scores[tipo] ?? 10;
  }

  // ─── Mejora 3: rebote en plataforma descuenta 5 pts al objeto ─
  onShapeBounce(platform, shape) {
    if (shape.shapeScore !== undefined) {
      shape.shapeScore -= 5;
      if (shape.shapeScore <= 0) {
        shape.destroy();
      }
    }
  }

  // ─── Recolectar figura ────────────────────────────────────────
  collectShape(player, shape) {
    const tipo  = shape.shapeType;
    const pts   = shape.shapeScore ?? this.getScore(tipo);

    this.collected.push(tipo);          // guarda en array
    this.score += pts;                  // Mejora 2: suma/resta puntos
    this.scoreTxt.setText(`Puntos: ${this.score}`);

    shape.destroy();

    // Mejora 2: condición de victoria → 100 puntos
    if (this.score >= 100) {
      this.endGame(true);
    }
  }

  // ─── Fin del juego (Mejora 6) ─────────────────────────────────
  endGame(won) {
    if (this.gameOver) return;
    this.gameOver = true;

    this.scene.start("gameover", {
      won:   won,
      score: this.score,
    });
  }
}