const { AndroidConfig, withAndroidManifest, withStringsXml } = require('expo/config-plugins');

// Associate only the Play-signed application with Restora's production login domain.
module.exports = function withRestoraCredentials(config) {
  const name = 'asset_statements';
  config = withAndroidManifest(config, mod => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    app['meta-data'] = [
      ...(app['meta-data'] || []).filter(entry => entry.$['android:name'] !== name),
      { $: { 'android:name': name, 'android:resource': '@string/' + name } },
    ];
    return mod;
  });
  return withStringsXml(config, mod => {
    const statements = JSON.stringify([
    { include: 'https://app.restora.live/.well-known/assetlinks.json' },
    { include: 'https://restora.live/.well-known/assetlinks.json' },
      ]);
    const resources = mod.modResults.resources;
    resources.string = [
      ...(resources.string || []).filter(entry => entry.$.name !== name),
      { $: { name, translatable: 'false' }, _: statements.replace(/"/g, '\\"') },
    ];
    return mod;
  });
};
