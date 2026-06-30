/**
 * configure-signing.js
 *
 * Patches the Expo-generated android/app/build.gradle so the RELEASE build type
 * is signed with a real release keystore instead of the debug keystore.
 *
 * Signing material is read from environment variables at build time:
 *   ANDROID_KEYSTORE_PATH      (absolute path to the .p12 keystore)
 *   ANDROID_KEYSTORE_PASSWORD
 *   ANDROID_KEY_ALIAS
 *   ANDROID_KEY_PASSWORD
 *
 * Nothing secret is written into the repository.
 *
 * Run AFTER `expo prebuild` and BEFORE `gradlew ...Release`.
 */

const fs = require('fs');
const path = require('path');

const gradlePath = path.join(
  process.cwd(),
  'android',
  'app',
  'build.gradle'
);

if (!fs.existsSync(gradlePath)) {
  console.error('configure-signing: build.gradle not found at', gradlePath);
  console.error('Did you run `npx expo prebuild --platform android` first?');
  process.exit(1);
}

let gradle = fs.readFileSync(gradlePath, 'utf8');

if (gradle.includes('signingConfigs.release')) {
  console.log('configure-signing: release signing already configured. Skipping.');
  process.exit(0);
}

// 1) Point the RELEASE build type at signingConfigs.release.
//    (The debug build type keeps using signingConfigs.debug.)
const releaseBuildTypeRegex =
  /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?signingConfig\s+)signingConfigs\.debug/;

if (!releaseBuildTypeRegex.test(gradle)) {
  console.error(
    'configure-signing: could not find the release buildType signingConfig to patch.'
  );
  process.exit(1);
}
gradle = gradle.replace(releaseBuildTypeRegex, '$1signingConfigs.release');

// 2) Add a release signingConfig inside the signingConfigs block,
//    right after the debug signingConfig.
const releaseSigningBlock = `
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH") ?: "release.p12")
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            storeType "pkcs12"
        }`;

const signingConfigsRegex = /(signingConfigs\s*\{)/;
if (!signingConfigsRegex.test(gradle)) {
  console.error('configure-signing: could not find signingConfigs block.');
  process.exit(1);
}
gradle = gradle.replace(signingConfigsRegex, `$1${releaseSigningBlock}`);

fs.writeFileSync(gradlePath, gradle, 'utf8');
console.log('configure-signing: release signing configured successfully.');
