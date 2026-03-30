// EnvironmentObjects.js
// Procedurally generates all game textures using Canvas 2D API

const EnvironmentObjects = {

  createAll(scene) {
    this._makeSky(scene);
    this._makeFogLayer(scene);
    this._makeTemple(scene);
    this._makeCanopyFar(scene);
    this._makeTrees(scene);
    this._makeGround(scene);
    this._makeStone(scene);
    this._makeRuinBlock(scene);
    this._makeVine(scene);
    this._makeRoot(scene);
    this._makeBridgePlank(scene);
    this._makeMist(scene);
    this._makeLeaf(scene);
    this._makeForegroundLeaf(scene);
    this._makeAncientTree(scene);
    this._makePlayer(scene);
    this._makeDustParticle(scene);
    this._makeRope(scene);
    this._makeMossyPillar(scene);
  },

  _canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  },

  _addToScene(scene, key, canvas) {
    scene.textures.addCanvas(key, canvas);
  },

  _makeSky(scene) {
    const c = this._canvas(1280, 720);
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0.0,  '#0d0618');  // deep indigo top
    g.addColorStop(0.35, '#1e0b35');  // dark purple
    g.addColorStop(0.65, '#3d1540');  // plum
    g.addColorStop(0.82, '#7a2e1a');  // dark amber
    g.addColorStop(1.0,  '#c85a0a');  // orange horizon glow
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);

    // Horizon glow bloom
    const bloom = ctx.createRadialGradient(640, 720, 0, 640, 720, 500);
    bloom.addColorStop(0,   'rgba(255, 160, 30, 0.25)');
    bloom.addColorStop(0.5, 'rgba(180, 80, 10, 0.10)');
    bloom.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 300, 1280, 420);

    this._addToScene(scene, 'sky_bg', c);
  },

  _makeFogLayer(scene) {
    const c = this._canvas(1280, 260);
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 260);
    g.addColorStop(0,   'rgba(180, 130, 90, 0.0)');
    g.addColorStop(0.4, 'rgba(200, 150, 100, 0.18)');
    g.addColorStop(1.0, 'rgba(220, 170, 110, 0.05)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 260);
    this._addToScene(scene, 'fog_layer', c);
  },

  _makeTemple(scene) {
    const c = this._canvas(420, 460);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#150c22';

    // Base platform
    ctx.fillRect(10, 420, 400, 40);
    ctx.fillRect(30, 400, 360, 25);
    ctx.fillRect(55, 380, 310, 25);
    ctx.fillRect(80, 360, 260, 25);

    // Main pyramid body
    const mid = 210;
    ctx.beginPath();
    ctx.moveTo(mid, 30);
    ctx.lineTo(mid - 170, 360);
    ctx.lineTo(mid + 170, 360);
    ctx.closePath();
    ctx.fill();

    // Tower on top
    ctx.fillRect(mid - 18, 10, 36, 80);
    ctx.fillRect(mid - 26, 5, 52, 15);

    // Column details
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(mid - 145 + i * 58, 330, 12, 35);
    }

    // Decorative horizontal bands
    ctx.fillStyle = '#0d0618';
    for (let step = 0; step < 4; step++) {
      const bx = 80 + step * 30;
      const by = 355 - step * 23;
      ctx.fillRect(bx, by, 260 - step * 60, 4);
    }

    this._addToScene(scene, 'temple_silh', c);
  },

  _makeCanopyFar(scene) {
    const W = 2048, H = 320;
    const c = this._canvas(W, H);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0a1608';

    // Irregular treeline using connected arcs
    ctx.beginPath();
    ctx.moveTo(0, H);
    let x = 0;
    while (x < W) {
      const w = 40 + Math.sin(x * 0.03) * 20 + Math.random() * 60;
      const h = 100 + Math.sin(x * 0.015) * 50 + Math.sin(x * 0.007) * 60;
      ctx.arc(x + w / 2, H - h + w * 0.5, w * 0.55, Math.PI, 0, false);
      x += w;
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Second softer layer
    ctx.fillStyle = '#091405';
    ctx.beginPath();
    ctx.moveTo(0, H);
    x = 0;
    while (x < W) {
      const w = 60 + Math.sin(x * 0.025 + 1) * 30 + Math.random() * 80;
      const h = 70 + Math.sin(x * 0.02 + 2) * 30;
      ctx.arc(x + w / 2, H - h + w * 0.4, w * 0.48, Math.PI, 0, false);
      x += w * 0.7;
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    this._addToScene(scene, 'canopy_far', c);
  },

  _makeTreeVariant(w, h, foliageColor, trunkColor, spread) {
    const c = this._canvas(w, h);
    const ctx = c.getContext('2d');
    const mx = w / 2;
    const trunkW = Math.max(8, Math.floor(w * 0.12));
    const trunkH = Math.floor(h * 0.42);

    // Trunk
    ctx.fillStyle = trunkColor;
    ctx.fillRect(mx - trunkW / 2, h - trunkH, trunkW, trunkH);

    // Foliage (stacked ellipses for depth)
    ctx.fillStyle = foliageColor;
    const layers = [
      { cx: mx,            cy: h * 0.55, rx: w * spread,       ry: h * 0.28 },
      { cx: mx,            cy: h * 0.38, rx: w * spread * 0.8, ry: h * 0.24 },
      { cx: mx - w * 0.2, cy: h * 0.50, rx: w * spread * 0.6, ry: h * 0.18 },
      { cx: mx + w * 0.2, cy: h * 0.48, rx: w * spread * 0.6, ry: h * 0.18 },
      { cx: mx,            cy: h * 0.24, rx: w * spread * 0.55,ry: h * 0.18 },
    ];
    layers.forEach(l => {
      ctx.beginPath();
      ctx.ellipse(l.cx, l.cy, l.rx, l.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    return c;
  },

  _makeTrees(scene) {
    // Far background tree (very dark, small)
    const treeA = this._makeTreeVariant(100, 240, '#111e0e', '#0e1409', 0.44);
    this._addToScene(scene, 'tree_far', treeA);

    // Mid background tree
    const treeB = this._makeTreeVariant(140, 320, '#162a12', '#120f08', 0.44);
    this._addToScene(scene, 'tree_mid', treeB);

    // Near background tree
    const treeC = this._makeTreeVariant(180, 400, '#1e3a18', '#180e08', 0.46);
    this._addToScene(scene, 'tree_near', treeC);

    // Foreground tree (darkest)
    const treeFG = this._makeTreeVariant(200, 480, '#0e1e0a', '#090a05', 0.48);
    this._addToScene(scene, 'tree_fg', treeFG);
  },

  _makeGround(scene) {
    const c = this._canvas(128, 64);
    const ctx = c.getContext('2d');

    // Base soil
    ctx.fillStyle = '#2e1e0e';
    ctx.fillRect(0, 0, 128, 64);

    // Darker depth layers
    ctx.fillStyle = '#251808';
    ctx.fillRect(0, 12, 128, 52);

    // Top moss/surface strip
    ctx.fillStyle = '#1e3a10';
    ctx.fillRect(0, 0, 128, 9);

    // Highlight on top edge
    ctx.fillStyle = '#2e5018';
    ctx.fillRect(0, 0, 128, 3);

    // Noise-like grain
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let x = 0; x < 128; x += 18) {
      ctx.fillRect(x, 10, 10, 54);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let x = 9; x < 128; x += 18) {
      ctx.fillRect(x, 10, 8, 54);
    }

    this._addToScene(scene, 'ground_tile', c);
  },

  _makeStone(scene) {
    const c = this._canvas(128, 48);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#3a3228';
    ctx.fillRect(0, 0, 128, 48);

    // Stone face
    ctx.fillStyle = '#4a4035';
    ctx.fillRect(1, 1, 126, 44);

    // Top highlight
    ctx.fillStyle = '#5a5040';
    ctx.fillRect(1, 1, 126, 6);

    // Crack lines
    ctx.strokeStyle = '#2a2218';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(32, 0); ctx.lineTo(28, 48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(80, 0); ctx.lineTo(84, 48); ctx.stroke();

    // Moss patches
    ctx.fillStyle = 'rgba(30, 60, 15, 0.45)';
    ctx.fillRect(0, 0, 128, 5);
    ctx.beginPath();
    ctx.ellipse(48, 3, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    this._addToScene(scene, 'stone_tile', c);
  },

  _makeRuinBlock(scene) {
    const c = this._canvas(96, 72);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#3a3228';
    ctx.fillRect(0, 0, 96, 72);

    ctx.fillStyle = '#4a4035';
    ctx.fillRect(2, 2, 92, 68);

    // Decorative carved line
    ctx.fillStyle = '#2e2820';
    ctx.fillRect(8, 20, 80, 4);
    ctx.fillRect(8, 48, 80, 4);

    // Weathering
    ctx.fillStyle = 'rgba(20, 50, 10, 0.4)';
    ctx.fillRect(0, 0, 96, 6);
    ctx.fillRect(0, 66, 96, 6);

    // Chip damage
    ctx.fillStyle = '#2a2018';
    ctx.fillRect(85, 2, 9, 8);
    ctx.fillRect(0, 60, 7, 10);

    this._addToScene(scene, 'ruin_block', c);
  },

  _makeVine(scene) {
    const c = this._canvas(18, 220);
    const ctx = c.getContext('2d');

    ctx.strokeStyle = '#1e3a10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Slightly curved vine
    ctx.moveTo(9, 0);
    for (let y = 0; y < 220; y += 20) {
      const xOff = Math.sin(y * 0.08) * 3;
      ctx.lineTo(9 + xOff, y + 20);
    }
    ctx.stroke();

    // Small leaves along vine
    ctx.fillStyle = '#1a3010';
    for (let y = 20; y < 200; y += 35) {
      const xOff = Math.sin(y * 0.08) * 3;
      ctx.beginPath();
      ctx.ellipse(9 + xOff - 6, y, 7, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(9 + xOff + 6, y + 12, 7, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    this._addToScene(scene, 'vine_hang', c);
  },

  _makeRoot(scene) {
    const c = this._canvas(120, 36);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1e1208';
    ctx.strokeStyle = '#1e1208';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(10, 36);
    ctx.quadraticCurveTo(35, 10, 60, 20);
    ctx.quadraticCurveTo(85, 30, 110, 12);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 36);
    ctx.quadraticCurveTo(45, 18, 55, 25);
    ctx.stroke();

    this._addToScene(scene, 'root_a', c);
  },

  _makeBridgePlank(scene) {
    const c = this._canvas(96, 16);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#3a2a18';
    ctx.fillRect(0, 0, 96, 16);

    ctx.fillStyle = '#4a3820';
    ctx.fillRect(0, 1, 96, 12);

    // Wood grain
    ctx.strokeStyle = '#3a2e18';
    ctx.lineWidth = 1;
    for (let x = 8; x < 90; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 1); ctx.lineTo(x + 2, 13); ctx.stroke();
    }

    // Nail dots
    ctx.fillStyle = '#2a2010';
    ctx.fillRect(4, 6, 3, 3);
    ctx.fillRect(89, 6, 3, 3);

    this._addToScene(scene, 'bridge_plank', c);
  },

  _makeMist(scene) {
    const c = this._canvas(80, 80);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(40, 40, 0, 40, 40, 40);
    g.addColorStop(0,   'rgba(200, 190, 220, 0.18)');
    g.addColorStop(0.6, 'rgba(180, 170, 200, 0.08)');
    g.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 80, 80);
    this._addToScene(scene, 'mist_particle', c);
  },

  _makeLeaf(scene) {
    const c = this._canvas(14, 10);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1a3010';
    ctx.beginPath();
    ctx.ellipse(7, 5, 6, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Mid-rib
    ctx.strokeStyle = '#0e2008';
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(1, 5); ctx.lineTo(13, 5); ctx.stroke();
    this._addToScene(scene, 'leaf_particle', c);
  },

  _makeForegroundLeaf(scene) {
    const c = this._canvas(110, 80);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#091408';

    // Large tropical leaf shape
    ctx.beginPath();
    ctx.moveTo(10, 70);
    ctx.bezierCurveTo(10, 40, 30, 5, 60, 10);
    ctx.bezierCurveTo(90, 15, 105, 35, 100, 65);
    ctx.bezierCurveTo(80, 55, 60, 50, 40, 60);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#060d05';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(10, 70); ctx.lineTo(60, 10); ctx.stroke();

    this._addToScene(scene, 'fg_leaf', c);
  },

  _makeAncientTree(scene) {
    const W = 360, H = 680;
    const c = this._canvas(W, H);
    const ctx = c.getContext('2d');
    const mx = W / 2;

    ctx.fillStyle = '#0e1408';

    // Massive gnarled trunk (wider at base, with buttress roots)
    ctx.beginPath();
    ctx.moveTo(mx - 14, 0);
    ctx.bezierCurveTo(mx - 18, H * 0.3, mx - 26, H * 0.55, mx - 60, H * 0.75);
    ctx.lineTo(mx - 100, H);
    ctx.lineTo(mx + 100, H);
    ctx.lineTo(mx + 60, H * 0.75);
    ctx.bezierCurveTo(mx + 26, H * 0.55, mx + 18, H * 0.3, mx + 14, 0);
    ctx.closePath();
    ctx.fill();

    // Buttress roots
    ctx.beginPath();
    ctx.moveTo(mx - 30, H * 0.65);
    ctx.quadraticCurveTo(mx - 80, H * 0.85, mx - 110, H);
    ctx.lineTo(mx - 80, H);
    ctx.quadraticCurveTo(mx - 50, H * 0.85, mx - 20, H * 0.72);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(mx + 30, H * 0.65);
    ctx.quadraticCurveTo(mx + 80, H * 0.85, mx + 110, H);
    ctx.lineTo(mx + 80, H);
    ctx.quadraticCurveTo(mx + 50, H * 0.85, mx + 20, H * 0.72);
    ctx.fill();

    // Massive canopy - multiple overlapping layers
    const canopyLayers = [
      { cx: mx,          cy: H * 0.15, rx: 160, ry: 100 },
      { cx: mx - 80,     cy: H * 0.22, rx: 110, ry: 80  },
      { cx: mx + 80,     cy: H * 0.20, rx: 120, ry: 85  },
      { cx: mx,          cy: H * 0.08, rx: 120, ry: 75  },
      { cx: mx - 130,    cy: H * 0.30, rx: 90,  ry: 65  },
      { cx: mx + 130,    cy: H * 0.28, rx: 95,  ry: 68  },
      { cx: mx,          cy: H * 0.27, rx: 140, ry: 90  },
    ];
    canopyLayers.forEach(l => {
      ctx.beginPath();
      ctx.ellipse(l.cx, l.cy, l.rx, l.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Hanging vines from canopy
    ctx.strokeStyle = '#0e1408';
    ctx.lineWidth = 2;
    const vinePositions = [mx - 120, mx - 60, mx, mx + 50, mx + 115];
    vinePositions.forEach(vx => {
      const startY = H * 0.28 + Math.random() * 60;
      const len = 80 + Math.random() * 120;
      ctx.beginPath();
      ctx.moveTo(vx, startY);
      for (let y = startY; y < startY + len; y += 15) {
        ctx.lineTo(vx + Math.sin(y * 0.1) * 4, y + 15);
      }
      ctx.stroke();
    });

    this._addToScene(scene, 'ancient_tree', c);
  },

  _makePlayer(scene) {
    // 6-frame walk cycle + idle + jump
    const FRAME_W = 32, FRAME_H = 52;
    const FRAMES = 8; // 0-1 idle, 2-5 walk, 6 jump, 7 fall
    const c = this._canvas(FRAME_W * FRAMES, FRAME_H);
    const ctx = c.getContext('2d');

    const drawPlayer = (fx, legAngle1, legAngle2, armAngle1, armAngle2) => {
      const ox = fx * FRAME_W + FRAME_W / 2;
      const oy = 4;

      // Head
      ctx.fillStyle = '#c8803a';
      ctx.beginPath();
      ctx.ellipse(ox, oy + 8, 7, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hat (explorer hat)
      ctx.fillStyle = '#7a5020';
      ctx.fillRect(ox - 9, oy + 1, 18, 4);
      ctx.fillRect(ox - 6, oy - 5, 12, 7);

      // Body
      ctx.fillStyle = '#d4922a';
      ctx.fillRect(ox - 6, oy + 15, 12, 18);

      // Belt
      ctx.fillStyle = '#4a3010';
      ctx.fillRect(ox - 6, oy + 27, 12, 4);

      // Legs
      ctx.fillStyle = '#2a2840';
      ctx.strokeStyle = '#2a2840';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';

      // Leg 1
      const lx1 = ox - 3;
      const ly1 = oy + 33;
      ctx.beginPath();
      ctx.moveTo(lx1, ly1);
      ctx.lineTo(lx1 + Math.sin(legAngle1) * 16, ly1 + Math.cos(Math.abs(legAngle1)) * 14);
      ctx.stroke();
      // boot
      ctx.fillStyle = '#3a2010';
      ctx.fillRect(lx1 + Math.sin(legAngle1) * 16 - 4, ly1 + Math.cos(Math.abs(legAngle1)) * 14, 8, 5);

      // Leg 2
      const lx2 = ox + 3;
      ctx.strokeStyle = '#2a2840';
      ctx.beginPath();
      ctx.moveTo(lx2, ly1);
      ctx.lineTo(lx2 + Math.sin(legAngle2) * 16, ly1 + Math.cos(Math.abs(legAngle2)) * 14);
      ctx.stroke();
      ctx.fillStyle = '#3a2010';
      ctx.fillRect(lx2 + Math.sin(legAngle2) * 16 - 4, ly1 + Math.cos(Math.abs(legAngle2)) * 14, 8, 5);

      // Arms
      ctx.strokeStyle = '#c8803a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ox - 6, oy + 17);
      ctx.lineTo(ox - 6 + Math.sin(armAngle1) * 12, oy + 17 + Math.cos(armAngle1) * 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox + 6, oy + 17);
      ctx.lineTo(ox + 6 + Math.sin(armAngle2) * 12, oy + 17 + Math.cos(armAngle2) * 10);
      ctx.stroke();
    };

    // Frame 0-1: Idle (slight sway)
    drawPlayer(0, 0, 0,  0.1, -0.1);
    drawPlayer(1, 0, 0, -0.1,  0.1);

    // Frame 2-5: Walk cycle
    const walkCycle = [
      { l1: -0.45, l2:  0.45, a1:  0.3, a2: -0.3 },
      { l1: -0.20, l2:  0.20, a1:  0.1, a2: -0.1 },
      { l1:  0.45, l2: -0.45, a1: -0.3, a2:  0.3 },
      { l1:  0.20, l2: -0.20, a1: -0.1, a2:  0.1 },
    ];
    walkCycle.forEach((w, i) => drawPlayer(2 + i, w.l1, w.l2, w.a1, w.a2));

    // Frame 6: Jump
    drawPlayer(6, -0.6, -0.6, -0.8, 0.8);
    // Frame 7: Fall
    drawPlayer(7, 0.3, 0.3, -0.5, 0.5);

    this._addToScene(scene, 'player', c);

    // Register frame data for animations
    scene.textures.get('player').add('idle_0', 0, 0,          0, FRAME_W, FRAME_H);
    scene.textures.get('player').add('idle_1', 0, FRAME_W,    0, FRAME_W, FRAME_H);
    scene.textures.get('player').add('walk_0', 0, FRAME_W*2,  0, FRAME_W, FRAME_H);
    scene.textures.get('player').add('walk_1', 0, FRAME_W*3,  0, FRAME_W, FRAME_H);
    scene.textures.get('player').add('walk_2', 0, FRAME_W*4,  0, FRAME_W, FRAME_H);
    scene.textures.get('player').add('walk_3', 0, FRAME_W*5,  0, FRAME_W, FRAME_H);
    scene.textures.get('player').add('jump',   0, FRAME_W*6,  0, FRAME_W, FRAME_H);
    scene.textures.get('player').add('fall',   0, FRAME_W*7,  0, FRAME_W, FRAME_H);
  },

  _makeDustParticle(scene) {
    const c = this._canvas(6, 6);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(3, 3, 0, 3, 3, 3);
    g.addColorStop(0, 'rgba(220, 200, 160, 0.6)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 6, 6);
    this._addToScene(scene, 'dust_particle', c);
  },

  _makeRope(scene) {
    const c = this._canvas(8, 180);
    const ctx = c.getContext('2d');
    ctx.strokeStyle = '#5a4020';
    ctx.lineWidth = 3;
    for (let y = 0; y < 180; y += 8) {
      ctx.strokeStyle = (Math.floor(y / 8) % 2 === 0) ? '#5a4020' : '#3a2810';
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(2, y, 4, 8);
    }
    this._addToScene(scene, 'rope', c);
  },

  _makeMossyPillar(scene) {
    const c = this._canvas(40, 200);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#3a3228';
    ctx.fillRect(4, 0, 32, 200);

    ctx.fillStyle = '#4a4035';
    ctx.fillRect(6, 2, 28, 196);

    // Carved bands
    ctx.fillStyle = '#2e2820';
    for (let y = 20; y < 200; y += 30) {
      ctx.fillRect(4, y, 32, 3);
    }

    // Moss
    ctx.fillStyle = 'rgba(20, 50, 10, 0.55)';
    ctx.fillRect(4, 0, 32, 8);
    ctx.beginPath();
    ctx.ellipse(20, 5, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(4, 60, 15, 5);

    this._addToScene(scene, 'mossy_pillar', c);
  },
};
