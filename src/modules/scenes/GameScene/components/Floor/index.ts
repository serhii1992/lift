import { Container, Graphics, Text } from "pixi.js";
import { initController } from "./controller";

type FloorPropsType = {
  w: number;
  h: number;
  level: number;
  isLast?: boolean;
};

export class Floor extends Container {
  constructor(props: FloorPropsType) {
    super();
    initController(this);

    const { w, h, level } = props;
    const thickness = 10;

    const floor = new Graphics().rect(0, 0, w, thickness).fill(0x000000);
    this.addChild(floor);

    const label = new Text({
      text: `Floor ${level}`,
      style: { fontSize: 24, fill: 0x000000 },
    });
    label.x = w / 2 - label.width / 2;
    label.y = -h / 2;

    this.addChild(label);
  }
}
