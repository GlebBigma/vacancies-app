import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier/flat'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/** Шари імпортуються лише згори вниз: app → pages → features → shared. */
function forbidImportsFrom(layers, message) {
  return {
    'no-restricted-imports': [
      'error',
      { patterns: [{ group: layers.map((layer) => `@/${layer}/*`), message }] },
    ],
  }
}

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      jsxA11y.flatConfigs.recommended,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['src/shared/**'],
    rules: forbidImportsFrom(
      ['features', 'pages', 'app'],
      'shared не знає про предметну область: імпорт з features, pages і app заборонений',
    ),
  },
  {
    files: ['src/features/**'],
    rules: forbidImportsFrom(
      ['pages', 'app'],
      'Фіча не залежить від сторінок і app: передайте потрібне через пропси',
    ),
  },
  // Вимикає правила, що конфліктують з Prettier, тому йде останнім
  prettier,
])
