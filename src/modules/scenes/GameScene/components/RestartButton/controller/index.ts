import { RestartButton } from "..";

export const initController = (view: RestartButton) => {
  view.on("pointerover", () => {
    view.handleHover();
  });

  view.on("pointerout", () => {
    view.handleOut();
  });

  view.on("pointerdown", () => {
    view.handleClick();
  });
};
