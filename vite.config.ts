import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // 使用相对路径，确保部署到 GitHub Pages 子路径（/<repo>/）与自定义域名均可正常加载静态资源
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});
