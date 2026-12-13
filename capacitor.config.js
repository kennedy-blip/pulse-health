import { CapacitorConfig } from '@capacitor/cli'

const config = {
  appId: 'com.pulsehealth.app',
  appName: 'Pulse-Health',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: { allowMixedContent: false }
}

export default config