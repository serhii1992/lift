import { EventEmitter } from "pixi.js";
import { LiftEventsList } from "./types";
import type { GameManager } from "../../../index";

export class LiftEvents {
  constructor(
    private emitter: EventEmitter,
    private manager: GameManager,
  ) {}

  callLift = (floor: number) => {
    this.emitter.emit(LiftEventsList.CALL_LIFT, floor);
  };

  liftArrived = (floor: number) => {
    this.emitter.emit(LiftEventsList.LIFT_ARRIVED, floor);
  };

  personEntered = (personId: number) => {
    this.emitter.emit(LiftEventsList.PERSON_ENTERED, personId);
  };

  personExited = (personId: number) => {
    this.emitter.emit(LiftEventsList.PERSON_EXITED, personId);
  };
}

export { LiftEventsList } from "./types";
export type { LiftEventData } from "./types";
