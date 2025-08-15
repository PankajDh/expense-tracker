import { useAuth0 } from '@auth0/auth0-react';

export function useAuth() {
  const {
    isAuthenticated,
    isLoading,
    error,
    user,
    loginWithRedirect,
    logout,
    getAccessTokenSilently,
  } = useAuth0();

  /** Call this in your API layer when you need a bearer token */
  async function getApiToken() {
    return getAccessTokenSilently({
      authorizationParams: {
        audience: (import.meta as any).env.VITE_AUTH0_AUDIENCE, // leave undefined if you didn’t set an API
      },
    });
  }

  return {
    isAuthenticated,
    isLoading,
    error,
    user,
    /** Opens Auth0 Universal Login */
    login: () => loginWithRedirect(),
    /** Clears session then sends user back to /login */
    logout: () =>
      logout({ logoutParams: { returnTo: `${window.location.origin}/login` } }),
    getApiToken,
  };
}
