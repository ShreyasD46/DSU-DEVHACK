import type { GlobeMethods } from "react-globe.gl";

declare module "react-globe.gl" {
  interface GlobeMethods {
    controls: () => any;
  }
}
