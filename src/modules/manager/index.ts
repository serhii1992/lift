import { SceneKeys } from "../../types";
import { GameEmitter } from "./GameEmitter";
import type { GameState } from "./types";
import type { Game } from "../../main";

export class GameManager {
  public state: GameState = {
    currentScene: SceneKeys.LOADING,
    isLoading: false,

    floorCount: 10,
    liftCapacity: 3,
  };

  public emitter: GameEmitter;

  constructor(private main: Game) {
    this.emitter = new GameEmitter(this);
  }

  getMain() {
    return this.main;
  }

  //api call can be there
}
