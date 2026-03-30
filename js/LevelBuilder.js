// LevelBuilder.js
// Constructs all five level sections: platforms, decorations, set pieces.

class LevelBuilder {

  constructor(scene) {
    this.scene   = scene;
    this.GROUND  = 780;  // y-position of ground surface top
    this.WORLD_W = 9000;

    // Physics groups exposed to other systems
    this.platforms   = null; // StaticGroup — all solid platforms
    this.bridgePlanks = [];  // Array of bridge plank bodies (Section D set piece)
    this.deathZones  = [];   // Areas that kill the player

    // Decoration containers (no physics)
    this.decorGroup  = null;

    // Near-layer gameplay decorations (scrollFactor 1.0)
    this.nearRoots   = [];
    this.nearVines   = [];
  }

  build() {
    this.platforms  = this.scene.physics.add.staticGroup();
    this.decorGroup = this.scene.add.group();

    this._buildSectionA();
    this._buildSectionB();
    this._buildSectionC();
    this._buildSectionD();
    this._buildSectionE();

    return this;
  }

  // ── SECTION A — Open start, flat, teaches movement ──────────────────────────

  _buildSectionA() {
    // Flat ground from x=0 to x=1500
    this._groundSpan(0, 1500);

    // A few near-layer decorative roots and short vines on the ground
    this._addGameplayVine(320,  this.GROUND - 10, 120);
    this._addGameplayVine(780,  this.GROUND - 10, 100);
    this._addGameplayRoot(480,  this.GROUND, 0.9);
    this._addGameplayRoot(1100, this.GROUND, 1.1);

    // Stone block stepping stones — gentle first obstacle
    this._stonePlatform(700,  this.GROUND - 44,  160, 44);
    this._stonePlatform(980,  this.GROUND - 44,  130, 44);

    // Ruins blocks sitting on ground surface (non-blocking, visual)
    this._addRuinDecor(220,  this.GROUND,       0.8);
    this._addRuinDecor(1380, this.GROUND - 72, 1.0, true);
  }

  // ── SECTION B — Roots, ruins, elevation variation ───────────────────────────

  _buildSectionB() {
    const B = 1500;

    // Ground with a small raised section in the middle
    this._groundSpan(B, B + 600);

    // First elevation — gentle step up
    this._groundSpan(B + 700, B + 1300, this.GROUND - 90);

    // Bridge down from elevated back to ground
    this._stonePlatform(B + 1380, this.GROUND - 45, 140, 45);

    // Continue ground
    this._groundSpan(B + 1450, B + 2000);

    // Platforms with gaps and vine anchors
    this._stonePlatform(B + 300,  this.GROUND - 120, 180, 48);
    this._stonePlatform(B + 680,  this.GROUND - 160, 140, 48);
    this._stonePlatform(B + 1000, this.GROUND - 200, 160, 48);

    // Vines hanging from high off-screen anchor points
    this._addGameplayVine(B + 350,  this.GROUND - 10, 150);
    this._addGameplayVine(B + 600,  this.GROUND - 200, 180);
    this._addGameplayVine(B + 950,  this.GROUND - 10, 130);
    this._addGameplayVine(B + 1600, this.GROUND - 10, 160);
    this._addGameplayVine(B + 1900, this.GROUND - 10, 100);

    // Roots and rubble
    this._addGameplayRoot(B + 200,  this.GROUND, 1.1);
    this._addGameplayRoot(B + 800,  this.GROUND - 90, 0.85);
    this._addGameplayRoot(B + 1200, this.GROUND, 1.2, true);
    this._addGameplayRoot(B + 1800, this.GROUND, 0.95);

    // Ruin column cluster
    this._addGameplayPillar(B + 520,  this.GROUND);
    this._addGameplayPillar(B + 1250, this.GROUND);
    this._addGameplayPillar(B + 1700, this.GROUND);
  }

  // ── SECTION C — Light platforming over ruins ─────────────────────────────────

  _buildSectionC() {
    const C = 3500;

    // No continuous ground — platforms only, gaps between
    const platforms = [
      { x: C,       y: this.GROUND,       w: 280 },
      { x: C + 360, y: this.GROUND - 80,  w: 160 },
      { x: C + 600, y: this.GROUND - 180, w: 200 },
      { x: C + 880, y: this.GROUND - 100, w: 180 },
      { x: C + 1140,y: this.GROUND - 220, w: 160 },
      { x: C + 1380,y: this.GROUND - 140, w: 200 },
      { x: C + 1660,y: this.GROUND - 60,  w: 240 },
      { x: C + 1980,y: this.GROUND - 180, w: 180 },
    ];
    platforms.forEach(p => this._stonePlatform(p.x, p.y, p.w, 48));

    // Ground at end of section leading into D
    this._groundSpan(C + 1980, C + 2000);

    // Vines between platforms to suggest swing points
    this._addGameplayVine(C + 280,  platforms[1].y - 60, 160);
    this._addGameplayVine(C + 560,  platforms[2].y - 80, 200);
    this._addGameplayVine(C + 840,  platforms[3].y - 40, 140);
    this._addGameplayVine(C + 1100, platforms[4].y - 80, 180);
    this._addGameplayVine(C + 1360, platforms[5].y - 60, 160);
    this._addGameplayVine(C + 1640, platforms[6].y - 40, 120);

    // Roots on platforms
    platforms.forEach((p, i) => {
      if (i % 2 === 0) this._addGameplayRoot(p.x + p.w * 0.3, p.y, 0.8 + i * 0.05);
    });
  }

  // ── SECTION D — Bridge collapse set piece ───────────────────────────────────

  _buildSectionD() {
    const D = 5500;
    const GORGE_START = D + 300;
    const GORGE_END   = D + 1100;
    const PLANK_W     = 96;
    const PLANK_H     = 16;
    const BRIDGE_Y    = this.GROUND - 8; // Planks sit just under ground level surface

    // Solid ground approach
    this._groundSpan(D, GORGE_START);

    // Solid ground exit
    this._groundSpan(GORGE_END, D + 1500);

    // Bridge planks spanning the gorge
    const plankCount = Math.ceil((GORGE_END - GORGE_START) / PLANK_W);
    for (let i = 0; i < plankCount; i++) {
      const px = GORGE_START + i * PLANK_W + PLANK_W / 2;
      const plank = this.scene.physics.add.image(px, BRIDGE_Y, 'bridge_plank');
      plank.setOrigin(0.5, 1);
      plank.setDepth(5);
      plank.body.setAllowGravity(false);
      plank.body.immovable = true;
      plank.setData('triggered', false);
      plank.setData('fallTimer', null);
      this.bridgePlanks.push(plank);
    }

    // Rope visuals on bridge sides
    this._addBridgeRope(GORGE_START - 10, this.GROUND - 80);
    this._addBridgeRope(GORGE_END   + 10, this.GROUND - 80);

    // Vine clusters at gorge edges
    this._addGameplayVine(GORGE_START - 60, this.GROUND - 10, 200);
    this._addGameplayVine(GORGE_END   + 60, this.GROUND - 10, 200);

    // Death zone — falling into gorge respawns player
    this.deathZones.push({ x: GORGE_START, y: this.GROUND + 80, w: GORGE_END - GORGE_START, h: 200 });
  }

  // ── SECTION E — Calm area with giant ancient tree landmark ──────────────────

  _buildSectionE() {
    const E = 7000;

    // Flat calm ground
    this._groundSpan(E, this.WORLD_W);

    // Low gentle platforms for visual variation
    this._stonePlatform(E + 400,  this.GROUND - 80,  200, 48);
    this._stonePlatform(E + 800,  this.GROUND - 140, 220, 48);
    this._stonePlatform(E + 1200, this.GROUND - 80,  200, 48);

    // LANDMARK: The ancient tree — placed center-right of section
    const treeX = E + 1600;
    const ancientTree = this.scene.add.image(treeX, this.GROUND, 'ancient_tree');
    ancientTree.setOrigin(0.5, 1);
    ancientTree.setDepth(3);     // behind player but in gameplay layer
    ancientTree.setScrollFactor(1.0);

    // Very subtle sway on the ancient tree
    this.scene.tweens.add({
      targets: ancientTree,
      rotation: 0.008,
      duration: 4000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Roots emanating from ancient tree base
    for (let i = -2; i <= 2; i++) {
      const rx = treeX + i * 90;
      this._addGameplayRoot(rx, this.GROUND, 0.9 + Math.abs(i) * 0.15, i < 0);
    }

    // Decorative vines around tree
    for (let i = 0; i < 5; i++) {
      this._addGameplayVine(treeX - 120 + i * 60, this.GROUND - 40, 180 + i * 20);
    }

    // A few ruins at the base for atmospheric depth
    this._addRuinDecor(E + 200, this.GROUND, 1.1);
    this._addRuinDecor(E + 600, this.GROUND, 0.9, true);
    this._addGameplayPillar(E + 300, this.GROUND);
    this._addGameplayPillar(E + 500, this.GROUND);
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  // Tile ground tiles to create a ground span
  _groundSpan(x1, x2, y = null) {
    y = y !== null ? y : this.GROUND;
    const TILE_W = 128, TILE_H = 64;
    const numTiles = Math.ceil((x2 - x1) / TILE_W) + 1;
    for (let i = 0; i < numTiles; i++) {
      const tx = x1 + i * TILE_W;
      const tile = this.platforms.create(tx, y, 'ground_tile');
      tile.setOrigin(0, 0);
      tile.refreshBody();
      tile.setDepth(5);
      tile.setScrollFactor(1);

      // Underground fill (visually extend ground downward)
      for (let depth = 1; depth <= 4; depth++) {
        const fill = this.scene.add.image(tx, y + depth * TILE_H, 'ground_tile');
        fill.setOrigin(0, 0);
        fill.setDepth(4);
        fill.setScrollFactor(1);
        fill.setAlpha(0.6 + depth * 0.08);
        fill.setTint(0x1a1008);
      }
    }
  }

  // Stone platform segment
  _stonePlatform(x, y, w, h) {
    const tileW = 128;
    const numTiles = Math.ceil(w / tileW) + 1;
    for (let i = 0; i < numTiles; i++) {
      const tx = x + i * tileW;
      const tile = this.platforms.create(tx, y, 'stone_tile');
      tile.setOrigin(0, 0);
      tile.setDisplaySize(Math.min(tileW, w - i * tileW + tileW), h);
      tile.refreshBody();
      tile.setDepth(5);
      tile.setScrollFactor(1);
    }
  }

  // Gameplay-layer vine (no physics, visual only, with sway)
  _addGameplayVine(x, y, len) {
    const vine = this.scene.add.image(x, y, 'vine_hang');
    vine.setOrigin(0.5, 0);
    vine.setDepth(6);
    vine.setScrollFactor(1);
    vine.setScale(1, len / 220);
    this.scene.tweens.add({
      targets: vine,
      rotation: 0.06,
      duration: 2000 + Math.random() * 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: Math.random() * 1500,
    });
    this.nearVines.push(vine);
  }

  _addGameplayRoot(x, y, scale = 1, flip = false) {
    const root = this.scene.add.image(x, y, 'root_a');
    root.setOrigin(0.5, 1);
    root.setDepth(6);
    root.setScrollFactor(1);
    root.setScale(scale);
    if (flip) root.setFlipX(true);
    this.nearRoots.push(root);
  }

  _addRuinDecor(x, y, scale = 1, flip = false) {
    const block = this.scene.add.image(x, y, 'ruin_block');
    block.setOrigin(0.5, 1);
    block.setDepth(4);
    block.setScrollFactor(1);
    block.setScale(scale);
    if (flip) block.setFlipX(true);
  }

  _addGameplayPillar(x, y) {
    const p = this.scene.add.image(x, y, 'mossy_pillar');
    p.setOrigin(0.5, 1);
    p.setDepth(4);
    p.setScrollFactor(1);
  }

  _addBridgeRope(x, y) {
    const r = this.scene.add.image(x, y, 'rope');
    r.setOrigin(0.5, 0);
    r.setDepth(6);
    r.setScrollFactor(1);
  }

  // Trigger bridge plank collapse — called when player overlaps a plank
  triggerPlankCollapse(plank) {
    if (plank.getData('triggered')) return;
    plank.setData('triggered', true);

    // Shake
    this.scene.tweens.add({
      targets: plank,
      x: plank.x + 3,
      duration: 80,
      yoyo: true,
      repeat: 5,
      onComplete: () => {
        // Fall
        plank.body.setAllowGravity(true);
        plank.body.immovable = false;
        plank.body.setVelocityY(60 + Math.random() * 40);
        plank.body.setVelocityX((Math.random() - 0.5) * 80);

        // Fade out as it falls
        this.scene.tweens.add({
          targets: plank,
          alpha: 0,
          duration: 1200,
          delay: 400,
          onComplete: () => plank.setActive(false).setVisible(false),
        });
      }
    });
  }
}
