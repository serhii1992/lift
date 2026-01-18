import { Container } from "pixi.js";
import { initController } from "./controller";

type PersonPropsType = {};

export class Person extends Container {
  constructor(props: PersonPropsType) {
    super();
    initController(this);
  }
}
