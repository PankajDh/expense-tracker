import React from "react";
// Just a spinner – Auth0Provider finishes everything invisibly here
export default function AuthCallback() {
  return (
    <div className="flex h-screen items-center justify-center">
      <span className="animate-spin text-2xl">⏳</span>
    </div>
  );
}
