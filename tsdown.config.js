import { defineConfig } from 'tsdown'

export default defineConfig({
  dts: {
    generator: 'tsrs'
  },
  exports: true,
  inputOptions: {
    experimental: {
      attachDebugInfo: 'none'
    }
  }
})
