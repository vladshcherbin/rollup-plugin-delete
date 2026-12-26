import { defineConfig } from 'tsdown'

export default defineConfig({
  dts: {
    generator: 'tsgo'
  },
  exports: true,
  inputOptions: {
    experimental: {
      attachDebugInfo: 'none'
    }
  }
})
