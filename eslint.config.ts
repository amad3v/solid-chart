import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { flatConfigs as importX } from 'eslint-plugin-import-x';
import solid from 'eslint-plugin-solid/configs/typescript';
import globals from 'globals';
import { configs as tseslint } from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['**/dist/', '**/*.tsbuildinfo']),

  js.configs.recommended,
  tseslint.strictTypeChecked,
  tseslint.stylisticTypeChecked,
  importX.recommended,
  importX.typescript,

  {
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['*.config.js', '*.config.ts'],
          defaultProject: 'tsconfig.node.json',
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      'import-x/resolver-next': [
        // The example's tsconfig maps the library to its source.
        createTypeScriptImportResolver({ project: ['tsconfig.json', 'example/tsconfig.app.json'] }),
      ],
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      // `() => register(...)` one-liners are clear enough without braces.
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      // Type imports go in their own `import type` statement.
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
      ],
      'import-x/no-duplicates': ['error', { 'prefer-inline': false }],
      'import-x/order': [
        'error',
        {
          groups: ['type', 'builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          pathGroups: [
            { pattern: '{solid-js,solid-js/**}', group: 'external', position: 'before' },
          ],
          pathGroupsExcludedImportTypes: ['type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'no-console': 'warn',
    },
  },

  // The library, its tests and the example run in the browser.
  {
    files: ['src/**/*.{ts,tsx}', 'test/**/*.{ts,tsx}', 'example/src/**/*.{ts,tsx}'],
    ...solid,
    languageOptions: { globals: globals.browser },
  },

  // Config files run in Node.
  {
    files: ['*.config.{js,ts}', 'example/*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
]);
