import { BaseScene } from "../BaseScene";
import { SceneKeys } from "../../../types";
import type { PixiApp } from "../../pixiApp";
import type { GameManager } from "../../manager";
import { Building } from "./components";
import { HEIGHT, WIDTH } from "../../../config";

export class GameScene extends BaseScene {
  constructor(pixiApp: PixiApp, manager: GameManager) {
    super(SceneKeys.GAME, pixiApp, manager);

    const building = new Building({ floorConfig: { count: 10 }, manager });
    building.x = WIDTH / 2 - building.width / 2;
    building.y = HEIGHT / 2 - building.height / 2;

    this.addChild(building);
  }

  async onEnter() {}

  async onExit() {}
}
