import tailwindcss from '@tailwindcss/vite';
import { defineMain } from '@storybook/angular-vite/node';

export default defineMain({
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/angular-vite',
  // O Storybook usa Vite: o Tailwind entra pelo plugin oficial (o app web usa o PostCSS do Angular CLI).
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    return config;
  },
});
