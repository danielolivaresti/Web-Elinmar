// Al agregar clases nuevas en las páginas, ejecutar compilar-estilos.cmd
module.exports = {
  content: ['./*.html', './script.js'],
  theme: {
    extend: {
      colors: {
        elinmar: { navy: '#010a24', dark: '#03153d', blue: '#071e5c', accent: '#2563eb', light: '#38bdf8' }
      },
      fontFamily: { sans: ['Montserrat', 'sans-serif'] }
    }
  }
};
