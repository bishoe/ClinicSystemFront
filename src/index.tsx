 
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { ApolloProvider } from '@apollo/client';
import { BrowserRouter } from 'react-router-dom';
import 'core-js';
import '@fortawesome/fontawesome-free/css/all.min.css';

 import client from './views/ApolloClient/apolloClient';
import App from './App';
 import { store } from '../src/store';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root container not found');
}

const root = createRoot(container);
root.render(
  <Provider  store={store}>
    <ApolloProvider client={client}>
 
         <App />
 
     </ApolloProvider>
  </Provider>
  //   <ApolloProvider client={client}>
  //   <BrowserRouter>
  //   <AuthProvider>
  //     <App />
  //     </AuthProvider>
  //   </BrowserRouter>
  // </ApolloProvider>
);

