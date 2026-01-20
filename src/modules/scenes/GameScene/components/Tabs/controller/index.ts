import { Tabs } from "..";

export const initController = (view: Tabs) => {
  for (let i = 0; i < view.getTabsCount(); i++) {
    const tab = view.getTabAt(i);
    if (tab) {
      tab.on("pointerdown", () => {
        view.selectTab(i);
      });
    }
  }
};
