// Player.js
// Handles movement, jump physics, double-jump, animation state, and death/respawn.

class Player {

  constructor(scene, x, y) {
    this.scene = scene;

    // Physics sprite using the first idle frame
    this.sprite = scene.physics.add.sprite(x, y, 'player', 'idle_0');
    this.sprite.setDepth(10);
    this.sprite.setScrollFactor(1);
    this.sprite.setCollideWorldBounds(false);
    this.sprite.body.setSize(22, 46);
    this.sprite.body.setOffset(5, 4);
    this.sprite.setGravityY(0); // gravity set globally

    // Input
    this.keys = scene.input.keyboard.addKeys({
      left:  Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up:    Phaser.Input.Keyboard.KeyCodes.UP,
      jump:  Phaser.Input.Keyboard.KeyCodes.SPACE,
      a:     Phaser.Input.Keyboard.KeyCodes.A,
      d:     Phaser.Input.Keyboard.KeyCodes.D,
      w:     Phaser.Input.Keyboard.KeyCodes.W,
    });

    // State
    this.onGround    = false;
    this.jumpsLeft   = 2;
    this.facing      = 1;   // 1 = right, -1 = left
    this.animState   = 'idle';
    this.walkFrame   = 0;
    this.frameTimer  = 0;
    this.idleTimer   = 0;
    this.respawnX    = x;
    this.respawnY    = y;
    this.dead        = false;
    this.deadTimer   = 0;

    // Jump buffering
    this._jumpPressed    = false;
    this._jumpConsumed   = false;
    this._coyoteTime     = 0;  // frames since left ground
    this.COYOTE_FRAMES   = 6;

    // Walk animation timing
    this.WALK_FRAME_MS  = 110;
    this.IDLE_FRAME_MS  = 700;

    // Movement params
    this.SPEED        = 220;
    this.JUMP_FORCE   = -480;
    this.DJUMP_FORCE  = -420;
    this.MAX_FALL     = 700;
  }

  setRespawn(x, y) {
    this.respawnX = x;
    this.respawnY = y;
  }

  update(delta) {
    if (this.dead) {
      this._updateDead(delta);
      return;
    }

    this.onGround = this.sprite.body.blocked.down;

    if (this.onGround) {
      this.jumpsLeft  = 2;
      this._coyoteTime = 0;
    } else {
      this._coyoteTime++;
    }

    this._handleMovement();
    this._handleJump();
    this._clampFallSpeed();
    this._updateAnimation(delta);
  }

  _handleMovement() {
    const left  = this.keys.left.isDown  || this.keys.a.isDown;
    const right = this.keys.right.isDown || this.keys.d.isDown;

    if (left && !right) {
      this.sprite.body.setVelocityX(-this.SPEED);
      this.facing = -1;
    } else if (right && !left) {
      this.sprite.body.setVelocityX(this.SPEED);
      this.facing = 1;
    } else {
      // Friction deceleration
      const vx = this.sprite.body.velocity.x;
      this.sprite.body.setVelocityX(vx * 0.72);
    }

    this.sprite.setFlipX(this.facing === -1);
  }

  _handleJump() {
    const jumpDown = this.keys.up.isDown || this.keys.jump.isDown || this.keys.w.isDown;

    if (jumpDown && !this._jumpConsumed) {
      const canCoyote = !this.onGround && this._coyoteTime <= this.COYOTE_FRAMES && this.jumpsLeft === 2;
      const canJump   = this.onGround || canCoyote;

      if (canJump) {
        this._doJump(this.JUMP_FORCE);
        this.jumpsLeft = 1;
      } else if (this.jumpsLeft > 0 && !this.onGround) {
        this._doJump(this.DJUMP_FORCE);
        this.jumpsLeft = 0;
        // Dust burst effect on double jump
        this._emitDoubleJumpDust();
      }
      this._jumpConsumed = true;
    }

    if (!jumpDown) {
      this._jumpConsumed = false;

      // Variable jump height — reduce upward velocity when key released early
      if (this.sprite.body.velocity.y < -200) {
        this.sprite.body.setVelocityY(this.sprite.body.velocity.y * 0.88);
      }
    }
  }

  _doJump(force) {
    this.sprite.body.setVelocityY(force);
    // Dust particles at feet
    this.scene.events.emit('player_jump', this.sprite.x, this.sprite.y + 24);
  }

  _emitDoubleJumpDust() {
    this.scene.events.emit('player_djump', this.sprite.x, this.sprite.y + 20);
  }

  _clampFallSpeed() {
    if (this.sprite.body.velocity.y > this.MAX_FALL) {
      this.sprite.body.setVelocityY(this.MAX_FALL);
    }
  }

  _updateAnimation(delta) {
    const vx = Math.abs(this.sprite.body.velocity.x);
    const vy = this.sprite.body.velocity.y;

    if (!this.onGround) {
      const frame = vy < 0 ? 'jump' : 'fall';
      if (this.animState !== frame) {
        this.animState = frame;
        this.sprite.setFrame(frame);
      }
      return;
    }

    if (vx > 20) {
      // Walking
      if (this.animState !== 'walk') {
        this.animState = 'walk';
        this.walkFrame = 0;
        this.frameTimer = 0;
      }
      this.frameTimer += delta;
      if (this.frameTimer >= this.WALK_FRAME_MS) {
        this.frameTimer = 0;
        this.walkFrame  = (this.walkFrame + 1) % 4;
        this.sprite.setFrame('walk_' + this.walkFrame);
      }
    } else {
      // Idle
      if (this.animState !== 'idle') {
        this.animState  = 'idle';
        this.idleTimer  = 0;
        this.walkFrame  = 0;
        this.sprite.setFrame('idle_0');
      }
      this.idleTimer += delta;
      const idleF = Math.floor(this.idleTimer / this.IDLE_FRAME_MS) % 2;
      this.sprite.setFrame('idle_' + idleF);
    }
  }

  // Instant death + respawn
  die() {
    if (this.dead) return;
    this.dead = true;
    this.deadTimer = 0;

    this.sprite.setAlpha(0.4);
    this.sprite.body.setVelocity(0, 0);
    this.sprite.body.setAllowGravity(false);

    this.scene.cameras.main.shake(300, 0.018);

    this.scene.tweens.add({
      targets: this.sprite,
      y: this.sprite.y - 40,
      alpha: 0,
      duration: 400,
      onComplete: () => this._respawn(),
    });
  }

  _respawn() {
    this.sprite.setPosition(this.respawnX, this.respawnY);
    this.sprite.setAlpha(1);
    this.sprite.body.setAllowGravity(true);
    this.sprite.body.setVelocity(0, 0);
    this.dead = false;
    this.jumpsLeft = 2;

    // Flash in
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: { from: 0, to: 1 },
      duration: 500,
    });
  }

  _updateDead(delta) {
    this.deadTimer += delta;
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
}
