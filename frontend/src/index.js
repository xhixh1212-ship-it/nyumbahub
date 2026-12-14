import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "react-query";
import { store } from "./store";
import App from "./App";

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 30000, retry: 1 } } });
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <QueryClientProvider client={qc}>
      <App />
    </QueryClientProvider>
  </Provider>
);
