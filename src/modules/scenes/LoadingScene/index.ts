import { Graphics, Text } from "pixi.js";
import { BaseScene } from "../BaseScene";
import { SceneKeys } from "../../../types";
import { WIDTH, HEIGHT } from "../../../config";
import type { PixiApp } from "../../pixiApp";
import type { GameManager } from "../../manager";

export class LoadingScene extends BaseScene {
  private progressBar!: Graphics;
  private progressBg!: Graphics;
  private loadingText!: Text;

  private barWidth = 400;
  private barHeight = 30;

  constructor(pixiApp: PixiApp, manager: GameManager) {
    super(SceneKeys.LOADING, pixiApp, manager);
    this.create();
  }

  private create() {
    const background = new Graphics();
    background.rect(0, 0, WIDTH, HEIGHT).fill(0x1a1a2e);

    this.progressBg = new Graphics();
    this.progressBg.roundRect(0, 0, this.barWidth, this.barHeight, 8);
    this.progressBg.fill(0x333333);
    this.progressBg.x = (WIDTH - this.barWidth) / 2;
    this.progressBg.y = HEIGHT / 2;
    this.addChild(this.progressBg);

    this.progressBar = new Graphics();
    this.progressBar.x = (WIDTH - this.barWidth) / 2;
    this.progressBar.y = HEIGHT / 2;
    this.addChild(this.progressBar);

    this.loadingText = new Text({
      text: "Loading... 0%",
      style: {
        fontFamily: "Arial",
        fontSize: 24,
        fill: 0xffffff,
      },
    });
    this.loadingText.anchor.set(0.5);
    this.loadingText.x = WIDTH / 2;
    this.loadingText.y = HEIGHT / 2 - 50;
    this.addChild(background, this.loadingText);
  }

  updateProgress(progress: number) {
    const clampedProgress = Math.min(Math.max(progress, 0), 1);

    this.progressBar.clear();
    this.progressBar.roundRect(
      0,
      0,
      this.barWidth * clampedProgress,
      this.barHeight,
      8,
    );
    this.progressBar.fill(0x00ff88);

    this.loadingText.text = `Loading... ${Math.round(clampedProgress * 100)}%`;
  }

  async onEnter() {
    this.updateProgress(0);
  }

  async onExit() {}
}
