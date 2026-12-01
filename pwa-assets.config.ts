import {
  AllAppleDeviceNames,
  createAppleSplashScreens,
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config'

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    apple: { sizes: [180], padding: 0 },
    maskable: { sizes: [512], padding: 0.3, resizeOptions: { background: '#1685F8' } },
    appleSplashScreens: createAppleSplashScreens(
      {
        padding: 0.35,
        resizeOptions: { background: '#F5F6F8', fit: 'contain' },
        darkResizeOptions: { background: '#000000', fit: 'contain' },
        linkMediaOptions: { log: false, addMediaScreen: true, xhtml: false },
      },
      AllAppleDeviceNames.filter((n) => n.startsWith('iPhone')),
    ),
  },
  images: ['public/logo.svg'],
})
