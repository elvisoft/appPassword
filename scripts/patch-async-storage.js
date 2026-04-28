const fs = require('fs');
const path = require('path');

const buildGradlePath = path.join(
  __dirname,
  '..',
  'node_modules',
  '@react-native-async-storage',
  'async-storage',
  'android',
  'build.gradle'
);

if (fs.existsSync(buildGradlePath)) {
  let content = fs.readFileSync(buildGradlePath, 'utf8');
  // Remove the specific repositories block causing the FAIL_ON_PROJECT_REPOS error
  content = content.replace(/repositories\s*\{\s*mavenCentral\(\)\s*google\(\)\s*\}/g, '');
  fs.writeFileSync(buildGradlePath, content, 'utf8');
  console.log('Successfully patched async-storage build.gradle');
} else {
  console.log('async-storage build.gradle not found');
}
