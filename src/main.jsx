import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider, useAuth } from "@clerk/clerk-react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import App from "./App.jsx";
import "./styles.css";

const convexUrl = import.meta.env.VITE_CONVEX_URL;
const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const client = convexUrl ? new ConvexReactClient(convexUrl) : null;

function Providers() {
  if (!client) {
    return (
      <div style={{ padding: "2rem", color: "#f6ead8", fontFamily: "IBM Plex Mono, monospace" }}>
        Missing <code>VITE_CONVEX_URL</code>. Run <code>npm run convex:dev</code> first.
      </div>
    );
  }

  if (!clerkKey) {
    return (
      <ConvexProvider client={client}>
        <App authEnabled={false} />
      </ConvexProvider>
    );
  }

  return (
    <ClerkProvider publishableKey={clerkKey}>
      <ConvexProviderWithClerk client={client} useAuth={useAuth}>
        <App authEnabled />
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Providers />
  </React.StrictMode>
);
