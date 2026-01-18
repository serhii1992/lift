import { Container, Graphics } from "pixi.js";
import { initController } from "./controller";
import { Floor } from "../Floor";
import { Lift } from "../Lift";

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
};

const DEFAULT_FLOOR_CONFIG: FloorConfigType = {
  w: 800,
  h: 100,
  count: 4,
};

const DEFAULT_LIFT_CONFIG: LiftConfigType = {
  capacity: 2,
  placeForPerson: 70,
};

export class Building extends Container {
  private floorConfig: FloorConfigType;
  private liftConfig: LiftConfigType;

  private lift!: Lift;

  private floors!: Floor[];

  private buildingWallW = 10;
  private buildingH = 0;

  constructor(props: BuildingPropsType) {
    super();

    initController(this);

    this.floorConfig = { ...DEFAULT_FLOOR_CONFIG, ...props.floorConfig };
    this.liftConfig = { ...DEFAULT_LIFT_CONFIG, ...props.liftConfig };

    const liftW = this.liftConfig.capacity * this.liftConfig.placeForPerson;
    const bW = this.floorConfig.w + liftW;
    this.buildingH = this.floorConfig.h * this.floorConfig.count;

    const gap = 4;
    const liftFrameW = 5;
    const liftH = 70;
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
      const floor = new Floor({
        w: this.floorConfig.w - gap,
        h: this.floorConfig.h,
        level: i + 1,
        isLast,
      });
      floor.x = this.buildingWallW + liftW + gap;
      floor.y = this.buildingWallW + (this.floorConfig.count - i) * this.floorConfig.h;
      this.floors.push(floor);
    }

    // const liftStartPos = bH;

    this.lift = new Lift({
      w: liftW - liftFrameW,
      h: liftH,
      frameW: liftFrameW,
    });
    this.lift.x = this.buildingWallW + liftFrameW / 2;
    this.setFloor(1);

    this.addChild(buildingBorder, building, basement, ...this.floors, this.lift);
  }

  setFloor(level: number) {
    this.lift.y = this.floors[level - 1].y;
  }
}
