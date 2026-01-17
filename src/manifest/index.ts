import type { AssetsManifest } from "pixi.js";
import { BundlesNames } from "../types";

export const manifest: AssetsManifest = {
  bundles: [
    {
      name: BundlesNames.COMMON,
      assets: [
        {
          alias: "bunny",
          src: "/assets/bunny.png",
        },
      ],
    },
  ],
};
