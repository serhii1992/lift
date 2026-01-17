import { Application } from "pixi.js";
import { WIDTH, HEIGHT } from "../../config";
import { tweenGroup } from "../tween";
import { AssetsLoader } from "../loader";
import { SceneNavigator } from "../navigator";
import { SceneKeys } from "../../types";
import { LoadingScene, GameScene } from "../scenes";
import type { GameManager } from "../manager";

export class PixiApp {
  public app!: Application;
  public navigator!: SceneNavigator;
  public loader!: AssetsLoader;

  private canvas: HTMLCanvasElement | null = null;

  constructor(
    private canvasWrapper: Element,
    public manager: GameManager,
  ) {
    this.init();
  }

  private async init() {
    await this.createApp();
    this.setupNavigator();
    await this.startLoading();
    this.setupTicker();
  }

  private async createApp() {
    this.canvas = document.createElement("canvas");

    this.app = new Application();

    await this.app.init({
      width: WIDTH,
      height: HEIGHT,
      background: "#1099bb",
      resolution: window.devicePixelRatio || 1,
      canvas: this.canvas,
    });

    this.canvasWrapper.appendChild(this.canvas);
  }

  private setupNavigator() {
    this.navigator = new SceneNavigator(this, this.manager);
    this.navigator.register(SceneKeys.LOADING, LoadingScene);
    this.navigator.register(SceneKeys.GAME, GameScene);
    this.app.stage.addChild(this.navigator);
  }

  private async startLoading() {
    this.manager.state.isLoading = true;

    await this.navigator.navigateTo(SceneKeys.LOADING);

    const loadingScene = this.navigator.getCurrentScene() as LoadingScene;

    this.loader = new AssetsLoader();

    await this.loader.load(this.app, (progress) => {
      loadingScene.updateProgress(progress);
    });

    this.manager.state.isLoading = false;

    await this.navigator.navigateTo(SceneKeys.GAME);
  }

  private setupTicker() {
    this.app.ticker.add(() => {
      tweenGroup.update();
    });
  }

  destroy() {
    this.app.destroy(true);
  }
}
