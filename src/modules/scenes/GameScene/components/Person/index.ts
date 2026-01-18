import { Container, Graphics, Text } from "pixi.js";
import { initController } from "./controller";

type PersonPropsType = {
  currentFloor: number;
  targetFloor: number;
  width?: number;
};

export class Person extends Container {
  public currentFloor: number;
  public targetFloor: number;

  constructor(props: PersonPropsType) {
    super();
    initController(this);

    const { currentFloor, targetFloor, width = 30 } = props;
    const height = 30;

    this.currentFloor = currentFloor;
    this.targetFloor = targetFloor;

    const goingUp = targetFloor > currentFloor;
    const color = goingUp ? 0x0000ff : 0x00ff00;

    const box = new Graphics().rect(0, 0, width, height).stroke({ width: 3, color, alignment: 1 });

    const label = new Text({
      text: String(targetFloor),
      style: {
        fontSize: height * 0.6,
        fill: color,
        fontWeight: "bold",
      },
    });
    label.anchor.set(0.5);
    label.x = width / 2;
    label.y = height / 2;

    this.pivot.set(0, height);

    this.addChild(box, label);
  }
}
