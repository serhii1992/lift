import { EventEmitter } from "pixi.js";
import { GeneralEvents, GeneralEventData } from "./modules/GeneralEvents";
import { LiftEvents, LiftEventData } from "./modules/LiftEvents";
import type { GameManager } from "../index";

type EventsType = {
  generalEvents: GeneralEvents;
  liftEvents: LiftEvents;
};

export class GameEmitter {
  private emitter = new EventEmitter();

  public events: EventsType;

  constructor(manager: GameManager) {
    this.events = {
      generalEvents: new GeneralEvents(this.emitter, manager),
      liftEvents: new LiftEvents(this.emitter, manager),
    };
  }

  listen = (data: GeneralEventData | LiftEventData) => {
    this.emitter.on(data.event, data.callback);
    return () => {
      this.emitter.off(data.event, data.callback);
    };
  };
}
