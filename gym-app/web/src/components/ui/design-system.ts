import { defineConfig, createSystem, defaultConfig } from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      breakpoints: {
        sm: { value: "30em" }, // 480px
        md: { value: "48em" }, // 768px
        lg: { value: "62em" }, // 992px
        xl: { value: "80em" }, // 1280px
        "2xl": { value: "96em" }, // 1536px
      },
      colors: {
        brand: {
          50: { value: "#f0f5ff" },
          500: { value: "#3182ce" },
        },
      },
      fontSizes: {
        md: { value: "1rem" },
        lg: { value: "1.25rem" },
      },
    },
    semanticTokens: {
      colors: {
        primary: { value: "{colors.brand.500}" },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
