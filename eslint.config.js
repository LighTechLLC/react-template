import antfu from "@antfu/eslint-config";

export default antfu({
  type: "app",
  stylistic: {
    indent: 2,
    quotes: "double",
    semi: true,
    jsx: true,
    overrides: {
      "antfu/top-level-function": "off",
    },
  },
  typescript: true,
  react: true,
  ignores: [
    "dist",
    "node_modules",
    "spec/**",
    "src/gen/**",
    "**/routeTree.gen.ts",
    "README.md",
  ],
  rules: {
    "no-console": "off",
    "no-array-constructor": "off",
    "eslint-comments/no-unlimited-disable": "off",
    "antfu/if-newline": "off",
    "style/operator-linebreak": "off",
    "style/brace-style": "off",
    "style/jsx-wrap-multilines": "off",
    "style/multiline-ternary": "off",
    "style/arrow-parens": "off",
    "style/indent-binary-ops": "off",
    "style/indent": "off",
    "style/comma-dangle": "off",
    "style/quote-props": "off",
  },
});
