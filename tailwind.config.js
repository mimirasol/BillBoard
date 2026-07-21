/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0A0A0B",
        cloud: "#FAFAF7",
        pink: {
          DEFAULT: "#FF2E93",
          soft: "#FF6FB5",
          deep: "#D6007E",
        },
        yolk: {
          DEFAULT: "#FFE500",
          soft: "#FFF27A",
          deep: "#E6CE00",
        },
      },
      fontFamily: {
        display: ['"Poppins"', "system-ui", "sans-serif"],
        body: ['"Poppins"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        pop: "6px 6px 0 0 #0A0A0B",
        popPink: "6px 6px 0 0 #FF2E93",
        popYolk: "6px 6px 0 0 #FFE500",
        soft: "0 20px 60px -20px rgba(0,0,0,0.35)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        floaty: {
          "0%,100%": { transform: "translateY(0) rotate(-2deg)" },
          "50%": { transform: "translateY(-12px) rotate(2deg)" },
        },
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(255,46,147,0.5)" },
          "100%": { boxShadow: "0 0 0 22px rgba(255,46,147,0)" },
        },
      },
      animation: {
        marquee: "marquee 22s linear infinite",
        floaty: "floaty 6s ease-in-out infinite",
        pulseRing: "pulseRing 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};
