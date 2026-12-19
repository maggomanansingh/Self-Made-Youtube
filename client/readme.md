# Self-Made YouTube — Client-Side Development Guide

## 1. Project Overview

Self-Made YouTube is a YouTube-inspired video-sharing platform built with Node.js, Express.js, MongoDB, and Mongoose.

This document describes how to build its client-side application and connect it to the existing backend.

The frontend should provide a responsive and interactive experience where users can:

- Register and log in.
- Browse and watch videos.
- Upload and manage their videos.
- Create and manage their channel profiles.
- Subscribe to other channels.
- Like videos, comments, and tweets.
- Comment on videos.
- View watch history.
- Manage playlists.
- Access channel and user dashboards.

**Important:** Playlist and dashboard backend controllers are still under development. Their frontend integration should be completed after their API contracts are finalized.

---

# 2. Recommended Technology Stack

## Option A — React + Vite (Recommended)

React is recommended because this application contains multiple interactive components, authenticated pages, video players, dashboards, and reusable UI elements.

| Technology | Purpose |
|---|---|
| React | Component-based UI |
| Vite | Development server and build tool |
| React Router DOM | Client-side routing |
| Tailwind CSS | Responsive styling |
| Axios | Backend API communication |
| React Context API | Authentication and global state |
| TanStack Query | Server-state management (optional) |
| React Hook Form | Form management (optional) |
| Zod | Form validation (optional) |
| Lucide React | Icons |
| React Hot Toast | Notifications |
| Recharts | Dashboard charts (when dashboard API is ready) |

### Initial setup

```bash
npm create vite@latest client -- --template react
cd client
npm install
```

Install the required dependencies:

```bash
npm install react-router-dom axios lucide-react react-hot-toast
```

Install optional libraries:

```bash
npm install @tanstack/react-query react-hook-form zod @hookform/resolvers recharts
```

### Tailwind CSS setup

For a new project, use Tailwind CSS v4 with its Vite integration:

```bash
npm install tailwindcss @tailwindcss/vite
```

Configure `vite.config.js`:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ]
})
```

In `src/index.css`:

```css
@import "tailwindcss";
```

Import the stylesheet in `main.jsx`:

```jsx
import './index.css'
```

Start the development server:

```bash
npm run dev
```

---

## Option B — EJS + Tailwind CSS

EJS is an alternative if you prefer traditional server-rendered pages rather than a React single-page application.

Useful packages:

```bash
npm install ejs express-ejs-layouts axios
```

For styling, install and configure Tailwind CSS using its current CLI or build-tool integration.

Suggested structure:

```text
views/
├── layouts/
│   └── main.ejs
├── partials/
│   ├── navbar.ejs
│   ├── sidebar.ejs
│   └── footer.ejs
├── auth/
│   ├── login.ejs
│   └── register.ejs
├── videos/
│   ├── home.ejs
│   ├── watch.ejs
│   └── upload.ejs
├── channel/
│   └── profile.ejs
└── dashboard/
    └── index.ejs

public/
├── css/
├── js/
└── images/
```

EJS works well for server-rendered applications, but it requires additional server-side rendering configuration and careful integration with your existing API server.

**Do not combine the React and EJS implementations. Choose one frontend architecture.** The remaining instructions primarily follow the recommended React approach.

---

# 3. Recommended React Folder Structure

Build the frontend with a modular structure so that components, pages, API calls, and global state remain separate.

```text
client/
│
├── public/
│   ├── logo.svg
│   └── default-avatar.png
│
├── src/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Loader.jsx
│   │   │   └── ErrorMessage.jsx
│   │   │
│   │   ├── video/
│   │   │   ├── VideoCard.jsx
│   │   │   ├── VideoGrid.jsx
│   │   │   ├── VideoPlayer.jsx
│   │   │   └── VideoActions.jsx
│   │   │
│   │   ├── channel/
│   │   │   ├── ChannelHeader.jsx
│   │   │   └── SubscribeButton.jsx
│   │   │
│   │   ├── comments/
│   │   │   ├── CommentSection.jsx
│   │   │   └── CommentCard.jsx
│   │   │
│   │   └── forms/
│   │       ├── LoginForm.jsx
│   │       ├── RegisterForm.jsx
│   │       └── UploadVideoForm.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── WatchVideo.jsx
│   │   ├── Search.jsx
│   │   ├── Channel.jsx
│   │   ├── WatchHistory.jsx
│   │   ├── LikedVideos.jsx
│   │   ├── Tweets.jsx
│   │   ├── Subscriptions.jsx
│   │   ├── UploadVideo.jsx
│   │   ├── EditVideo.jsx
│   │   ├── Playlists.jsx
│   │   └── Dashboard.jsx
│   │
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── hooks/
│   │   └── useAuth.js
│   │
│   ├── services/
│   │   ├── api.js
│   │   ├── auth.service.js
│   │   ├── video.service.js
│   │   ├── comment.service.js
│   │   ├── like.service.js
│   │   ├── tweet.service.js
│   │   ├── subscription.service.js
│   │   ├── playlist.service.js
│   │   └── dashboard.service.js
│   │
│   ├── routes/
│   │   └── ProtectedRoute.jsx
│   │
│   ├── utils/
│   │   ├── formatDate.js
│   │   └── formatDuration.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .env
├── .env.example
├── package.json
└── vite.config.js
```

Create components only when they are reusable or help separate responsibilities. Avoid putting all API requests and UI logic inside `App.jsx`.

---

# 4. Frontend Development Flow

Build the frontend in the following order.

## Phase 1 — Application foundation

1. Initialize React using Vite.
2. Configure Tailwind CSS.
3. Configure React Router DOM.
4. Create the folder structure.
5. Configure Axios.
6. Create the global layout.
7. Build reusable Navbar, Sidebar, Loader, and ErrorMessage components.

Start with a consistent design system:

- Primary and secondary colors.
- Typography.
- Spacing.
- Border radius.
- Card shadows.
- Responsive breakpoints.

Suggested layout:

```text
┌──────────────────────────────────────────┐
│                 NAVBAR                   │
├──────────────┬───────────────────────────┤
│              │                           │
│   SIDEBAR    │       MAIN CONTENT        │
│              │                           │
│              │                           │
│              │                           │
└──────────────┴───────────────────────────┘
```

## Phase 2 — Authentication

Implement:

- Registration.
- Login.
- Logout.
- Current user retrieval.
- Profile update.
- Avatar update.
- Cover image update.
- Password change.

Authentication flow:

```text
        User opens application
                 |
                 v
       Fetch current user
                 |
          Is authenticated?
            /        \
          Yes         No
           |           |
           v           v
       Home page    Login page
                       |
                       v
                 Submit credentials
                       |
                       v
                  Backend login
                       |
                       v
                Store HTTP-only
                    cookies
                       |
                       v
                  Home page
```

Create `AuthContext.jsx` to maintain the current user's authentication state.

**Important authentication details:**

Your backend supports both:

- `httpOnly` access-token cookies.
- Bearer tokens in the Authorization header.

Prefer cookie-based authentication from the browser.

Configure Axios:

```js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true
})

export default api
```

Do not attempt to read `httpOnly` cookies using JavaScript. The browser sends them automatically when credentials are configured correctly.

Do not store access or refresh tokens in localStorage as the default authentication strategy.

Your backend currently uses `secure: false` for authentication cookies. Configure secure cookies appropriately before production deployment, and configure compatible SameSite and CORS settings for your deployment domains.

## Phase 3 — Home page and video browsing

Build:

- Video listing page.
- Search functionality.
- Video cards.
- Category/filter UI if needed.
- Loading states.
- Empty states.
- Pagination or infinite scrolling.

Each video card should display:

- Thumbnail.
- Video title.
- Channel name.
- Channel avatar.
- View count.
- Upload date.

Use the existing video listing API:

```http
GET /api/v1/videos
```

Supported query parameters documented in the backend include:

```text
page
limit
query
sortBy
sortType
userId
```

Example:

```js
const response = await api.get('/videos', {
  params: {
    page: 1,
    limit: 12,
    sortBy: 'createdAt',
    sortType: 'desc'
  }
})

const videos = response.data.data
```

Adjust response parsing if the backend response envelope changes.

## Phase 4 — Video watch page

Build the video viewing experience.

Recommended layout:

```text
┌─────────────────────────────────────────────┐
│                  NAVBAR                     │
├───────────────────────────────┬─────────────┤
│                               │             │
│          VIDEO PLAYER         │  SUGGESTED  │
│                               │   VIDEOS    │
│                               │             │
├───────────────────────────────┴─────────────┤
│                 VIDEO TITLE                 │
│                                             │
│      CHANNEL DETAILS      LIKE / SHARE      │
│                                             │
│                 DESCRIPTION                 │
│                                             │
│                 COMMENTS                    │
└─────────────────────────────────────────────┘
```

Implement:

1. Fetch video details by ID.
2. Render the video using the HTML5 video element.
3. Display channel information.
4. Implement like/unlike functionality.
5. Implement subscribe/unsubscribe functionality.
6. Load comments.
7. Add comments.
8. Add suggested videos.

The backend video endpoint is:

```http
GET /api/v1/videos/:videoId
```

The backend controller handles video retrieval and view-count updates.

Use the video URL returned by the API rather than hardcoding media URLs.

## Phase 5 — Video upload and management

Create an upload form with:

- Video title.
- Description.
- Video file.
- Thumbnail.

The existing backend expects multipart field names:

```text
title
description
videoFile
thumbnail
```

Example:

```js
const formData = new FormData()

formData.append('title', title)
formData.append('description', description)
formData.append('videoFile', videoFile)
formData.append('thumbnail', thumbnail)

await api.post('/videos', formData)
```

Let Axios/browser set the multipart boundary automatically.

Implement:

- Upload video.
- Edit video.
- Delete video.
- Toggle publish status.

Use the existing API routes:

```http
POST   /api/v1/videos
PATCH  /api/v1/videos/:videoId
DELETE /api/v1/videos/:videoId
PATCH  /api/v1/videos/toggle/publish/:videoId
```

The edit endpoint accepts multipart form data when updating a thumbnail.

## Phase 6 — Channel and subscription system

Build the channel page with:

- Avatar.
- Cover image.
- Full name.
- Username.
- Subscriber count.
- Subscribed channel count.
- Subscribe button.
- User's uploaded videos.
- Channel-specific tweets.

Use:

```http
GET  /api/v1/users/c/:username
GET  /api/v1/subscriptions/c/:channelId
POST /api/v1/subscriptions/c/:channelId
GET  /api/v1/subscriptions/u/:subscriberId
```

The subscription POST endpoint toggles subscription state.

The frontend should update the button and subscriber count after a successful response.

## Phase 7 — Comments and likes

### Comments

Existing routes:

```http
GET    /api/v1/comments/:videoId
POST   /api/v1/comments/:videoId
PATCH  /api/v1/comments/c/:commentId
DELETE /api/v1/comments/c/:commentId
```

Use pagination when loading comments.

### Likes

Existing routes:

```http
POST /api/v1/likes/toggle/v/:videoId
POST /api/v1/likes/toggle/c/:commentId
POST /api/v1/likes/toggle/t/:tweetId
GET  /api/v1/likes/videos
```

Implement reusable LikeButton and CommentLikeButton components.

Update the UI only after the backend confirms the operation. Handle errors and duplicate requests gracefully.

## Phase 8 — Tweets

Implement:

- Tweet creation.
- User tweets.
- Tweet editing.
- Tweet deletion.
- Tweet likes.

Existing routes:

```http
POST   /api/v1/tweets
GET    /api/v1/tweets/user/:userId
PATCH  /api/v1/tweets/:tweetId
DELETE /api/v1/tweets/:tweetId
```

## Phase 9 — Watch history and liked videos

Watch history:

```http
GET /api/v1/users/history
```

Liked videos:

```http
GET /api/v1/likes/videos
```

Build separate pages with reusable VideoCard components.

## Phase 10 — Playlists and dashboard

These features depend on the remaining backend work.

Prepare the frontend structure, but do not invent API routes or response fields.

### Playlist features

Planned UI:

- Create playlist.
- Update playlist.
- Delete playlist.
- Display user's playlists.
- Add videos to playlists.
- Remove videos from playlists.
- View playlist details.
- Play videos from a playlist.

### Dashboard features

Planned UI:

- Total uploaded videos.
- Total views.
- Subscriber count.
- Video performance.
- Recent uploads.
- Analytics charts.

Once the backend controllers and routes are complete, connect these pages using their finalized API contracts.

---

# 5. Existing Backend API Reference

The backend is mounted under:

```text
/api/v1
```

Base URL for local development:

```text
http://localhost:8000/api/v1
```

| Module | Endpoint prefix |
|---|---|
| Users | `/users` |
| Videos | `/videos` |
| Comments | `/comments` |
| Likes | `/likes` |
| Tweets | `/tweets` |
| Subscriptions | `/subscriptions` |
| Health check | `/healthcheck` |
| Playlists | Pending integration |
| Dashboard | Pending integration |

Swagger documentation is available at:

```text
http://localhost:8000/api-docs
```

Use Swagger as the reference for request methods, request fields, parameters, and response codes.

---

# 6. Environment Variables

Create `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Create `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Never put backend secrets, database credentials, JWT secrets, or Cloudinary API secrets in frontend environment variables.

---

# 7. Backend and Frontend Connection

The Express backend currently uses:

```js
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))
```

For local React development, set the backend environment variable to the exact frontend origin, for example:

```env
CORS_ORIGIN=http://localhost:5173
```

Avoid using `*` when sending credentialed requests.

Make sure the frontend and backend ports match their actual development server configurations.

### API response handling

Your backend uses an `ApiResponse` structure:

```json
{
  "statusCode": 200,
  "data": {},
  "message": "Success",
  "success": true
}
```

Read the actual `data` field when processing successful API responses.

Handle errors centrally through an Axios response interceptor or reusable error-handling utility.

---

# 8. Routing Structure

Suggested React routes:

| Route | Page | Authentication |
|---|---|---|
| `/` | Home | Public or authenticated browsing |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/watch/:videoId` | Watch video | Based on backend access policy |
| `/search` | Search | Based on backend access policy |
| `/channel/:username` | Channel | Authenticated currently |
| `/upload` | Upload video | Protected |
| `/edit-video/:videoId` | Edit video | Protected |
| `/history` | Watch history | Protected |
| `/liked-videos` | Liked videos | Protected |
| `/subscriptions` | Subscriptions | Protected |
| `/tweets` | Tweets | Protected |
| `/playlists` | Playlists | Protected when implemented |
| `/dashboard` | Dashboard | Protected when implemented |

Use a reusable `ProtectedRoute` component for authenticated pages.

Remember that frontend route protection is only a user-experience feature. The backend must remain responsible for authorization.

---

# 9. UI/UX Guidelines

The application should have a modern video-platform design.

### Navbar

Include:

- Project logo.
- Search bar.
- Upload button.
- Notifications area (when supported).
- User avatar.
- Login/register buttons for logged-out users.

### Sidebar

Include:

- Home.
- Subscriptions.
- Watch history.
- Liked videos.
- Playlists.
- Your channel.
- Dashboard.

### Responsive design

Support:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

On mobile, collapse the sidebar into a drawer or bottom navigation.

### Important UX requirements

- Display loaders during API requests.
- Show meaningful error messages.
- Use skeleton loading for video cards.
- Show confirmation before destructive actions.
- Prevent repeated form submissions.
- Use optimistic UI only when rollback behavior is implemented.
- Handle empty lists gracefully.
- Add accessible labels to buttons and forms.

---

# 10. Development and Testing Sequence

Follow this order when building and testing:

1. Start the backend.
2. Verify MongoDB connectivity.
3. Open Swagger and test the existing APIs.
4. Initialize the React frontend.
5. Configure Tailwind CSS and routing.
6. Configure Axios and authentication.
7. Build the Navbar and Sidebar.
8. Implement login and registration.
9. Implement the home page and video listing.
10. Implement the watch page.
11. Implement video upload and management.
12. Implement channel profiles and subscriptions.
13. Implement comments and likes.
14. Implement tweets.
15. Implement watch history and liked videos.
16. Integrate playlists after backend completion.
17. Integrate dashboard after backend completion.
18. Test responsive layouts and all API operations.
19. Prepare the production build.

Run the frontend:

```bash
npm run dev
```

Create the production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

# 11. Security and Production Checklist

- [ ] Use HTTPS in production.
- [ ] Use secure, appropriately configured HTTP-only cookies.
- [ ] Configure CORS with explicit trusted origins.
- [ ] Never expose backend environment secrets.
- [ ] Validate all frontend form inputs.
- [ ] Keep backend authorization checks enabled.
- [ ] Handle expired access tokens.
- [ ] Implement refresh-token handling.
- [ ] Avoid storing sensitive authentication tokens in localStorage.
- [ ] Validate uploaded file types and sizes.
- [ ] Handle failed media uploads.
- [ ] Test all protected routes.
- [ ] Test logout and session expiration.
- [ ] Verify production API URLs.

---

# 12. Final Architecture

Recommended architecture:

```text
                 REACT FRONTEND
                       |
                       |
              React Router DOM
                       |
                       |
                React Components
                       |
                       |
                Service Layer
                       |
                       |
                  Axios API
                       |
                 HTTP Requests
                       |
                       v
                EXPRESS BACKEND
                       |
              Authentication
                verifyJWT
                       |
                       v
                Controllers
                       |
                       v
                  MONGOOSE
                       |
                       v
                   MONGODB
                       |
                       v
                  CLOUDINARY
              Media File Storage
```

The React application should communicate with the backend exclusively through the existing REST API wherever possible. Keep frontend business logic separate from backend database logic.

---

## Final Recommendation

Use **React + Vite + Tailwind CSS + React Router DOM + Axios**.

This combination will make the project easier to maintain as you add more features, especially video management, comments, likes, subscriptions, playlists, and analytics.

Build the application module by module and test each module against the existing Swagger documentation before moving to the next one.

**The objective is to build a frontend that integrates with your existing backend, not to rewrite or duplicate its functionality.**