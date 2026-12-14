import { defineConfig } from 'allure';

export default defineConfig({
  name: 'SF2 QA Automation Report',
  output: './allure-report',
  plugins: {
    awesome: {
      options: {
        reportLanguage: 'en',
        singleFile: false,
      },
    },
  },
});