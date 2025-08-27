module.exports = function (api) {
  api.cache(true);
  return {
    babelrc: false,
    babelrcRoots: ['.'],
    presets: ['babel-preset-expo'],
    plugins: [
      [require.resolve('nativewind/babel'), { /* options if needed */ }],
      require.resolve('react-native-reanimated/plugin'), // MUST be last
    ],
  };
};