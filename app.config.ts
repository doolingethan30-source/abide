import type { ExpoConfig } from 'expo/config';

/**
 * Abide app configuration.
 *
 * BEFORE YOUR FIRST STORE UPLOAD, confirm the bundle identifier / package
 * name below. They can never be changed once an app is published.
 * See docs/STORE_SUBMISSION.md.
 */
const IDENTIFIER = process.env.APP_IDENTIFIER ?? 'com.eloraconsulting.abide';
const IS_DEV = process.env.APP_VARIANT === 'development';

const config: ExpoConfig = {
  name: IS_DEV ? 'Abide (Dev)' : 'Abide',
  slug: 'abide',
  scheme: 'abide',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#F7F3EF',
  primaryColor: '#A9BCA3',
  description: 'A Christ-centred period and cycle tracker for women.',
  runtimeVersion: { policy: 'appVersion' },
  // Instant updates: text, content and price-copy fixes ship without a new
  // store build (native changes still need a build). See docs/UPDATES.md.
  updates: {
    url: `https://u.expo.dev/${process.env.EAS_PROJECT_ID ?? '663e55c5-a37c-4f9f-a0ea-784492946e71'}`,
    checkAutomatically: 'ON_LOAD',
    fallbackToCacheTimeout: 0,
  },
  ios: {
    bundleIdentifier: IS_DEV ? `${IDENTIFIER}.dev` : IDENTIFIER,
    buildNumber: '1',
    supportsTablet: false,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      NSFaceIDUsageDescription: 'Abide uses Face ID to unlock your private journal and cycle data.',
    },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [
        {
          NSPrivacyCollectedDataType: 'NSPrivacyCollectedDataTypeHealth',
          NSPrivacyCollectedDataTypeLinked: true,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: ['NSPrivacyCollectedDataTypePurposeAppFunctionality'],
        },
        {
          NSPrivacyCollectedDataType: 'NSPrivacyCollectedDataTypeEmailAddress',
          NSPrivacyCollectedDataTypeLinked: true,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: ['NSPrivacyCollectedDataTypePurposeAppFunctionality'],
        },
        {
          NSPrivacyCollectedDataType: 'NSPrivacyCollectedDataTypeOtherUserContent',
          NSPrivacyCollectedDataTypeLinked: true,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: ['NSPrivacyCollectedDataTypePurposeAppFunctionality'],
        },
        {
          NSPrivacyCollectedDataType: 'NSPrivacyCollectedDataTypeCrashData',
          NSPrivacyCollectedDataTypeLinked: false,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: ['NSPrivacyCollectedDataTypePurposeAppFunctionality'],
        },
        {
          NSPrivacyCollectedDataType: 'NSPrivacyCollectedDataTypePurchaseHistory',
          NSPrivacyCollectedDataTypeLinked: true,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: ['NSPrivacyCollectedDataTypePurposeAppFunctionality'],
        },
      ],
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
      ],
    },
  },
  android: {
    package: IS_DEV ? `${IDENTIFIER}.dev` : IDENTIFIER,
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: '#F7F3EF',
    },
    // Keep sensitive app data out of device/cloud backups.
    allowBackup: false,
    // Abide needs none of these; some libraries add them by default.
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
    ],
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-font',
    [
      'expo-local-authentication',
      { faceIDPermission: 'Abide uses Face ID to unlock your private journal and cycle data.' },
    ],
    [
      'expo-notifications',
      { color: '#A9BCA3', icon: './assets/images/notification-icon.png' },
    ],
    './plugins/withWorkManagerVersion',
    // Crash reporting; source maps upload only once SENTRY_AUTH_TOKEN is set in EAS.
    '@sentry/react-native',
    // Home-screen widget (verse of the day) for iPhone. Android uses the next plugin.
    [
      'expo-widgets',
      {
        widgets: [
          {
            name: 'VerseOfTheDay',
            displayName: 'Verse of the day',
            description: 'Today’s verse from Abide.',
            ios: { supportedFamilies: ['systemSmall', 'systemMedium', 'accessoryRectangular'] },
            android: null,
          },
        ],
      },
    ],
    [
      'react-native-android-widget',
      {
        fonts: ['./assets/fonts/DMSerifDisplay_400Regular_Italic.ttf', './assets/fonts/Outfit_500Medium.ttf'],
        widgets: [
          {
            name: 'VerseOfTheDay',
            label: 'Abide · Verse of the day',
            description: 'Today’s verse from Abide.',
            minWidth: '250dp',
            minHeight: '110dp',
            targetCellWidth: 4,
            targetCellHeight: 2,
            previewImage: './assets/widget-preview/verse.png',
            // Refresh hourly so the verse changes soon after midnight.
            updatePeriodMillis: 3600000,
          },
        ],
      },
    ],
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: '#F7F3EF',
      },
    ],
  ],
  // The React Compiler memoises components automatically, so screens re-render less.
  experiments: { typedRoutes: true, reactCompiler: true },
  extra: {
    eas: { projectId: process.env.EAS_PROJECT_ID ?? '663e55c5-a37c-4f9f-a0ea-784492946e71' },
    privacyPolicyUrl: process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL,
    termsUrl: process.env.EXPO_PUBLIC_TERMS_URL,
  },
  owner: process.env.EXPO_OWNER ?? 'ewdmarketingteam',
};

export default config;
