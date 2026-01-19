import { Building } from "..";
import { sleep } from "../../../../../../utils";
import { LIFT_STOP_DELAY } from "../../../../../../config";
import { GameManager } from "../../../../../manager";
import { LiftEventsList } from "../../../../../manager/GameEmitter/modules/LiftEvents";

export const initController = (view: Building, manager: GameManager) => {
  const { liftEvents } = manager.emitter.events;

  manager.emitter.listen({
    event: LiftEventsList.CALL_LIFT,
    callback: async (floor) => {
      await view.animateLiftToFloor(floor);
      liftEvents.liftArrived(floor);
    },
  });

  manager.emitter.listen({
    event: LiftEventsList.LIFT_ARRIVED,
    callback: async (floor) => {
      const liftDelayPromise = sleep(LIFT_STOP_DELAY);
      const personsInLift = view.getPersonsInLift();
      for (const person of personsInLift) {
        if (person.targetFloor === floor) {
          await view.unloadPersonFromLift(person);
        }
      }

      const queue = view.getQueueAtFloor(floor);
      for (const person of queue) {
        await view.loadPersonToLift(person);
      }

      await liftDelayPromise;

      const personsAfterLoad = view.getPersonsInLift();
      if (personsAfterLoad.length > 0) {
        const nextFloor = personsAfterLoad[0].targetFloor;
        liftEvents.callLift(nextFloor);
      }
    },
  });
};
