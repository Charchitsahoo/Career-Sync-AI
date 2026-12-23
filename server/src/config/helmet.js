// Security headers. The API only returns JSON, so its responses may not load
// or run anything, or be shown inside another page.
const helmetOptions = {
  contentSecurityPolicy: {
    useDefaults: false,
    directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
  },
  referrerPolicy: { policy: 'no-referrer' },
};

export default helmetOptions;
