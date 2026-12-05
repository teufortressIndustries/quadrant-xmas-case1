// Владелец: Участник 3. Звуки и музыка (включая бой часов clockBell).
// Если файл ещё не загружен в BootScene, вызов просто молчит.

export class Sound {
  constructor(scene) {
    this.scene = scene;
  }

  play(key, volume = 0.6) {
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume });
    }
  }

  // Фоновая музыка играет по кругу и не перезапускается при смене сцены.
  music(key) {
    if (!this.scene.cache.audio.exists(key)) return;
    if (this.scene.sound.get(key)?.isPlaying) return;
    this.scene.sound.play(key, { loop: true, volume: 0.2 });
  }
}
