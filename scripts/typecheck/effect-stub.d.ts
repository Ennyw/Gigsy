// TypeScript 4.9 (pinned by react-scripts) cannot parse the `effect` package's
// type files, and tsc skips checking our code when it meets syntax errors.
// tsconfig.check.json maps `effect` here so `npm run typecheck` checks src.
declare const anyExport: any;
export = anyExport;
