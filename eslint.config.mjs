import coreWebVitals from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

/**
 * ESLint flat config.
 *
 * `eslint-config-next` v16 ships native flat configs, so they are imported
 * directly. Routing them through `@eslint/eslintrc`'s `FlatCompat` — the older
 * pattern — throws "Converting circular structure to JSON" against this
 * version, because the config it returns is already flat.
 */
const eslintConfig = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      'next-env.d.ts',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  ...coreWebVitals,
  ...typescript,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          // Destructuring to drop a key (`const { a: _a, ...rest } = obj`) is
          // an intentional pattern in this codebase, not dead code.
          ignoreRestSiblings: true,
        },
      ],
    },
  },
]

export default eslintConfig
