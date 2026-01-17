import { Container } from "pixi.js";
import { SceneKeys } from "../../../types";
import type { GameManager } from "../../manager";
import type { PixiApp } from "../../pixiApp";

export abstract class BaseScene extends Container {
  public readonly sceneKey: SceneKeys;

  constructor(
    sceneKey: SceneKeys,
    protected pixiApp: PixiApp,
    protected manager: GameManager,
  ) {
    super();
    this.sceneKey = sceneKey;
  }

  abstract onEnter(): void | Promise<void>;

  abstract onExit(): void | Promise<void>;
}
