import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-firebase-auth',
              test: /node_modules[\\/](@firebase[\\/]auth|firebase[\\/]auth)[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-firebase-firestore',
              test: /node_modules[\\/](@firebase[\\/]firestore|firebase[\\/]firestore)[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-firebase-core',
              test: /node_modules[\\/](@firebase|firebase)[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-pdf',
              test: /node_modules[\\/]pdfjs-dist[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-icons',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 20,
            },
            {
              name: 'data-flashcards',
              test: /src[\\/]data[\\/](allFlashcards|sem1Flashcards)\.ts/,
              priority: 15,
            },
            {
              name: 'data-aptitude',
              test: /src[\\/]data[\\/](aptitudeQuestions|evsMcqs|indianConstitutionMcqs|sem1Mocks)\.ts/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
});
