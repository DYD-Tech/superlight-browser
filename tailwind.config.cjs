const theme = {

      darkMode: "class",

      theme: {

        extend: {

          "colors": {

            "surface-container-highest": "#dae2fd",

            "inverse-on-surface": "#eef0ff",

            "primary-container": "#2563eb",

            "secondary-fixed": "#acedff",

            "background": "#faf8ff",

            "on-tertiary-fixed-variant": "#38485d",

            "on-error": "#ffffff",

            "surface-dim": "#d2d9f4",

            "outline": "#737686",

            "surface-container-high": "#e2e7ff",

            "on-primary": "#ffffff",

            "on-surface": "#131b2e",

            "secondary-fixed-dim": "#4cd7f6",

            "surface-container-lowest": "#ffffff",

            "secondary-container": "#57dffe",

            "inverse-primary": "#b4c5ff",

            "surface-variant": "#dae2fd",

            "tertiary-fixed": "#d3e4fe",

            "error-container": "#ffdad6",

            "surface-bright": "#faf8ff",

            "tertiary": "#46566c",

            "primary-fixed": "#dbe1ff",

            "on-primary-fixed-variant": "#003ea8",

            "inverse-surface": "#283044",

            "on-error-container": "#93000a",

            "outline-variant": "#c3c6d7",

            "tertiary-container": "#5e6e85",

            "on-background": "#131b2e",

            "primary-fixed-dim": "#b4c5ff",

            "surface-tint": "#0053db",

            "on-tertiary": "#ffffff",

            "on-secondary-fixed": "#001f26",

            "on-secondary-container": "#006172",

            "error": "#ba1a1a",

            "on-primary-container": "#eeefff",

            "on-tertiary-fixed": "#0b1c30",

            "on-secondary-fixed-variant": "#004e5c",

            "on-primary-fixed": "#00174b",

            "on-secondary": "#ffffff",

            "surface": "#ffffff",

            "surface-container": "#f8fafc",

            "surface-container-low": "#f1f5f9",

            "on-tertiary-container": "#e9f0ff",

            "on-surface-variant": "#475569",

            "secondary": "#0284c7",

            "tertiary-fixed-dim": "#b7c8e1",

            "primary": "#2563eb"

          },

          "borderRadius": {

            "DEFAULT": "1rem",

            "lg": "2rem",

            "xl": "3rem",

            "full": "9999px"

          },

          "spacing": {

            "margin-lg": "3rem",

            "gutter-sm": "1rem",

            "gutter-lg": "2rem",

            "space-xl": "2.5rem",

            "margin-sm": "1rem",

            "margin": "2rem",

            "gutter": "1.5rem",

            "space-md": "1rem",

            "space-lg": "1.5rem",

            "space-sm": "0.5rem",

            "space-xs": "0.25rem"

          },

          "fontFamily": {

            "headline-lg": ["Google Sans Flex", "Outfit", "sans-serif"],

            "label-md": ["Google Sans Flex", "Geist", "sans-serif"],

            "body-sm": ["Google Sans Flex", "Geist", "sans-serif"],

            "label-mono": ["Google Sans Flex", "Geist", "monospace"],

            "headline-lg-mobile": ["Google Sans Flex", "Outfit", "sans-serif"],

            "headline-sm": ["Google Sans Flex", "Outfit", "sans-serif"],

            "label-lg": ["Google Sans Flex", "Geist", "sans-serif"],

            "headline-md": ["Google Sans Flex", "Outfit", "sans-serif"],

            "headline-xl": ["Google Sans Flex", "Outfit", "sans-serif"],

            "body-md": ["Google Sans Flex", "Geist", "sans-serif"],

            "headline-xl-mobile": ["Google Sans Flex", "Outfit", "sans-serif"],

            "body-lg": ["Google Sans Flex", "Geist", "sans-serif"]

          },

          "fontSize": {

            "headline-lg": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.025em", "fontWeight": "600" }],

            "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.01em", "fontWeight": "500" }],

            "body-sm": ["13px", { "lineHeight": "18px", "letterSpacing": "0em", "fontWeight": "400" }],

            "label-mono": ["11px", { "lineHeight": "14px", "letterSpacing": "0.04em", "fontWeight": "500" }],

            "headline-lg-mobile": ["28px", { "lineHeight": "36px", "letterSpacing": "-0.02em", "fontWeight": "600" }],

            "headline-sm": ["18px", { "lineHeight": "26px", "letterSpacing": "-0.01em", "fontWeight": "600" }],

            "label-lg": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "500" }],

            "headline-md": ["24px", { "lineHeight": "32px", "letterSpacing": "-0.02em", "fontWeight": "600" }],

            "headline-xl": ["54px", { "lineHeight": "62px", "letterSpacing": "-0.03em", "fontWeight": "700" }],

            "body-md": ["15px", { "lineHeight": "24px", "letterSpacing": "-0.005em", "fontWeight": "400" }],

            "headline-xl-mobile": ["36px", { "lineHeight": "44px", "letterSpacing": "-0.02em", "fontWeight": "700" }],

            "body-lg": ["17px", { "lineHeight": "26px", "letterSpacing": "-0.01em", "fontWeight": "400" }]

          }

        }

      }

    }

module.exports = {
  ...theme,
  content: ['./src/**/*.html', './web/assets/**/*.html'],
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
};
