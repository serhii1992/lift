import { Assets, Application } from "pixi.js";
import { manifest } from "../../manifest";
import { BundlesNames } from "../../types";
import { sleep } from "../../utils";

export type ProgressCallback = (progress: number) => void;

export class AssetsLoader {
  async load(app: Application, onProgress?: ProgressCallback) {
    await Assets.init({ manifest });

    await Assets.loadBundle(BundlesNames.COMMON, (progress) => {
      onProgress?.(progress);
    });

    await sleep(1000);

    return app;
  }

  async loadBundle(bundleName: string, onProgress?: ProgressCallback) {
    return await Assets.loadBundle(bundleName, (progress) => {
      onProgress?.(progress);
    });
  }
}
