import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ground: 'var(--ground)',
        surface: 'var(--surface)',
        ink: 'var(--ink)',
        soft: 'var(--soft)',
        line: 'var(--line)',
        taxi: 'var(--taxi)',
        go: 'var(--go)',
        stop: 'var(--stop)',
        rose: 'var(--rose)',
      },
    },
  },
};
export default config;
