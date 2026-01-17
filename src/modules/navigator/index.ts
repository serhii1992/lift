import { Container } from "pixi.js";
import { SceneKeys } from "../../types";
import { GeneralEventsList } from "../manager/GameEmitter/modules/GeneralEvents";
import { BaseScene } from "../scenes/BaseScene";
import { GameManager } from "../manager";
import { PixiApp } from "../pixiApp";

type SceneConstructor = new (
  pixiApp: PixiApp,
  manager: GameManager,
) => BaseScene;

export class SceneNavigator extends Container {
  private scenes: Map<SceneKeys, SceneConstructor> = new Map();
  private currentScene: BaseScene | null = null;

  constructor(
    private pixiApp: PixiApp,
    private manager: GameManager,
  ) {
    super();
    this.setupListeners();
  }

  private setupListeners() {
    this.manager.emitter.listen({
      event: GeneralEventsList.SCENE_CHANGE,
      callback: (sceneKey: SceneKeys) => {
        this.navigateTo(sceneKey);
      },
    });
  }

  register(sceneKey: SceneKeys, SceneClass: SceneConstructor) {
    this.scenes.set(sceneKey, SceneClass);
  }

  async navigateTo(sceneKey: SceneKeys) {
    const SceneClass = this.scenes.get(sceneKey);

    if (!SceneClass) return;

    if (this.currentScene) {
      await this.currentScene.onExit();
      this.removeChild(this.currentScene);
      this.currentScene.destroy({ children: true });
    }

    const newScene = new SceneClass(this.pixiApp, this.manager);
    this.currentScene = newScene;
    this.addChild(newScene);

    await newScene.onEnter();

    this.manager.state.currentScene = sceneKey;
    this.manager.emitter.events.generalEvents.sceneReady(sceneKey);
  }

  getCurrentScene() {
    return this.currentScene;
  }
}
