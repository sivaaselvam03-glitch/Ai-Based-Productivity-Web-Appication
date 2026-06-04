import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      ".next/**",
      "client/**",
      "node_modules/**",
      "next-env.d.ts",
      "server/**"
    ]
  }
];

export default eslintConfig;
