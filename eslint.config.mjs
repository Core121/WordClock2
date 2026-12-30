// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import prettierConfig from 'eslint-config-prettier';
import angularModern from 'eslint-plugin-angular-modern';
import prettierPlugin from 'eslint-plugin-prettier';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    files: ['**/*.ts'],
    ignores: ['**/*.spec.ts', '**/*.specx.ts'],
    extends: [
      eslint.configs.recommended, // Recommended core rules
      ...tseslint.configs.recommended, // Recommended TypeScript rules
      ...tseslint.configs.stylistic, // TypeScript style rules
      ...angular.configs.tsRecommended, // Recommended Angular rules
      eslintPluginPrettierRecommended, // Recommended Prettier style rules
      angularModern.configs.recommended, // Modern (v22) Angular practices
    ],
    // IMPORTANT: Enables inline template linting. Inline component templates extracted & linted with same rules as external HTML templates
    processor: angular.processInlineTemplates,
    // Overrides taking priority over extended configs above
    rules: {
      'prettier/prettier': ['error'],
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    // Everything in config targets HTML files and inline templates
    files: ['**/*.html'],
    extends: [
      ...angular.configs.templateRecommended, // Recommended Angular template rules
      eslintPluginPrettierRecommended, // Recommended Prettier style rules
      angularModern.configs.recommended, // Modern (v22) Angular practices
    ],
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      'prettier/prettier': ['error', { parser: 'angular' }],
    },
  },
  prettierConfig
);
