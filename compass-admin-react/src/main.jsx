import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
import { StoreProvider } from './store/store';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <StoreProvider>
    <App />
  </StoreProvider>
);
