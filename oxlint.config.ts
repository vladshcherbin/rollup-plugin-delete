import { node } from '@shcherbin/oxc-config'
import { defineConfig } from 'oxlint'

export default defineConfig({
  extends: [node],
  rules: {
    'no-console': 'off'
  }
})
