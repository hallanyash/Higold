/** @type {import('tailwindcss').Config} */
const navy = {
  50: "#f4f6fa",
  100: "#e8edf5",
  200: "#c9d5e6",
  300: "#a3b6d1",
  400: "#7190b5",
  500: "#4d6f9b",
  600: "#315483",
  700: "#1F3A6E",
  800: "#1a305b",
  900: "#162845",
};

const accent = {
  50: "#fef6ef",
  100: "#fdeadd",
  200: "#fbd3b6",
  300: "#f8bd8f",
  400: "#f5b485",
  500: "#F2B07A",
  600: "#d98f57",
  700: "#b56f3d",
  800: "#8f522a",
  900: "#6b3a1b",
};

const config = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./config/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy,
        brand: navy,
        accent,
        "brand-navy": navy[700],
        "brand-accent": accent[500],
        card: {
          border: "#E8E8E8",
          surface: "#F7F7F5",
          hover: "#D5DCE8",
          skeleton: "#EFEFEC",
          label: "#8F522A",
          meta: "#6B6B6B",
          price: "#222222",
        },
        whatsapp: {
          DEFAULT: "#1FA855",
          dark: "#178A45",
          solid: "#137A3D",
          hover: "#116B35",
          pressed: "#0E6030",
        },
        footer: "#F5F3EF",
        muted: "#65635F",
        showroom: {
          canvas: "#FBFAF7",
          line: "#E5E0D8",
        },
        nav: {
          text: "#6B6B6B",
          active: "#1F3A6E",
          border: "#E5E5E5",
          divider: "#DDDDDD",
        },
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
      maxWidth: {
        "8xl": "88rem",
      },
    },
  },
  plugins: [],
};

export default config;
