import { Container, Graphics } from "pixi.js";
import { initController } from "./controller";

type LiftPropsType = {
  w: number;
  h: number;
  frameW: number;
  buildingH: number;
  color?: number;
};

export class Lift extends Container {
  public liftPosition: number = 0;

  constructor(props: LiftPropsType) {
    super();
    initController(this);

    const { w, h, frameW, buildingH, color = 0x00bfff } = props;

    const cage = new Graphics();
    cage.moveTo(0, 0);
    cage.lineTo(0, h);
    cage.lineTo(w, h);
    cage.moveTo(w, 0);
    cage.lineTo(w, h * 0.2);
    cage.moveTo(0, 0);
    cage.lineTo(w, 0);
    cage.stroke({ width: frameW, color, join: "miter", cap: "square" });

    // Трос ліфта - вертикальна лінія по центру
    const rope = new Graphics();
    rope.moveTo(w / 2, 0);
    rope.lineTo(w / 2, -buildingH);
    rope.stroke({ width: 2, color: 0x333333 });

    this.pivot.set(0, h - frameW / 2);

    this.addChild(rope, cage);
  }

  update() {
    this.y = this.liftPosition;
  }
}
