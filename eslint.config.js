import globals from 'globals';

export default [
  {
    ignores: [
      'node_modules/**',
      'apps/**',
      'packages/**',
      'brag-output/**',
      'scratch/**',
      'staging/**',
      '.agents/**',
      '**/*.manual.cjs'
    ]
  },
  {
    files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'off'
    },
    rules: {
      'no-unused-vars': 'off',
      'no-undef': 'off'
    }
  }
];
