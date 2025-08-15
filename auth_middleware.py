import os
from jose import jwt
import requests
from fastapi import HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from typing import Optional

security = HTTPBearer()

class Auth0Middleware(BaseHTTPMiddleware):
    def __init__(self, app, domain: str, audience: str):
        super().__init__(app)
        self.domain = domain
        self.audience = audience
        self.algorithms = ["RS256"]
        self.jwks_uri = f"https://{domain}/.well-known/jwks.json"
        self._jwks_cache = None
        
    def get_jwks(self):
        if self._jwks_cache is None:
            response = requests.get(self.jwks_uri)
            self._jwks_cache = response.json()
        return self._jwks_cache
    
    def get_rsa_key(self, token):
        jwks = self.get_jwks()
        try:
            unverified_header = jwt.get_unverified_header(token)
        except jwt.JWTError:
            raise HTTPException(status_code=401, detail="Invalid token header")
        
        # Check if 'kid' exists in the token header
        if "kid" not in unverified_header:
            raise HTTPException(status_code=401, detail="Token header missing 'kid' field")
            
        rsa_key = {}
        for key in jwks["keys"]:
            if key["kid"] == unverified_header["kid"]:
                rsa_key = {
                    "kty": key["kty"],
                    "kid": key["kid"],
                    "use": key["use"],
                    "n": key["n"],
                    "e": key["e"]
                }
                break
                
        if not rsa_key:
            raise HTTPException(status_code=401, detail="Unable to find appropriate key")
            
        return rsa_key
    
    def get_user_info(self, token: str):
        resp = requests.get( f"https://{self.domain}/userinfo", headers={"Authorization": f"Bearer {token}"})
        resp.raise_for_status()
        return resp.json() 
    
    def verify_token(self, token: str):
        try:
            rsa_key = self.get_rsa_key(token)
            payload = jwt.decode(
                token,
                rsa_key,
                algorithms=self.algorithms,
                audience=self.audience,
                issuer=f"https://{self.domain}/"
            )
            return payload
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token has expired")
        except jwt.JWTClaimsError:
            raise HTTPException(status_code=401, detail="Invalid claims")
        except jwt.JWTError:
            raise HTTPException(status_code=401, detail="Invalid token")
    
    async def dispatch(self, request: Request, call_next):
        # Skip auth for health check endpoints
        if request.url.path in ["/health", "/"]:
            return await call_next(request)
            
        # Extract token from Authorization header
        authorization = request.headers.get("Authorization")
        
        if not authorization:
            return JSONResponse(
                status_code=401,
                content={"detail": "Authorization header missing"}
            )
            
        try:
            scheme, token = authorization.split(" ")
            if scheme.lower() != "bearer":
                return JSONResponse(
                    status_code=401,
                    content={"detail": "Invalid authorization scheme"}
                )
        except ValueError:
            return JSONResponse(
                status_code=401,
                content={"detail": "Invalid authorization header format"}
            )
        
        try:
            self.verify_token(token)
            payload = self.get_user_info(token)
            # Add user info to request state
            request.state.user = payload
            request.state.user_email = payload.get("email", payload.get("sub"))
        except HTTPException as e:
            return JSONResponse(
                status_code=e.status_code,
                content={"detail": e.detail}
            )
        
        return await call_next(request)


def get_current_user_email(request: Request) -> str:
    """Extract email from the authenticated user"""
    if hasattr(request.state, 'user_email'):
        return request.state.user_email
    raise HTTPException(status_code=401, detail="User not authenticated")


def get_current_user(request: Request) -> dict:
    """Get the full user payload from the authenticated token"""
    if hasattr(request.state, 'user'):
        return request.state.user
    raise HTTPException(status_code=401, detail="User not authenticated")