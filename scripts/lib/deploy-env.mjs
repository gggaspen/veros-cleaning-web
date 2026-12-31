// @ts-check
// DEPLOY_ENV: which site a build is for (ADR-0011). ci.yml and deploy.yml set it. Pages read it
// through src/config/deploy-env.ts.
import { envField } from "astro/config";

/**
 * Without the variable, only `astro dev` counts as development. Any build is a production one,
 * which hides the most. Not import.meta.env.DEV: a stray NODE_ENV turns it on in a build.
 * @param {string} command Astro's command: dev, build, preview or sync
 */
export function defaultDeployEnv(command) {
  return command === "dev" ? "development" : "production";
}

/** @returns {import("astro").AstroIntegration} */
export function deployEnv() {
  return {
    name: "deploy-env",
    hooks: {
      "astro:config:setup": ({ command, updateConfig }) => {
        updateConfig({
          env: {
            schema: {
              // A value that is not on the list stops the build.
              DEPLOY_ENV: envField.enum({
                context: "server",
                access: "public",
                values: ["development", "preview", "staging", "production"],
                default: defaultDeployEnv(command),
              }),
            },
          },
        });
      },
    },
  };
}
