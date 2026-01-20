import { Building } from "..";
import { sleep } from "../../../../../../utils";
import { LIFT_STOP_DELAY } from "../../../../../../config";
import { GameManager } from "../../../../../manager";
import { LiftEventsList } from "../../../../../manager/GameEmitter/modules/LiftEvents";

type LiftState = "idle" | "moving";
type Direction = "up" | "down" | null;

export const initController = (view: Building, manager: GameManager) => {
  const { liftEvents } = manager.emitter.events;

  const callQueue: number[] = [];
  let liftState: LiftState = "idle";
  let direction: Direction = null;
  let isDoorOpen = false;

  const shouldStopForPickup = (floor: number, dir: Direction) => {
    const personsInLift = view.getPersonsInLift();
    const isFull = personsInLift.length >= view.getLiftCapacity();

    if (isFull) return false;

    if (dir === null) return true;

    const queue = view.getQueueAtFloor(floor);

    return queue.some((person) => {
      const personDir = person.targetFloor > floor ? "up" : "down";

      return personDir === dir;
    });
  };

  const getNextFloor = () => {
    const currentFloor = view.getCurrentLiftFloor();
    const personsInLift = view.getPersonsInLift();
    const targetFloors = personsInLift.map((p) => p.targetFloor);

    const floorsToPickup = callQueue.filter((floor) => shouldStopForPickup(floor, direction));
    const floorsToVisit = [...new Set([...floorsToPickup, ...targetFloors])];

    if (floorsToVisit.length === 0) return null;

    if (direction === "up") {
      const floorsAbove = floorsToVisit.filter((f) => f > currentFloor).sort((a, b) => a - b);
      if (floorsAbove.length > 0) {
        return floorsAbove[0];
      }
      direction = "down";
      return getNextFloor();
    }

    if (direction === "down") {
      const floorsBelow = floorsToVisit.filter((f) => f < currentFloor).sort((a, b) => b - a);
      if (floorsBelow.length > 0) {
        return floorsBelow[0];
      }
      direction = "up";
      return getNextFloor();
    }

    const closest = floorsToVisit.sort(
      (a, b) => Math.abs(a - currentFloor) - Math.abs(b - currentFloor),
    )[0];
    if (closest !== undefined) {
      direction = closest > currentFloor ? "up" : "down";
      return closest;
    }

    return null;
  };

  const removeFromQueue = (floor: number) => {
    const index = callQueue.indexOf(floor);
    if (index > -1) {
      callQueue.splice(index, 1);
    }
  };

  const processNextCall = async () => {
    if (liftState === "moving" || isDoorOpen) {
      return;
    }

    const nextFloor = getNextFloor();
    if (nextFloor === null) {
      direction = null;
      return;
    }

    removeFromQueue(nextFloor);

    if (nextFloor === view.getCurrentLiftFloor()) {
      liftEvents.liftArrived(nextFloor);
      return;
    }

    liftState = "moving";
    await view.animateLiftToFloor(nextFloor);
    liftState = "idle";
    liftEvents.liftArrived(nextFloor);
  };

  manager.emitter.listen({
    event: LiftEventsList.CALL_LIFT,
    callback: (floor) => {
      if (!callQueue.includes(floor)) {
        callQueue.push(floor);
      }
      processNextCall();
    },
  });

  manager.emitter.listen({
    event: LiftEventsList.LIFT_ARRIVED,
    callback: async (floor) => {
      if (isDoorOpen) return;
      isDoorOpen = true;

      const liftDelayPromise = sleep(LIFT_STOP_DELAY);

      removeFromQueue(floor);

      const personsInLift = view.getPersonsInLift();
      const unloadPromises = personsInLift
        .filter((person) => person.targetFloor === floor)
        .map((person) => view.unloadPersonFromLift(person));
      await Promise.all(unloadPromises);

      view.updateLiftPositions();

      const queue = [...view.getQueueAtFloor(floor)];
      const currentInLift = view.getPersonsInLift().length;

      if (currentInLift === 0 && queue.length > 0) {
        const firstPerson = queue[0];
        direction = firstPerson.targetFloor > floor ? "up" : "down";
      }

      const eligiblePersons = queue.filter((person) => {
        const personDir = person.targetFloor > floor ? "up" : "down";
        return direction === null || personDir === direction;
      });

      let loadedCount = 0;

      for (const person of eligiblePersons) {
        if (currentInLift + loadedCount >= view.getLiftCapacity()) {
          break;
        }
        await view.loadPersonToLift(person, currentInLift + loadedCount);
        loadedCount++;
      }

      view.updateQueuePositions(floor);

      await liftDelayPromise;

      const personsAfterLoad = view.getPersonsInLift();
      for (const person of personsAfterLoad) {
        if (!callQueue.includes(person.targetFloor)) {
          callQueue.push(person.targetFloor);
        }
      }

      isDoorOpen = false;
      processNextCall();
    },
  });
};
