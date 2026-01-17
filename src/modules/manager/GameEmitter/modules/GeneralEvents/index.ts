import { EventEmitter } from "pixi.js";
import { GeneralEventsList } from "./types";
import { SceneKeys } from "../../../../../types";
import type { GameManager } from "../../../index";

export class GeneralEvents {
  constructor(
    private emitter: EventEmitter,
    private manager: GameManager,
  ) {}

  changeScene = (sceneKey: SceneKeys) => {
    this.emitter.emit(GeneralEventsList.SCENE_CHANGE, sceneKey);
  };

  sceneReady = (sceneKey: SceneKeys) => {
    this.emitter.emit(GeneralEventsList.SCENE_READY, sceneKey);
  };

  assetsLoaded = () => {
    this.emitter.emit(GeneralEventsList.ASSETS_LOADED);
  };
}

export { GeneralEventsList } from "./types";
export type { GeneralEventData } from "./types";
