export class Sound {
  constructor(scene) {
    this.scene = scene;
  }

  play(key, volume = 0.6) {
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume });
    }
  }

  music(key) {
    if (!this.scene.cache.audio.exists(key)) return;
    if (this.scene.sound.get(key)?.isPlaying) return;
    this.scene.sound.play(key, { loop: true, volume: 0.2 });
  }
}
