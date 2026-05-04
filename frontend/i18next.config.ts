import type { I18nextToolkitConfig } from "i18next-cli";

const config: I18nextToolkitConfig = {
  locales: ["en", "el"],
  extract: {
    input: ["src/**/*.{ts,tsx}"],
    output: "src/locales/{{language}}/{{namespace}}.json",
    defaultNS: "translation",
    sort: true,
  },
};

export default config;
