import { Container, Graphics } from "pixi.js";
import { initController } from "./controller";

type LiftPropsType = {
  w: number;
  h: number;
  frameW: number;
  color?: number;
};

export class Lift extends Container {
  constructor(props: LiftPropsType) {
    super();
    initController(this);

    const { w, h, frameW, color = 0x00bfff } = props;

    const cage = new Graphics();
    cage.moveTo(0, 0);
    cage.lineTo(0, h);
    cage.lineTo(w, h);
    cage.moveTo(w, 0);
    cage.lineTo(w, h * 0.2);
    cage.moveTo(0, 0);
    cage.lineTo(w, 0);
    cage.stroke({ width: frameW, color, join: "miter", cap: "square" });

    this.pivot.set(0, h - frameW / 2);

    this.addChild(cage);
  }
}
