import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({ baseDirectory: __dirname });

const layerMessage =
  "Layer violation: ui -> patterns -> templates -> modules. Import only downward.";

const config = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/components/patterns/*", "@/modules/*", "@/app/*"],
              message: layerMessage,
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/components/patterns/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [{ group: ["@/modules/*", "@/app/*"], message: layerMessage }],
        },
      ],
    },
  },
  {
    files: ["src/modules/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [{ group: ["@/app/*"], message: layerMessage }],
        },
      ],
    },
  },
  {
    ignores: [".next/**", "out/**", "build/**", ".open-next/**", "next-env.d.ts"],
  },
];

export default config;
