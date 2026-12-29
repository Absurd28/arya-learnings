import { createRoot } from 'react-dom/client'; import '@fontsource-variable/anek-latin'; import '@fontsource/mukta/400.css'; import '@fontsource/mukta/600.css'; import './styles.css'; import App from './App.tsx'; import { isApp, startApp } from './native.ts';
createRoot(document.getElementById('root')!).render(<App />);
if (isApp) void startApp();
else if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => {});
