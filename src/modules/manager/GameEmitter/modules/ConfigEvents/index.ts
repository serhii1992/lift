import { EventEmitter } from "pixi.js";
import { ConfigEventsList } from "./types";
import type { GameManager } from "../../../index";

export class ConfigEvents {
  constructor(
    private emitter: EventEmitter,
    private manager: GameManager,
  ) {}

  changeFloorCount = (count: number) => {
    this.manager.state.floorCount = count;
    this.emitter.emit(ConfigEventsList.CHANGE_FLOOR_COUNT, count);
  };

  changeLiftCapacity = (capacity: number) => {
    this.manager.state.liftCapacity = capacity;
    this.emitter.emit(ConfigEventsList.CHANGE_LIFT_CAPACITY, capacity);
  };
}

export { ConfigEventsList } from "./types";
export type { ConfigEventData } from "./types";
