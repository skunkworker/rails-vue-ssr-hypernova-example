import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// Restarts the server after each rebuild in watch mode (replaces nodemon).
function restartServer () {
  let server

  process.on('exit', () => server?.kill())

  return {
    name: 'restart-server',
    writeBundle () {
      if (!this.meta.watchMode) return

      server?.kill()
      server = spawn(process.execPath, ['dist/server.js'], { stdio: 'inherit' })
    }
  }
}

export default defineConfig({
  plugins: [vue(), restartServer()],
  resolve: {
    alias: {
      Components: fileURLToPath(new URL('../app/javascript/src/components', import.meta.url))
    },
    // The .vue files live outside this folder. Without this, their compiled
    // imports of 'vue' would not find this folder's node_modules.
    dedupe: ['vue']
  },
  build: {
    ssr: 'src/server.js'
  }
})
