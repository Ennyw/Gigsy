// Lets plain Node run the app's TypeScript modules in tests: resolves
// extensionless imports to .ts and allows importing .json without attributes.
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && !/\.[cm]?[jt]sx?$|\.json$/.test(specifier)) {
      try {
        return next(`${specifier}.ts`, context);
      } catch {}
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.endsWith('.json')) {
      return next(url, { ...context, importAttributes: { ...context.importAttributes, type: 'json' } });
    }
    return next(url, context);
  },
});
