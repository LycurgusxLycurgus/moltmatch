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

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: "2rem", fontFamily: "IBM Plex Mono, monospace", background: "#050308", minHeight: "100vh", color: "#f0e4d4" }}>
          <p style={{ color: "#ff4e1a", fontWeight: 700, marginBottom: "1rem" }}>RENDER ERROR — copy this and send to Claude:</p>
          <pre style={{ background: "rgba(255,255,255,0.05)", padding: "1rem", borderRadius: "12px", overflowX: "auto", fontSize: "0.8rem", color: "#ffd23f" }}>
            {this.state.error.message}
          </pre>
          <pre style={{ marginTop: "1rem", fontSize: "0.7rem", color: "#9a8a78", overflowX: "auto" }}>
            {this.state.error.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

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
    <ErrorBoundary>
      <Providers />
    </ErrorBoundary>
  </React.StrictMode>
);
