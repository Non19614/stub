// The rules that find bugs, not the ones about taste: promises nobody waits for, values
// typed as "any", code that cannot run, and React hooks used wrongly.
import hooks from "eslint-plugin-react-hooks";
import ts from "typescript-eslint";

export default ts.config(
  { ignores: [".next/", "node_modules/", "contracts/", "spike/", "docs/", "next-env.d.ts", "eslint.config.js"] },
  ...ts.configs.recommendedTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      // node:test waits for its own tests.
      "@typescript-eslint/no-floating-promises": [
        "error",
        { allowForKnownSafeCalls: [{ from: "package", name: ["test", "describe", "it"], package: "node:test" }] },
      ],
      // Values are proven to be there by the line before, and the strict index check is on.
      "@typescript-eslint/no-non-null-assertion": "off",
      // Taste, or values from the network that are turned into text on purpose.
      "@typescript-eslint/no-base-to-string": "off",
      "@typescript-eslint/no-unsafe-enum-comparison": "off",
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
    },
  },
  {
    files: ["app/**/*.tsx", "app/use-*.ts"],
    plugins: { "react-hooks": hooks },
    rules: { "react-hooks/rules-of-hooks": "error", "react-hooks/exhaustive-deps": "error" },
  },
);
