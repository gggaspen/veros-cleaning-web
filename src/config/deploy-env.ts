// Which site this build is for (ADR-0011). Values and default: scripts/lib/deploy-env.mjs.
import { DEPLOY_ENV } from "astro:env/server";

/** Set but empty is a mistake: it counts as production too. */
export const deployEnv = DEPLOY_ENV || "production";

export const isProduction = deployEnv === "production";
