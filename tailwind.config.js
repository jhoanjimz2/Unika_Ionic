/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
    "./src/**/*.{component,directive,pipe}.ts"
  ],
  theme: {
    extend: {
      colors: {
        vinotinto: 'var(--color-vinotinto)',
        negro: 'var(--color-negro)',
        blanco: 'var(--color-blanco)',
        verde: 'var(--color-verde)',
        rojo: 'var(--color-rojo)',
        gris: 'var(--color-gris)',
        grisClaro: 'var(--color-grisClaro)',
        grisOscuro: 'var(--color-grisOscuro)',
      }
    },
  },
  plugins: [],
}
