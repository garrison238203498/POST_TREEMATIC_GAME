// Camera.js
// Smooth follow camera with look-ahead in movement direction.

class GameCamera {

  constructor(scene, player) {
    this.scene  = scene;
    this.player = player;

    const cam = scene.cameras.main;
    cam.setBounds(0, -200, 9000, 1200);

    // Lerp speed (0 = instant, 1 = never catches up)
    this.LERP_X       = 0.08;
    this.LERP_Y       = 0.10;

    // Look-ahead offset
    this.LOOKAHEAD    = 160;
    this.lookaheadCurrent = 0;

    // Target position (camera center)
    this._targetX = player.x;
    this._targetY = player.y;

    // For set-piece cinematic drift
    this._cinematic = false;
    this._cinOffset = { x: 0, y: 0 };

    // Don't use Phaser's built-in follow — manual control
    cam.startFollow(player.sprite, false, 0, 0);
    // Override: disable built-in follow, we drive manually
    cam.stopFollow();
  }

  update() {
    const cam    = this.scene.cameras.main;
    const player = this.player;

    // Smooth look-ahead based on velocity
    const vx = player.sprite.body ? player.sprite.body.velocity.x : 0;
    const targetLookahead = (Math.abs(vx) > 20)
      ? Math.sign(vx) * this.LOOKAHEAD
      : 0;
    this.lookaheadCurrent += (targetLookahead - this.lookaheadCurrent) * 0.06;

    // Target camera center
    this._targetX = player.x + this.lookaheadCurrent + this._cinOffset.x;
    this._targetY = player.y - 80 + this._cinOffset.y; // Slightly above player

    // Current camera scroll
    const curX = cam.scrollX + cam.width  / 2;
    const curY = cam.scrollY + cam.height / 2;

    // Lerp toward target
    const newX = curX + (this._targetX - curX) * this.LERP_X;
    const newY = curY + (this._targetY - curY) * this.LERP_Y;

    cam.setScroll(newX - cam.width / 2, newY - cam.height / 2);
  }

  // Cinematic drift — used during set-piece moments
  startCinematicDrift(offsetX, offsetY, duration) {
    this._cinematic = true;
    this.scene.tweens.add({
      targets: this._cinOffset,
      x: offsetX,
      y: offsetY,
      duration: duration / 2,
      yoyo: true,
      ease: 'Sine.easeInOut',
      onComplete: () => { this._cinematic = false; },
    });
  }
}
