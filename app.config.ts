import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Build variants. APP_VARIANT is set per EAS build profile (see eas.json) so
 * development, preview (staging) and production builds can be installed side
 * by side, each with its own name, bundle identifier and deep-link scheme.
 *
 * Supabase credentials are NOT selected here: each EAS environment
 * (development / preview / production) supplies its own
 * EXPO_PUBLIC_SUPABASE_* values.
 */
type Variant = 'development' | 'preview' | 'production';

// Store identifier. Confirm before the first store submission: it cannot be
// changed once an app is published.
const BASE_IDENTIFIER = 'com.yahyachammami.runtrack';

const VARIANTS: Record<
  Variant,
  { name: string; identifier: string; scheme: string }
> = {
  development: {
    name: 'RunTrack (Dev)',
    identifier: `${BASE_IDENTIFIER}.dev`,
    scheme: 'runtrack-dev',
  },
  preview: {
    name: 'RunTrack (Preview)',
    identifier: `${BASE_IDENTIFIER}.preview`,
    scheme: 'runtrack-preview',
  },
  production: {
    name: 'RunTrack',
    identifier: BASE_IDENTIFIER,
    scheme: 'runtrack',
  },
};

function resolveVariant(value: string | undefined): Variant {
  if (value === undefined || value === '') {
    return 'development';
  }
  if (
    value === 'development' ||
    value === 'preview' ||
    value === 'production'
  ) {
    return value;
  }
  throw new Error(
    `Unknown APP_VARIANT "${value}". Use development, preview or production.`,
  );
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const variant = VARIANTS[resolveVariant(process.env.APP_VARIANT)];

  return {
    ...config,
    name: variant.name,
    slug: 'runtrack',
    scheme: variant.scheme,
    ios: {
      ...config.ios,
      bundleIdentifier: variant.identifier,
    },
    android: {
      ...config.android,
      package: variant.identifier,
    },
  };
};
