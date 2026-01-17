import { BaseScene } from "../BaseScene";
import { SceneKeys } from "../../../types";
import type { PixiApp } from "../../pixiApp";
import type { GameManager } from "../../manager";

export class GameScene extends BaseScene {
  constructor(pixiApp: PixiApp, manager: GameManager) {
    super(SceneKeys.GAME, pixiApp, manager);
  }

  async onEnter() {}

  async onExit() {}
}
