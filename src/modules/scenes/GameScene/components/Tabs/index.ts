import { Container, Graphics, Text } from "pixi.js";
import { initController } from "./controller";

type TabsPropsType = {
  values: number[];
  defaultValue?: number;
  onChange?: (value: number) => void;
};

const TAB_SIZE = 40;
const TAB_GAP = 8;
const ACTIVE_COLOR = 0x4a90d9;
const INACTIVE_COLOR = 0xcccccc;

export class Tabs extends Container {
  private tabContainers: Container[] = [];
  private tabBackgrounds: Graphics[] = [];
  private selectedIndex: number = 0;
  private values: number[];
  private onChange?: (value: number) => void;

  constructor(props: TabsPropsType) {
    super();

    this.values = props.values;
    this.onChange = props.onChange;

    const defaultIndex = props.defaultValue ? props.values.indexOf(props.defaultValue) : 0;
    this.selectedIndex = defaultIndex >= 0 ? defaultIndex : 0;

    this.createTabs();
    initController(this);
  }

  private createTabs() {
    this.values.forEach((value, index) => {
      const tabContainer = new Container();
      tabContainer.eventMode = "static";
      tabContainer.cursor = "pointer";

      const background = new Graphics();
      this.drawTab(background, index === this.selectedIndex);
      tabContainer.addChild(background);

      const label = new Text({
        text: String(value),
        style: { fontSize: 16, fill: 0x000000 },
      });
      label.x = TAB_SIZE / 2 - label.width / 2;
      label.y = TAB_SIZE / 2 - label.height / 2;
      tabContainer.addChild(label);

      tabContainer.x = index * (TAB_SIZE + TAB_GAP);
      this.tabContainers.push(tabContainer);
      this.tabBackgrounds.push(background);
      this.addChild(tabContainer);
    });
  }

  private drawTab(background: Graphics, isActive: boolean) {
    background.clear();
    background.rect(0, 0, TAB_SIZE, TAB_SIZE).fill(isActive ? ACTIVE_COLOR : INACTIVE_COLOR);
  }

  getTabAt(index: number): Container | undefined {
    return this.tabContainers[index];
  }

  getTabsCount(): number {
    return this.tabContainers.length;
  }

  selectTab(index: number) {
    if (index < 0 || index >= this.tabContainers.length) return;

    this.drawTab(this.tabBackgrounds[this.selectedIndex], false);
    this.selectedIndex = index;
    this.drawTab(this.tabBackgrounds[this.selectedIndex], true);

    this.onChange?.(this.values[index]);
  }

  getSelectedValue(): number {
    return this.values[this.selectedIndex];
  }
}
