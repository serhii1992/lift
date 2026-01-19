import { Container, Graphics } from "pixi.js";
import { Tween, Easing } from "@tweenjs/tween.js";
import { tweenGroup } from "../../../../tween";
import { initController } from "./controller";
import { GameManager } from "../../../../manager";
import { Floor } from "../Floor";
import { Lift } from "../Lift";
import { Person } from "../Person";
import { LiftEvents } from "../../../../manager/GameEmitter/modules/LiftEvents";

type FloorConfigType = {
  w: number;
  h: number;
  count: number; // min 4, max 10
};

type LiftConfigType = {
  capacity: number; // min 2, max 4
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
  count: 4,
};

const DEFAULT_LIFT_CONFIG: LiftConfigType = {
  capacity: 2,
  placeForPerson: 30,
};

export class Building extends Container {
  private floorConfig: FloorConfigType;
  private liftConfig: LiftConfigType;
  private manager: GameManager;

  private lift!: Lift;

  private floors!: Floor[];
  private floorQueues: Map<number, Person[]> = new Map();

  private buildingWallW = 10;
  private buildingH = 0;
  private currentFloor = 1;

  private liftEvents!: LiftEvents;

  constructor(props: BuildingPropsType) {
    super();

    this.manager = props.manager;
    initController(this, this.manager);
    this.liftEvents = this.manager.emitter.events.liftEvents;

    this.floorConfig = { ...DEFAULT_FLOOR_CONFIG, ...props.floorConfig };
    this.liftConfig = { ...DEFAULT_LIFT_CONFIG, ...props.liftConfig };

    const liftW = this.liftConfig.capacity * this.liftConfig.placeForPerson;
    const bW = this.floorConfig.w + liftW;
    this.buildingH = this.floorConfig.h * this.floorConfig.count;

    const gap = 4;
    const liftFrameW = 5;
    const liftH = 50;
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
      w: liftW - liftFrameW,
      h: liftH,
      frameW: liftFrameW,
      buildingH: this.buildingH,
    });
    this.lift.x = this.buildingWallW + liftFrameW / 2;
    this.setFloor(1);

    const liftMask = new Graphics()
      .rect(this.buildingWallW, this.buildingWallW, liftW, this.buildingH + liftFrameW)
      .fill(0xffffdd);

    this.addChild(buildingBorder, building, basement, ...this.floors, liftMask, this.lift);
    this.lift.mask = liftMask;

    setTimeout(() => {
      const person = this.addPersonToFloor(2, 4);
      this.movePersonToQueue(person);
    }, 1000);
  }

  setFloor(floor: number) {
    const targetY = this.floors[floor - 1].y;
    this.lift.liftPosition = targetY;
    this.lift.update();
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

  addPersonToFloor(currentFloor: number, targetFloor: number) {
    const floor = this.floors[currentFloor - 1];
    const person = new Person({ currentFloor, targetFloor, width: this.liftConfig.placeForPerson });

    person.x = floor.width + floor.x - person.width;
    person.y = floor.y;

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

  async loadPersonToLift(person: Person) {
    const queue = this.floorQueues.get(person.currentFloor);
    if (queue) {
      const index = queue.indexOf(person);
      if (index > -1) {
        queue.splice(index, 1);
      }
    }

    const positionInLift = this.lift.children.length - 2;
    const targetX = positionInLift * this.liftConfig.placeForPerson;

    await this.movePerson(person, this.lift.x + targetX);

    const liftFrameW = 5;
    this.removeChild(person);
    this.lift.addChild(person);
    person.x = targetX + liftFrameW / 2;
    person.y = this.lift.pivot.y;
  }

  async unloadPersonFromLift(person: Person) {
    const floor = this.floors[person.targetFloor - 1];

    this.lift.removeChild(person);
    this.addChild(person);
    person.x = this.lift.x;
    person.y = floor.y;

    const targetX = floor.x + floor.width - person.width;

    await this.movePerson(person, targetX);

    person.destroy();
  }

  getCurrentFloor() {
    return this.currentFloor;
  }

  getQueueAtFloor(floor: number) {
    return this.floorQueues.get(floor) || [];
  }

  getPersonsInLift(): Person[] {
    return this.lift.children.filter((child) => child instanceof Person) as Person[];
  }
}
