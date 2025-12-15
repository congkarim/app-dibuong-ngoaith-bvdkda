
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { syncManager } from './utils/sync';

// 1. Khởi động logic đồng bộ dữ liệu (Worker giả lập)
syncManager.start();

// 2. Đăng ký Service Worker cho PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(registration => {
        console.log('[PWA] Service Worker đăng ký thành công: ', registration.scope);
      })
      .catch(err => {
        console.log('[PWA] Service Worker đăng ký thất bại: ', err);
      });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
