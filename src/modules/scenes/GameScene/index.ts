import { Container, Text, Sprite, Assets } from "pixi.js";
import { BaseScene } from "../BaseScene";
import { SceneKeys } from "../../../types";
import type { PixiApp } from "../../pixiApp";
import type { GameManager } from "../../manager";
import { Building, Tabs, RestartButton } from "./components";
import { HEIGHT, WIDTH } from "../../../config";

export class GameScene extends BaseScene {
  private building: Building | null = null;

  constructor(pixiApp: PixiApp, manager: GameManager) {
    super(SceneKeys.GAME, pixiApp, manager);

    this.createConfigPanel(manager);
    this.createBuilding(manager);
  }

  private createConfigPanel(manager: GameManager) {
    const uiContainer = new Container();
    uiContainer.x = 20;
    uiContainer.y = 20;

    const floorsLabel = new Text({
      text: "Floors:",
      style: { fontSize: 16, fill: 0x000000 },
    });

    const { configEvents } = manager.emitter.events;

    const floorsTabs = new Tabs({
      values: [4, 5, 6, 7, 8, 9, 10],
      defaultValue: manager.state.floorCount,
      onChange: (value) => {
        configEvents.changeFloorCount(value);
      },
    });
    floorsTabs.x = floorsLabel.width + 10;
    floorsTabs.y = -5;

    const capacityLabel = new Text({
      text: "Capacity:",
      style: { fontSize: 16, fill: 0x000000 },
    });
    capacityLabel.y = 50;

    const capacityTabs = new Tabs({
      values: [2, 3, 4],
      defaultValue: manager.state.liftCapacity,
      onChange: (value) => {
        configEvents.changeLiftCapacity(value);
      },
    });
    capacityTabs.x = capacityLabel.width + 10;
    capacityTabs.y = 45;

    const restartButton = new RestartButton({
      onRestart: () => {
        this.restart(manager);
      },
    });
    restartButton.y = 100;

    uiContainer.addChild(floorsLabel, floorsTabs, capacityLabel, capacityTabs, restartButton);
    this.addChild(uiContainer);
  }

  private createBuilding(manager: GameManager) {
    const { floorCount, liftCapacity } = manager.state;

    this.building = new Building({
      floorConfig: { count: floorCount },
      liftConfig: { capacity: liftCapacity },
      manager,
    });
    const bunnyHeight = 78;
    const bottomPadding = 20;

    this.building.x = WIDTH / 2 - this.building.width / 2;
    this.building.y = HEIGHT - this.building.height - bunnyHeight - bottomPadding;

    this.addChild(this.building);

    const bunnyTexture = Assets.get("bunny");
    const bunnyCount = 3;
    const bunnySpacing = this.building.width / (bunnyCount + 1);

    for (let i = 0; i < bunnyCount; i++) {
      const bunny = new Sprite(bunnyTexture);
      bunny.anchor.set(0.5, 0);
      bunny.scale.set(3);
      bunny.x = this.building.x + bunnySpacing * (i + 1);
      bunny.y = this.building.y + this.building.height;
      this.addChild(bunny);
    }
  }

  private restart(manager: GameManager) {
    manager.emitter.removeAllListeners();

    if (this.building) {
      this.removeChild(this.building);
      this.building.destroy();
      this.building = null;
    }

    this.removeChildren();
    this.createConfigPanel(manager);
    this.createBuilding(manager);
  }

  async onEnter() {}

  async onExit() {}
}
