import { SceneKeys } from "../../../types";

export type GameState = {
  currentScene: SceneKeys;
  isLoading: boolean;
  floorCount: number;
  liftCapacity: number;
};
