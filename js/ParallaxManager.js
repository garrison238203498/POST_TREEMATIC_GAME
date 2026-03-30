// ParallaxManager.js
// Manages all parallax depth layers. Each layer uses Phaser's setScrollFactor
// for layers with individual objects, and manual tilePositionX for TileSprites.

class ParallaxManager {

  constructor(scene) {
    this.scene = scene;
    this.WORLD_W  = 9000;
    this.WORLD_H  = 900;
    this.VIEW_W   = 1280;
    this.VIEW_H   = 720;
    this.GROUND_Y = 780;

    // Registered sway tweens
    this._swayTargets = [];

    // Tilesprte layers driven by manual scroll
    this._tileLayers = [];
  }

  buildLayers() {
    this._buildLayer0_Sky();
    this._buildLayer1_AtmosphereFog();
    this._buildLayer2_DistantSilhouettes();
    this._buildLayer3_FarTrees();
    this._buildLayer4_BackgroundJungle();
    this._buildLayer5_MidRuins();
    // Gameplay layer (platforms, player) is built by LevelBuilder — scrollFactor 1.0
    this._buildLayer6_ForegroundFoliage();
    // Particles built separately and added after
  }

  _buildLayer0_Sky() {
    // Fixed sky — never scrolls
    const sky = this.scene.add.image(640, 360, 'sky_bg');
    sky.setScrollFactor(0);
    sky.setDepth(-100);
  }

  _buildLayer1_AtmosphereFog() {
    // Atmospheric fog band near horizon — very slight parallax
    const fog = this.scene.add.image(640, 520, 'fog_layer');
    fog.setScrollFactor(0);
    fog.setDepth(-90);
    fog.setAlpha(0.85);

    // Slow drift tween
    this.scene.tweens.add({
      targets: fog,
      x: 620,
      duration: 8000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Second fog layer offset
    const fog2 = this.scene.add.image(640, 580, 'fog_layer');
    fog2.setScrollFactor(0);
    fog2.setDepth(-89);
    fog2.setAlpha(0.5);
    fog2.setScale(1.2, 0.6);
    this.scene.tweens.add({
      targets: fog2,
      x: 660,
      duration: 12000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  _buildLayer2_DistantSilhouettes() {
    const SF = 0.08; // very slow

    // Temple silhouette — visible from around section B
    const temple = this.scene.add.image(5200, 430, 'temple_silh');
    temple.setScrollFactor(SF);
    temple.setDepth(-80);
    temple.setAlpha(0.7);
    temple.setScale(1.4);

    // Second smaller temple ruin for early section
    const temple2 = this.scene.add.image(2200, 440, 'temple_silh');
    temple2.setScrollFactor(SF * 0.6);
    temple2.setDepth(-80);
    temple2.setAlpha(0.35);
    temple2.setScale(0.7);

    // Far canopy treeline — tiled
    const canopy = this.scene.add.tileSprite(0, 455, this.VIEW_W, 320, 'canopy_far');
    canopy.setOrigin(0, 0);
    canopy.setScrollFactor(0);
    canopy.setDepth(-78);
    canopy.setAlpha(0.9);
    this._tileLayers.push({ sprite: canopy, speed: 0.12, baseY: 455 });
  }

  _buildLayer3_FarTrees() {
    const SF = 0.22;
    const depth = -65;
    const baseY = this.GROUND_Y + 14;

    // Dense band of far trees across entire world
    const positions = [
      // Section A spread
      120, 280, 420, 560, 680, 820, 950, 1100, 1260, 1380,
      // Section B
      1520, 1700, 1860, 2050, 2200, 2380, 2550, 2700, 2900, 3100, 3300, 3450,
      // Section C
      3600, 3800, 3950, 4100, 4280, 4450, 4600, 4780, 4950, 5100, 5300,
      // Section D
      5550, 5700, 5900, 6100, 6300, 6500, 6700,
      // Section E
      7100, 7300, 7500, 7700, 7900, 8100, 8300, 8500, 8700, 8900,
    ];

    positions.forEach((x, i) => {
      const scale = 0.6 + (i % 4) * 0.15;
      const yOff  = (i % 3) * 6;
      const t = this.scene.add.image(x, baseY - yOff, 'tree_far');
      t.setOrigin(0.5, 1);
      t.setScrollFactor(SF);
      t.setDepth(depth);
      t.setScale(scale, scale);
      if (i % 2 === 0) t.setFlipX(true);
    });
  }

  _buildLayer4_BackgroundJungle() {
    const SF = 0.38;
    const depth = -50;
    const baseY = this.GROUND_Y + 10;

    // Mid trees — more spaced, behind gameplay
    const positions = [
      200, 480, 720, 960, 1180, 1440,
      1680, 1960, 2240, 2520, 2780, 3040, 3260,
      3520, 3780, 4040, 4300, 4560, 4820, 5080,
      5360, 5640, 5900, 6160, 6420, 6680,
      7120, 7380, 7640, 7900, 8160, 8420, 8680,
    ];

    positions.forEach((x, i) => {
      const scale = 0.75 + (i % 3) * 0.18;
      const t = this.scene.add.image(x, baseY, 'tree_mid');
      t.setOrigin(0.5, 1);
      t.setScrollFactor(SF);
      t.setDepth(depth);
      t.setScale(scale);
      if (i % 3 === 1) t.setFlipX(true);
    });

    // Hanging vines in background
    const vineXs = [350, 680, 920, 1340, 1880, 2380, 3100, 3700, 4200, 5000, 5800, 6500, 7400, 8000];
    vineXs.forEach((x, i) => {
      const v = this.scene.add.image(x, baseY - 160 - (i % 3) * 30, 'vine_hang');
      v.setOrigin(0.5, 0);
      v.setScrollFactor(SF);
      v.setDepth(depth + 2);
      v.setScale(1, 0.7 + (i % 4) * 0.1);
      this._registerSway(v, 0.008, 1800 + i * 300);
    });
  }

  _buildLayer5_MidRuins() {
    const SF = 0.58;
    const depth = -30;
    const baseY = this.GROUND_Y;

    // Ruin blocks decorating the background, visible behind platforms
    const ruins = [
      { x: 600,  y: baseY - 5,  scale: 1.1 },
      { x: 800,  y: baseY - 3,  scale: 0.9 },
      { x: 1200, y: baseY - 4,  scale: 1.0 },
      { x: 1800, y: baseY - 8,  scale: 1.3 },
      { x: 2100, y: baseY - 12, scale: 1.2 },
      { x: 2500, y: baseY - 6,  scale: 1.0 },
      { x: 2900, y: baseY - 5,  scale: 0.85},
      { x: 3200, y: baseY - 9,  scale: 1.1 },
      { x: 3800, y: baseY - 7,  scale: 1.2 },
      { x: 4400, y: baseY - 5,  scale: 0.95},
      { x: 5000, y: baseY - 8,  scale: 1.15},
      { x: 5400, y: baseY - 5,  scale: 1.0 },
      { x: 7200, y: baseY - 9,  scale: 1.2 },
      { x: 7800, y: baseY - 6,  scale: 0.9 },
      { x: 8400, y: baseY - 8,  scale: 1.1 },
    ];
    ruins.forEach((r, i) => {
      const block = this.scene.add.image(r.x, r.y, 'ruin_block');
      block.setOrigin(0.5, 1);
      block.setScrollFactor(SF);
      block.setDepth(depth);
      block.setScale(r.scale);
    });

    // Pillars in mid layer
    const pillars = [1600, 2300, 3400, 4600, 5200, 7600, 8200];
    pillars.forEach((x, i) => {
      const p = this.scene.add.image(x, baseY, 'mossy_pillar');
      p.setOrigin(0.5, 1);
      p.setScrollFactor(SF);
      p.setDepth(depth + 1);
      p.setScale(1.0 + (i % 3) * 0.3);
    });

    // Ground roots (mid layer)
    const rootXs = [500, 900, 1500, 2400, 3000, 4100, 4800, 5300, 6800, 7500, 8100];
    rootXs.forEach((x, i) => {
      const r = this.scene.add.image(x, baseY, 'root_a');
      r.setOrigin(0.5, 1);
      r.setScrollFactor(SF);
      r.setDepth(depth + 2);
      r.setScale(0.9 + (i % 3) * 0.25);
      if (i % 2 === 0) r.setFlipX(true);
    });
  }

  _buildLayer6_ForegroundFoliage() {
    const SF = 1.12;
    const depth = 50;

    // Near-camera foreground trees — very dark, frame the scene
    const fgTrees = [
      { x: -60,  y: this.VIEW_H,   scale: 1.4 },
      { x: 380,  y: this.VIEW_H,   scale: 1.2 },
      { x: 900,  y: this.VIEW_H,   scale: 1.35 },
      { x: 1400, y: this.VIEW_H,   scale: 1.5 },
      { x: 2100, y: this.VIEW_H,   scale: 1.3 },
      { x: 2800, y: this.VIEW_H,   scale: 1.2 },
      { x: 3500, y: this.VIEW_H,   scale: 1.4 },
      { x: 4200, y: this.VIEW_H,   scale: 1.6 },
      { x: 5000, y: this.VIEW_H,   scale: 1.3 },
      { x: 5700, y: this.VIEW_H,   scale: 1.5 },
      { x: 6400, y: this.VIEW_H,   scale: 1.2 },
      { x: 7100, y: this.VIEW_H,   scale: 1.4 },
      { x: 7900, y: this.VIEW_H,   scale: 1.35},
      { x: 8600, y: this.VIEW_H,   scale: 1.6 },
    ];
    fgTrees.forEach((t, i) => {
      const tree = this.scene.add.image(t.x, t.y, 'tree_fg');
      tree.setOrigin(0.5, 1);
      tree.setScrollFactor(SF);
      tree.setDepth(depth);
      tree.setScale(t.scale);
      if (i % 2 === 0) tree.setFlipX(true);
      this._registerSway(tree, 0.006, 2200 + i * 400, true);
    });

    // Large foreground leaves (upper corners)
    const leafPlacements = [
      { x: 80,  y: 30,  angle: 0.2,  flip: false, sf: 1.20 },
      { x: 240, y: 10,  angle: -0.1, flip: true,  sf: 1.18 },
      { x: 0,   y: 80,  angle: 0.5,  flip: false, sf: 1.25 },
      { x: 1100,y: 20,  angle: -0.3, flip: true,  sf: 1.22 },
      { x: 1280,y: 60,  angle: 0.4,  flip: false, sf: 1.20 },
    ];
    leafPlacements.forEach((l, i) => {
      const leaf = this.scene.add.image(l.x, l.y, 'fg_leaf');
      leaf.setScrollFactor(l.sf);
      leaf.setDepth(depth + 10);
      leaf.setScale(1.5 + i * 0.15);
      leaf.setRotation(l.angle);
      if (l.flip) leaf.setFlipX(true);
      this._registerSway(leaf, 0.012, 1600 + i * 500);
    });
  }

  // Subtle sway animation using tweens on rotation (or x for large trees)
  _registerSway(obj, amount, duration, useX = false) {
    const prop = useX ? { x: obj.x + amount * 800 } : { rotation: obj.rotation + amount };
    const back = useX ? { x: obj.x - amount * 800 } : { rotation: obj.rotation - amount };

    this.scene.tweens.add({
      targets: obj,
      ...prop,
      duration: duration,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: Math.random() * duration,
    });
  }

  // Called from update() to sync TileSprite positions with camera
  update(cam) {
    this._tileLayers.forEach(layer => {
      layer.sprite.tilePositionX = cam.scrollX * layer.speed;
    });
  }
}
