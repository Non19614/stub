// The live site still runs the first contract (M1). Everything that needs the
// second one asks here first, so the same code is right for both.

import deployment from "../deployment.json";

export const M2 = "m2" in deployment;
