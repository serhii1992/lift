import { SceneKeys } from "../../../../../types";

export enum GeneralEventsList {
  SCENE_CHANGE = "SCENE_CHANGE",
  SCENE_READY = "SCENE_READY",
  ASSETS_LOADED = "ASSETS_LOADED",
}

export interface ISceneChange {
  event: GeneralEventsList.SCENE_CHANGE;
  callback: (sceneKey: SceneKeys) => void;
}

export interface ISceneReady {
  event: GeneralEventsList.SCENE_READY;
  callback: (sceneKey: SceneKeys) => void;
}

export interface IAssetsLoaded {
  event: GeneralEventsList.ASSETS_LOADED;
  callback: () => void;
}

export type GeneralEventData = ISceneChange | ISceneReady | IAssetsLoaded;
