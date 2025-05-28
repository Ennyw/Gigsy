// This file is used by react-app-rewired to customize the webpack configuration
// without ejecting from create-react-app

module.exports = function override(config, env) {
  // Configure polyfills for Lucid Evolution
  config.resolve.fallback = {
    crypto: require.resolve('crypto-browserify'),
    stream: require.resolve('stream-browserify'),
    assert: require.resolve('assert'),
    http: require.resolve('stream-http'),
    https: require.resolve('https-browserify'),
    os: require.resolve('os-browserify'),
    url: require.resolve('url'),
    buffer: require.resolve('buffer'),
    process: require.resolve('process/browser'),
    fs: false,
  };

  // Add buffer polyfill
  const webpack = require('webpack');
  config.plugins.push(
    new webpack.ProvidePlugin({
      process: 'process/browser',
      Buffer: ['buffer', 'Buffer'],
    })
  );

  // Add resolve for process/browser.js
  config.resolve.alias = {
    ...config.resolve.alias,
    'process/browser': 'process/browser.js'
  };

  // Add WASM support for Lucid Evolution
  // This enables webpack 5 to handle WebAssembly modules properly
  config.experiments = {
    ...config.experiments,
    asyncWebAssembly: true,
    syncWebAssembly: true,
  };

  // Add WASM module rules
  config.module.rules.push({
    test: /\.wasm$/,
    type: 'webassembly/async',
  });

  // Ensure WASM files are handled correctly
  config.resolve.extensions = [...(config.resolve.extensions || []), '.wasm'];

  return config;
}; 