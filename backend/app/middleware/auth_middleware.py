import os
import jwt
from functools import wraps
from flask import request, jsonify, g
import requests
from jwt.algorithms import RSAAlgorithm

def get_clerk_jwks():
    """Fetch the JWKS from Clerk."""
    issuer = os.getenv("CLERK_ISSUER")
    if not issuer:
        raise ValueError("CLERK_ISSUER environment variable not set")
    
    jwks_url = f"{issuer}/.well-known/jwks.json"
    response = requests.get(jwks_url)
    response.raise_for_status()
    return response.json()

def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return jsonify({"error": "Missing or invalid Authorization header"}), 401
        
        token = auth_header.split(" ")[1]
        
        try:
            # 1. Fetch JWKS
            jwks = get_clerk_jwks()
            
            # 2. Get the unverified header to extract the Key ID (kid)
            unverified_header = jwt.get_unverified_header(token)
            kid = unverified_header.get('kid')
            
            # 3. Find the matching public key in the JWKS
            public_key = None
            for key in jwks.get('keys', []):
                if key.get('kid') == kid:
                    public_key = RSAAlgorithm.from_jwk(key)
                    break
                    
            if not public_key:
                return jsonify({"error": "Public key not found in JWKS"}), 401
                
            # 4. Verify the token
            issuer = os.getenv("CLERK_ISSUER")
            decoded_token = jwt.decode(
                token,
                public_key,
                algorithms=["RS256"],
                issuer=issuer,
                options={"verify_aud": False}
            )
            
            # 5. Attach the Clerk user ID to the Flask global `g` object
            g.clerk_id = decoded_token.get("sub")
            
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired"}), 401
        except jwt.InvalidTokenError as e:
            return jsonify({"error": f"Invalid token: {str(e)}"}), 401
        except Exception as e:
            return jsonify({"error": f"Authentication error: {str(e)}"}), 500
            
        return f(*args, **kwargs)
        
    return decorated
