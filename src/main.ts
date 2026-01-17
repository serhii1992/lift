import { GameManager } from "./modules/manager";
import { PixiApp } from "./modules/pixiApp";

export class Game {
  public manager: GameManager;
  public pixiApp: PixiApp;

  constructor(canvasWrapper: Element) {
    this.manager = new GameManager(this);
    this.pixiApp = new PixiApp(canvasWrapper, this.manager);
  }
}

const canvasWrapper = document.getElementById("pixi-container");
if (canvasWrapper) {
  new Game(canvasWrapper);
}
