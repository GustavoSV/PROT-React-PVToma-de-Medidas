import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001, // Cambia este número al puerto que desees
    host: true, // Opcional: permite conexiones externas
  }
})

// VISION COMPUTACIONAL - MODELO DE MACHINE LEARNING PARA DETECTAR EL USO DE LOS UNIFOMES DE PROTECCION
