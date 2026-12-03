/**
 * Two dependencies bring different versions of Android's WorkManager
 * (react-native-android-widget uses work-runtime 2.8.1; Glance, via
 * expo-widgets, brings work-runtime-ktx 2.7.1). From 2.8 the ktx classes live
 * in work-runtime itself, so mixed versions duplicate classes and the build
 * fails. Pinning both to the same version fixes it.
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const VERSION = '2.8.1';
const MARKER = '// abide: pin WorkManager';

module.exports = function withWorkManagerVersion(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (!cfg.modResults.contents.includes(MARKER)) {
      cfg.modResults.contents += `
${MARKER}
configurations.all {
  resolutionStrategy {
    force 'androidx.work:work-runtime:${VERSION}'
    force 'androidx.work:work-runtime-ktx:${VERSION}'
  }
}
`;
    }
    return cfg;
  });
};
