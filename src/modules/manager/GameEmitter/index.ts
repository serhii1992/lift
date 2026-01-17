import { EventEmitter } from "pixi.js";
import { GeneralEvents, GeneralEventData } from "./modules/GeneralEvents";
import type { GameManager } from "../index";

type EventsType = {
  generalEvents: GeneralEvents;
};

export class GameEmitter {
  private emitter = new EventEmitter();

  public events: EventsType;

  constructor(manager: GameManager) {
    this.events = {
      generalEvents: new GeneralEvents(this.emitter, manager),
    };
  }

  listen = (data: GeneralEventData) => {
    this.emitter.on(data.event, data.callback);
    return () => {
      this.emitter.off(data.event, data.callback);
    };
  };
}
