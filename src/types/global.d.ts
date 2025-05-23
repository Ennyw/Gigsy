interface Window {
  cardano?: {
    [key: string]: any;
    nami?: any;
    eternl?: any;
    flint?: any;
    lace?: any;
    vespr?: any;
  };
  Buffer: any;
  process: any;
}

declare module 'process/browser' {
  const processModule: any;
  export = processModule;
}

declare module 'process' {
  const processModule: any;
  export = processModule;
} 