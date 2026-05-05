# Clerk Authentication Setup

This TODO App Client now uses Clerk for authentication. Follow these steps to set up Clerk:

## 1. Create a Clerk Account

1. Go to [https://clerk.com](https://clerk.com)
2. Sign up for a free account
3. Create a new application

## 2. Get Your Publishable Key

1. In your Clerk dashboard, go to the **API Keys** section
2. Copy your **Publishable Key**
3. Create a `.env.local` file in the project root (or copy from `.env.local.example`)
4. Add the key to the file:
   ```
   VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
   ```

## 3. Configure Your Application

1. In the Clerk dashboard, go to **Applications** > **Settings**
2. Under **URLs**, configure:
   - **Allowed redirect URLs**: `http://localhost:5173` (or your dev URL)
   - **Allowed sign-out redirect URLs**: `http://localhost:5173`

## 4. Backend Integration (Flask)

Your Flask backend needs to verify Clerk tokens. Update your Flask app to:

1. Install the Clerk JWT library:
   ```bash
   pip install clerk-backend-api
   ```

2. Configure CORS to allow your frontend origin:
   ```python
   from flask_cors import CORS
   CORS(app)
   ```

3. Add middleware to verify Clerk tokens:
   ```python
   from clerk_backend_api import Clerk
   
   clerk = Clerk(api_key=os.getenv('CLERK_SECRET_KEY'))
   
   @app.before_request
   def verify_token():
       auth_header = request.headers.get('Authorization')
       if not auth_header:
           return {'error': 'Missing authorization header'}, 401
       
       try:
           token = auth_header.split(' ')[1]
           claims = clerk.verify_token(token)
           request.user_id = claims.sub
       except Exception as e:
           return {'error': 'Invalid token'}, 401
   ```

4. Set the `CLERK_SECRET_KEY` environment variable in your Flask app

## 5. Run Your Application

```bash
npm run dev
```

The app will now require authentication. Only signed-in users can create, read, update, and delete TODOs.

## Features Added

- ✅ User authentication with Clerk
- ✅ Protected routes (redirects to sign-in if not authenticated)
- ✅ User profile display in header
- ✅ Logout button via UserButton
- ✅ Bearer token sent with all API requests
- ✅ Sign-in/Sign-up forms provided by Clerk

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_CLERK_PUBLISHABLE_KEY` | ✅ Yes | Your Clerk publishable key |
| `VITE_API_BASE` | ❌ No | Flask API base URL (default: `http://127.0.0.1:5000`) |

For more information, visit the [Clerk Documentation](https://clerk.com/docs).
