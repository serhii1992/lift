import { Container, Graphics, Text } from "pixi.js";
import { initController } from "./controller";

type RestartButtonPropsType = {
  onRestart?: () => void;
};

const BUTTON_WIDTH = 120;
const BUTTON_HEIGHT = 40;
const BUTTON_COLOR = 0xe74c3c;
const BUTTON_HOVER_COLOR = 0xc0392b;

export class RestartButton extends Container {
  private background: Graphics;
  private onRestart?: () => void;

  constructor(props: RestartButtonPropsType) {
    super();

    this.onRestart = props.onRestart;

    this.background = new Graphics();
    this.drawButton(BUTTON_COLOR);

    const label = new Text({
      text: "Restart",
      style: { fontSize: 18, fill: 0xffffff },
    });
    label.x = BUTTON_WIDTH / 2 - label.width / 2;
    label.y = BUTTON_HEIGHT / 2 - label.height / 2;

    this.addChild(this.background, label);

    this.eventMode = "static";
    this.cursor = "pointer";

    initController(this);
  }

  private drawButton(color: number) {
    this.background.clear();
    this.background.roundRect(0, 0, BUTTON_WIDTH, BUTTON_HEIGHT, 8).fill(color);
  }

  handleHover() {
    this.drawButton(BUTTON_HOVER_COLOR);
  }

  handleOut() {
    this.drawButton(BUTTON_COLOR);
  }

  handleClick() {
    this.onRestart?.();
  }
}
