import { Container, Graphics } from "pixi.js";
import { Tween, Easing } from "@tweenjs/tween.js";
import { tweenGroup } from "../../../../tween";
import { initController } from "./controller";
import { GameManager } from "../../../../manager";
import { Floor } from "../Floor";
import { Lift } from "../Lift";
import { Person } from "../Person";
import { LiftEvents } from "../../../../manager/GameEmitter/modules/LiftEvents";
import { getRandomNumber } from "../../../../../utils";
import { SPAWN_INTERVAL_MIN, SPAWN_INTERVAL_MAX } from "../../../../../config";

type FloorConfigType = {
  w: number;
  h: number;
  count: number;
};

type LiftConfigType = {
  capacity: number;
  placeForPerson: number;
};

type BuildingPropsType = {
  floorConfig?: Partial<FloorConfigType>;
  liftConfig?: Partial<LiftConfigType>;
  manager: GameManager;
};

const DEFAULT_FLOOR_CONFIG: FloorConfigType = {
  w: 500,
  h: 80,
  count: 2,
};

const DEFAULT_LIFT_CONFIG: LiftConfigType = {
  capacity: 4,
  placeForPerson: 30,
};

export class Building extends Container {
  private floorConfig: FloorConfigType;
  private liftConfig: LiftConfigType;
  private manager: GameManager;

  private lift!: Lift;
  private liftFrameW = 5;

  private floors!: Floor[];
  private floorQueues: Map<number, Person[]> = new Map();
  private floorQueueCapacity = 0;

  private buildingWallW = 10;
  private buildingH = 0;
  private currentFloor = 1;

  private liftEvents!: LiftEvents;
  private spawnTimeouts: ReturnType<typeof setTimeout>[] = [];

  constructor(props: BuildingPropsType) {
    super();

    this.manager = props.manager;
    initController(this, this.manager);
    this.liftEvents = this.manager.emitter.events.liftEvents;

    this.floorConfig = { ...DEFAULT_FLOOR_CONFIG, ...props.floorConfig };
    this.liftConfig = { ...DEFAULT_LIFT_CONFIG, ...props.liftConfig };

    this.floorQueueCapacity = Math.floor(this.floorConfig.w / this.liftConfig.placeForPerson); // max person per floor

    const liftH = 50;

    const liftW = this.liftConfig.capacity * this.liftConfig.placeForPerson + this.liftFrameW * 2;
    const bW = this.floorConfig.w + liftW;
    this.buildingH = this.floorConfig.h * this.floorConfig.count;

    const gap = 4;
    const basementH = 50;
    const totalH = this.buildingH + basementH;

    const building = new Graphics().rect(0, 0, bW, totalH).fill("0xffffff");
    building.x = building.y = this.buildingWallW;

    const buildingBorder = new Graphics()
      .rect(0, 0, building.width + this.buildingWallW * 2, building.height + this.buildingWallW * 2)
      .fill("0x000000");

    const basement = new Graphics().rect(0, 0, bW, basementH).fill(0x808080);
    basement.x = this.buildingWallW;
    basement.y = this.buildingWallW + this.buildingH;

    this.floors = [];

    for (let i = 0; i < this.floorConfig.count; i++) {
      const isLast = i === this.floorConfig.count - 1;
      const floorLevel = i + 1;
      const floor = new Floor({
        w: this.floorConfig.w - gap,
        h: this.floorConfig.h,
        level: floorLevel,
        isLast,
      });
      floor.x = this.buildingWallW + liftW + gap;
      floor.y = this.buildingWallW + (this.floorConfig.count - i) * this.floorConfig.h;
      this.floors.push(floor);
      this.floorQueues.set(floorLevel, []);
    }

    this.lift = new Lift({
      w: liftW - this.liftFrameW,
      h: liftH,
      frameW: this.liftFrameW,
      buildingH: this.buildingH,
    });
    this.lift.x = this.buildingWallW + this.liftFrameW / 2;
    this.setLiftPosition(1);

    const liftMask = new Graphics()
      .rect(this.buildingWallW, this.buildingWallW, liftW, this.buildingH + this.liftFrameW)
      .fill(0xffffdd);

    this.addChild(buildingBorder, building, basement, ...this.floors, liftMask, this.lift);
    this.lift.mask = liftMask;

    this.startSpawning();
  }

  private startSpawning() {
    for (let floor = 1; floor <= this.floorConfig.count; floor++) {
      this.spawnPersonAtFloor(floor);
      this.scheduleNextSpawnAtFloor(floor);
    }
  }

  private scheduleNextSpawnAtFloor(floor: number) {
    const delay = getRandomNumber(SPAWN_INTERVAL_MAX, SPAWN_INTERVAL_MIN);
    const timeoutId = setTimeout(() => {
      this.trySpawnAtFloor(floor);
      this.scheduleNextSpawnAtFloor(floor);
    }, delay);
    this.spawnTimeouts.push(timeoutId);
  }

  private trySpawnAtFloor(floor: number) {
    const queue = this.floorQueues.get(floor) || [];
    const currentCount = queue.length;

    const spawnLimit = this.floorQueueCapacity * 0.8;
    if (currentCount >= spawnLimit) {
      return;
    }

    this.spawnPersonAtFloor(floor);
  }

  private spawnPersonAtFloor(currentFloor: number) {
    const floorCount = this.floorConfig.count;

    let targetFloor: number;
    do {
      targetFloor = getRandomNumber(floorCount + 1, 1);
    } while (targetFloor === currentFloor);

    const person = this.addPersonToFloor(currentFloor, targetFloor);
    this.movePersonToQueue(person);
  }

  setLiftPosition(floor: number) {
    const targetY = this.floors[floor - 1].y;
    this.lift.liftPosition = targetY;
    this.lift.update();
    this.currentFloor = floor;
  }

  animateLiftToFloor(floor: number): Promise<void> {
    const targetY = this.floors[floor - 1].y;
    const floorsToTravel = Math.abs(floor - this.currentFloor);
    const duration = floorsToTravel * 1000;

    return new Promise((resolve) => {
      new Tween(this.lift, tweenGroup)
        .to({ liftPosition: targetY }, duration)
        .easing(Easing.Quadratic.InOut)
        .onUpdate(() => {
          this.lift.update();
        })
        .onComplete(() => {
          this.currentFloor = floor;
          resolve();
        })
        .start();
    });
  }

  addPersonToFloor(floor: number, targetFloor: number) {
    const currentFloor = this.floors[floor - 1];
    const person = new Person({
      currentFloor: floor,
      targetFloor,
      width: this.liftConfig.placeForPerson,
    });

    person.x = currentFloor.width + currentFloor.x - person.width;
    person.y = currentFloor.y;

    this.addChild(person);

    return person;
  }

  private movePerson(person: Person, targetX: number): Promise<void> {
    const distance = Math.abs(targetX - person.x);
    const speed = 300;
    const duration = (distance / speed) * 1000;

    return new Promise((resolve) => {
      new Tween(person, tweenGroup)
        .to({ x: targetX }, duration)
        .easing(Easing.Linear.None)
        .onComplete(() => {
          resolve();
        })
        .start();
    });
  }

  async movePersonToQueue(person: Person) {
    const queue = this.floorQueues.get(person.currentFloor);
    if (!queue) return;

    const floor = this.floors[person.currentFloor - 1];
    const queuePosition = queue.length;
    const targetX = floor.x + queuePosition * this.liftConfig.placeForPerson;

    queue.push(person);

    await this.movePerson(person, targetX);

    this.liftEvents.callLift(person.currentFloor);
  }

  async loadPersonToLift(person: Person, positionInLift: number) {
    const floorNum = person.currentFloor;
    const queue = this.floorQueues.get(floorNum);

    if (queue) {
      const index = queue.indexOf(person);
      if (index > -1) {
        queue.splice(index, 1);
      }
    }

    const targetX = positionInLift * this.liftConfig.placeForPerson;

    await this.movePerson(person, this.lift.x + targetX);

    this.removeChild(person);
    this.lift.addChild(person);
    person.x = targetX + this.liftFrameW / 2;
    person.y = this.lift.pivot.y;
  }

  updateQueuePositions(floorNum: number) {
    const queue = this.floorQueues.get(floorNum);
    if (!queue) return;

    const floor = this.floors[floorNum - 1];
    queue.forEach((person, index) => {
      const targetX = floor.x + index * this.liftConfig.placeForPerson;
      this.movePerson(person, targetX);
    });
  }

  async unloadPersonFromLift(person: Person) {
    const floor = this.floors[person.targetFloor - 1];

    const positionInBuilding = this.lift.x + person.x;

    this.lift.removeChild(person);
    this.addChild(person);

    person.x = positionInBuilding;
    person.y = floor.y;

    const targetX = floor.x + floor.width - person.width;

    await this.movePerson(person, targetX);

    person.destroy();
  }

  async updateLiftPositions() {
    const persons = this.getPersonsInLift();
    const movePromises = persons.map((person, index) => {
      const targetX = index * this.liftConfig.placeForPerson + this.liftFrameW / 2;

      if (person.x === targetX) return Promise.resolve();

      return this.movePerson(person, targetX);
    });

    await Promise.all(movePromises);
  }

  getCurrentLiftFloor() {
    return this.currentFloor;
  }

  getQueueAtFloor(floor: number) {
    return this.floorQueues.get(floor) || [];
  }

  getPersonsInLift(): Person[] {
    return this.lift.children.filter((child) => child instanceof Person) as Person[];
  }

  getLiftCapacity(): number {
    return this.liftConfig.capacity;
  }

  destroy() {
    this.spawnTimeouts.forEach((timeoutId) => clearTimeout(timeoutId));
    this.spawnTimeouts = [];
    this.floorQueues.clear();
    tweenGroup.removeAll();
    super.destroy({ children: true });
  }
}
