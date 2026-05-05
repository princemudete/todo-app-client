import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider } from "@clerk/react";
import App from "./App";
import "./index.css";

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ?? "";

const rootElement = document.getElementById("root") as HTMLElement;

if (!clerkPublishableKey) {
  rootElement.innerHTML = `
    <div style="font-family: sans-serif; padding: 2rem; color: #b00020;">
      <h1>Clerk configuration missing</h1>
      <p>Please create a <code>.env.local</code> file and add <code>VITE_CLERK_PUBLISHABLE_KEY</code>.</p>
      <p>Copy the key from your Clerk dashboard and restart the dev server.</p>
    </div>
  `;
} else {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ClerkProvider publishableKey={clerkPublishableKey}>
        <App />
      </ClerkProvider>
    </React.StrictMode>
  );
}
