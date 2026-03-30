// main.js
// Game entry point: PreloadScene (texture generation) → GameScene (gameplay)

// ── PreloadScene ─────────────────────────────────────────────────────────────

class PreloadScene extends Phaser.Scene {
  constructor() { super({ key: 'PreloadScene' }); }

  create() {
    // Generate all procedural textures
    EnvironmentObjects.createAll(this);

    // Loading screen
    const w = this.scale.width, h = this.scale.height;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0d0618);

    const title = this.add.text(w / 2, h * 0.42, 'POST TREEMATIC', {
      fontSize: '42px',
      fontFamily: 'Georgia, serif',
      color: '#c8803a',
      letterSpacing: 8,
    }).setOrigin(0.5);

    const sub = this.add.text(w / 2, h * 0.56, 'press any key to begin', {
      fontSize: '16px',
      fontFamily: 'Georgia, serif',
      color: '#7a5a3a',
      letterSpacing: 3,
    }).setOrigin(0.5);

    // Pulse the subtitle
    this.tweens.add({
      targets: sub,
      alpha: 0.2,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Fade in title
    title.setAlpha(0);
    this.tweens.add({ targets: title, alpha: 1, duration: 1500, ease: 'Sine.easeOut' });

    this.input.keyboard.once('keydown', () => {
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.time.delayedCall(650, () => this.scene.start('GameScene'));
    });
    this.input.once('pointerdown', () => {
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.time.delayedCall(650, () => this.scene.start('GameScene'));
    });
  }
}

// ── GameScene ─────────────────────────────────────────────────────────────────

class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }); }

  create() {
    const W = 9000, H = 900;
    this.physics.world.setBounds(0, -300, W, H + 500);
    this.physics.world.gravity.y = 900;

    // Build environment
    this.parallax = new ParallaxManager(this);
    this.parallax.buildLayers();

    // Build level (platforms, decorations, set pieces)
    this.level = new LevelBuilder(this);
    this.level.build();

    // Spawn player
    this.player = new Player(this, 120, 720);
    this.player.setRespawn(120, 720);

    // Camera
    this.camera = new GameCamera(this, this.player);
    this.cameras.main.fadeIn(800, 0, 0, 0);

    // Platform collider
    this.physics.add.collider(this.player.sprite, this.level.platforms);

    // Bridge plank colliders (each plank individually)
    this.level.bridgePlanks.forEach(plank => {
      this.physics.add.collider(
        this.player.sprite, plank,
        (player, p) => this.level.triggerPlankCollapse(p)
      );
    });

    // Particles
    this._buildParticles();

    // Death zone check (polling)
    this._bridgeShakeTriggered = false;

    // HUD
    this._buildHUD();

    // Player jump events for dust particles
    this.events.on('player_jump',  (x, y) => this._spawnJumpDust(x, y));
    this.events.on('player_djump', (x, y) => this._spawnDJumpDust(x, y));

    // Section checkpoints for respawn advancement
    this._sectionCheckpoints = [
      { x: 1500, respawnX: 1550, respawnY: 720, triggered: false },
      { x: 3500, respawnX: 3520, respawnY: 720, triggered: false },
      { x: 5500, respawnX: 5520, respawnY: 720, triggered: false },
      { x: 7000, respawnX: 7050, respawnY: 720, triggered: false },
    ];

    // Bridge cinematic state
    this._bridgeCinematicFired = false;
  }

  update(time, delta) {
    this.player.update(delta);
    this.camera.update();
    this.parallax.update(this.cameras.main);

    this._checkDeath();
    this._checkCheckpoints();
    this._checkBridgeCinematic();
    this._updateParticles(time, delta);
  }

  // ── Death Detection ─────────────────────────────────────────────────────────

  _checkDeath() {
    if (this.player.dead) return;

    // Fall below world
    if (this.player.y > 1050) {
      this.player.die();
      return;
    }

    // Gorge death zone
    for (const zone of this.level.deathZones) {
      if (
        this.player.x > zone.x && this.player.x < zone.x + zone.w &&
        this.player.y > zone.y
      ) {
        this.player.die();
        return;
      }
    }
  }

  // ── Checkpoint Advancement ──────────────────────────────────────────────────

  _checkCheckpoints() {
    this._sectionCheckpoints.forEach(cp => {
      if (!cp.triggered && this.player.x >= cp.x) {
        cp.triggered = true;
        this.player.setRespawn(cp.respawnX, cp.respawnY);
        this._showSectionMarker();
      }
    });
  }

  // ── Bridge Cinematic ────────────────────────────────────────────────────────

  _checkBridgeCinematic() {
    if (this._bridgeCinematicFired) return;
    const firstTriggered = this.level.bridgePlanks.some(p => p.getData('triggered'));
    if (firstTriggered) {
      this._bridgeCinematicFired = true;
      this.camera.startCinematicDrift(0, 60, 1800);
      this.cameras.main.shake(600, 0.012);
      this._showCinematicText('THE BRIDGE IS FALLING');
    }
  }

  // ── Particles ──────────────────────────────────────────────────────────────

  _buildParticles() {
    // Ambient mist emitter (fixed to camera — always visible)
    this._mistParticles = [];
    this._mistPool = [];

    // Pre-spawn mist in world space, slow drift
    for (let i = 0; i < 30; i++) {
      const m = this.add.image(
        Math.random() * 9000,
        500 + Math.random() * 240,
        'mist_particle'
      );
      m.setDepth(25);
      m.setScrollFactor(0.85 + Math.random() * 0.2);
      m.setAlpha(0.0);
      m.setScale(1.5 + Math.random() * 2.5);
      this._mistParticles.push({
        img: m,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.1,
        life: Math.random() * 8000,
        maxLife: 6000 + Math.random() * 6000,
        baseX: m.x,
      });
    }

    // Falling leaf pool
    this._leaves = [];
    for (let i = 0; i < 20; i++) {
      const leaf = this.add.image(-1000, -1000, 'leaf_particle');
      leaf.setDepth(30);
      leaf.setScrollFactor(0.95);
      this._leaves.push({ img: leaf, active: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0, life: 0 });
    }
    this._leafTimer = 0;

    // Dust particle pool (jump dust)
    this._dustPool = [];
    for (let i = 0; i < 40; i++) {
      const d = this.add.image(-1000, -1000, 'dust_particle');
      d.setDepth(12);
      d.setScrollFactor(1.0);
      this._dustPool.push({ img: d, active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0 });
    }
  }

  _updateParticles(time, delta) {
    const dt = delta / 1000;

    // Mist
    this._mistParticles.forEach(m => {
      m.life += delta;
      const t = m.life / m.maxLife;
      const alpha = t < 0.15 ? t / 0.15 : t > 0.85 ? (1 - t) / 0.15 : 1;
      m.img.setAlpha(alpha * 0.22);
      m.img.x += m.vx;
      m.img.y += m.vy;

      if (m.life >= m.maxLife) {
        // Respawn mist near camera
        const cam = this.cameras.main;
        m.img.x = cam.scrollX + Math.random() * 1280;
        m.img.y = 450 + Math.random() * 280;
        m.life = 0;
        m.maxLife = 6000 + Math.random() * 6000;
        m.vx = (Math.random() - 0.5) * 0.3;
        m.vy = (Math.random() - 0.5) * 0.08;
      }
    });

    // Leaves
    this._leafTimer += delta;
    if (this._leafTimer > 1800) {
      this._leafTimer = 0;
      this._spawnLeaf();
    }
    this._leaves.forEach(l => {
      if (!l.active) return;
      l.life += delta;
      l.x  += l.vx;
      l.y  += l.vy;
      l.rot += 0.03;
      l.vy += 0.5 * dt * 60;
      l.vx  = l.vx * 0.99 + Math.sin(l.life * 0.003) * 0.3;
      l.img.setPosition(l.x, l.y);
      l.img.setRotation(l.rot);
      l.img.setAlpha(Math.min(1, Math.max(0, 1 - l.life / 5000)));
      if (l.life > 5000 || l.y > 850) {
        l.active = false;
        l.img.setPosition(-1000, -1000);
      }
    });

    // Dust
    this._dustPool.forEach(d => {
      if (!d.active) return;
      d.life += delta;
      d.x += d.vx;
      d.y += d.vy;
      d.vy -= 0.8 * dt * 60;
      d.img.setPosition(d.x, d.y);
      d.img.setAlpha(Math.max(0, 0.7 - d.life / 350));
      if (d.life > 350) {
        d.active = false;
        d.img.setPosition(-1000, -1000);
      }
    });
  }

  _spawnLeaf() {
    const leaf = this._leaves.find(l => !l.active);
    if (!leaf) return;
    const cam = this.cameras.main;
    leaf.active = true;
    leaf.x   = cam.scrollX + Math.random() * 1400;
    leaf.y   = 50 + Math.random() * 200;
    leaf.vx  = (Math.random() - 0.3) * 1.5;
    leaf.vy  = 0.5 + Math.random() * 1.0;
    leaf.rot = Math.random() * Math.PI;
    leaf.life = 0;
    leaf.img.setPosition(leaf.x, leaf.y);
    leaf.img.setAlpha(0.9);
    leaf.img.setScale(0.8 + Math.random() * 0.6);
  }

  _spawnJumpDust(wx, wy) {
    for (let i = 0; i < 6; i++) {
      const d = this._dustPool.find(d => !d.active);
      if (!d) return;
      d.active = true;
      d.x = wx + (Math.random() - 0.5) * 28;
      d.y = wy;
      d.vx = (Math.random() - 0.5) * 3.5;
      d.vy = -(0.5 + Math.random() * 1.5);
      d.life = 0;
      d.img.setPosition(d.x, d.y);
      d.img.setAlpha(0.7);
    }
  }

  _spawnDJumpDust(wx, wy) {
    for (let i = 0; i < 12; i++) {
      const d = this._dustPool.find(d => !d.active);
      if (!d) return;
      d.active = true;
      d.x = wx + (Math.random() - 0.5) * 40;
      d.y = wy;
      d.vx = (Math.random() - 0.5) * 5;
      d.vy = -(1 + Math.random() * 2);
      d.life = 0;
      d.img.setPosition(d.x, d.y);
      d.img.setAlpha(0.8);
    }
  }

  // ── HUD ────────────────────────────────────────────────────────────────────

  _buildHUD() {
    this._hudControls = this.add.text(640, 688, '← → MOVE   SPACE / ↑ JUMP   (double jump available)', {
      fontSize: '13px',
      fontFamily: 'Georgia, serif',
      color: '#7a6040',
      alpha: 0.8,
    }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(100);

    // Fade out controls hint after 6 seconds
    this.time.delayedCall(6000, () => {
      this.tweens.add({ targets: this._hudControls, alpha: 0, duration: 2000 });
    });

    this._sectionText = this.add.text(640, 40, '', {
      fontSize: '18px',
      fontFamily: 'Georgia, serif',
      color: '#c8a060',
      letterSpacing: 4,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100).setAlpha(0);

    this._cinematicText = this.add.text(640, 340, '', {
      fontSize: '22px',
      fontFamily: 'Georgia, serif',
      color: '#e8c080',
      letterSpacing: 6,
    }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(100).setAlpha(0);
  }

  _showSectionMarker() {
    const markers = ['SECTION A', 'SECTION B', 'SECTION C', 'THE GORGE'];
    const idx = this._sectionCheckpoints.filter(cp => cp.triggered).length - 1;
    if (idx < 0 || idx >= markers.length) return;

    this._sectionText.setText(markers[idx]);
    this.tweens.add({
      targets: this._sectionText,
      alpha: { from: 0, to: 0.85 },
      duration: 600,
      yoyo: true,
      hold: 1200,
    });
  }

  _showCinematicText(msg) {
    this._cinematicText.setText(msg);
    this.tweens.add({
      targets: this._cinematicText,
      alpha: { from: 0, to: 1 },
      duration: 400,
      yoyo: true,
      hold: 1600,
    });
  }
}

// ── Phaser Config & Boot ──────────────────────────────────────────────────────

const config = {
  type: Phaser.AUTO,
  width:  1280,
  height: 720,
  parent: 'game-container',
  backgroundColor: '#0d0618',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 900 },
      debug: false,
    },
  },
  scene: [PreloadScene, GameScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

new Phaser.Game(config);
