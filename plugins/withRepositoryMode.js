const { withSettingsGradle } = require('expo/config-plugins');

module.exports = function withRepositoryMode(config) {
  return withSettingsGradle(config, (config) => {
    if (config.modResults.language === 'groovy') {
      if (!config.modResults.contents.includes('dependencyResolutionManagement')) {
        config.modResults.contents += `\n\ndependencyResolutionManagement {\n    repositoriesMode.set(RepositoriesMode.PREFER_SETTINGS)\n}\n`;
      }
    }
    return config;
  });
};
