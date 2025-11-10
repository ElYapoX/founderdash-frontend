/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}", // Escaneará todos tus archivos de Vue/JS
  ],
  darkMode: "class", // Habilita el modo oscuro basado en clases
  theme: {
    extend: {
      colors: {
        "primary": "#4A47A3",
        "secondary": "#1ABC9C",
        "background-light": "#F4F7F6",
        "background-dark": "#101c22",
        "text-light": "#34495E",
        "text-dark": "#F4F7F6"
      },
      fontFamily: {
        "display": ["Manrope", "sans-serif"]
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.75rem",
        "xl": "1rem",
        "full": "9999px"
      },
    },
  },
  plugins: [],
}

