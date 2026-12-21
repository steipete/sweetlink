import { sweetLinkEnv } from "../shared/src/env.js";
export { sweetLinkEnv };
export const sweetLinkDebug = sweetLinkEnv.debug;
export const sweetLinkCliTestMode = sweetLinkEnv.cliTestMode;
export const cliEnv = {
    caPath: sweetLinkEnv.cliCaPath,
    caRoot: sweetLinkEnv.cliCaRoot,
    chromePath: sweetLinkEnv.cliChromePath,
    devtoolsUrl: sweetLinkEnv.cliDevtoolsUrl,
    chromeProfilePath: sweetLinkEnv.cliChromeProfilePath,
    cookieDebug: sweetLinkEnv.cliCookieDebug,
};
//# sourceMappingURL=env.js.map