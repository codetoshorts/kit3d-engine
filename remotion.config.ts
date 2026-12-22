// Settings for `npx remotion studio` / `npx remotion render`. render.mjs passes the same ones itself.
import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setChromiumOpenGlRenderer("angle");
Config.setConcurrency(4);
if (process.env.CHROME) Config.setBrowserExecutable(process.env.CHROME);
