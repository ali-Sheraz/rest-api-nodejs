UBER like service for freight trucks

React MERN Stack App

Create frontend and backend with React, Node, Express, mongoDB and consume REST APIs with React Axios.

This project was bootstrapped with Create React App.

Available Scripts

In the project directory client, you can run:

> npm install
> npm start

Runs the app in the development mode.
Open http://localhost:3000 to view it in the browser.

The page will reload if you make edits.
You will also see any lint errors in the console.

Start Backend Server

Get inside the backend folder "server"
Run 
> npm install 

to install required packages

Open terminal run:
> npx nodemon server.js
Open other terminal run mongod
Open API URL on http://localhost:4000/ to view it in the browser.

> npm run build

Builds the app for production to the build folder.
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.
Your app is ready to be deployed!

# New Features Added

This document outlines all the new features that have been added to both the client and server sides of the application.

## Server-Side Features

### 1. Dashboard API (`/api/dashboard`)
- **GET `/api/dashboard/stats/:userId`** - Get dashboard statistics for a user
  - For shippers: total loads, posted loads, assigned loads, shipped loads
  - For drivers: total loads, active loads, completed loads, average rating
- **GET `/api/dashboard/recent-loads/:userId`** - Get recent loads for a user

### 2. Notifications System (`/api/notifications`)
- **GET `/api/notifications/:userId`** - Get all notifications for a user
- **GET `/api/notifications/unread/:userId`** - Get unread notifications count
- **PUT `/api/notifications/read/:id`** - Mark a notification as read
- **PUT `/api/notifications/read-all/:userId`** - Mark all notifications as read
- **POST `/api/notifications`** - Create a new notification (internal use)
- **DELETE `/api/notifications/:id`** - Delete a notification

### 3. Rating/Review System (`/api/ratings`)
- **POST `/api/ratings`** - Create a rating for a completed load
- **GET `/api/ratings/user/:userId`** - Get all ratings for a user
- **GET `/api/ratings/load/:loadId`** - Get rating for a specific load
- **GET `/api/ratings/average/:userId`** - Get average rating for a user

### 4. Search/Filter API (`/api/search`)
- **GET `/api/search`** - Search and filter loads with pagination
  - Query parameters: status, state, minPayload, maxPayload, pickupLocation, deliveryLocation, createdBy, assignedTo, page, limit

### 5. Enhanced Load Management
- **POST `/api/load`** - Create a new load with enhanced fields
- **GET `/api/load`** - Get all loads
- **GET `/api/load/:id`** - Get a specific load by ID
- **PUT `/api/load/status/:id`** - Update load status with history tracking
- Enhanced load assignment with automatic notification creation
- Enhanced load completion with automatic notification creation

### 6. Updated Models

#### Load Model Enhancements
- Added `pickupLocation` field
- Added `deliveryLocation` field
- Added `description` field
- Added `createdAt` and `updatedAt` timestamps
- Added `history` array for tracking status changes

#### New Notification Model
- `userId` - User who receives the notification
- `title` - Notification title
- `message` - Notification message
- `type` - Type of notification (load_assigned, load_completed, status_update, system)
- `read` - Read status
- `relatedLoadId` - Related load ID
- `createdAt` - Creation timestamp

#### New Rating Model
- `loadId` - Load being rated
- `ratedBy` - User who gave the rating
- `ratedTo` - User being rated
- `rating` - Rating value (1-5)
- `comment` - Optional comment
- `createdAt` - Creation timestamp

## Client-Side Features

### 1. Dashboard Component (`/dashboard`)
- Displays statistics cards based on user role (shipper/driver)
- Shows recent loads in a table
- Real-time data fetching
- Responsive design with Bootstrap

### 2. Notifications Component (`/notifications`)
- View all notifications
- Unread count badge
- Mark individual notifications as read
- Mark all notifications as read
- Auto-refresh every 30 seconds
- Color-coded notification types

### 3. Rating Component (`/rating/:loadId?`)
- Submit ratings (1-5 stars) for completed loads
- Add optional comments
- View user's rating history
- Form validation

### 4. Search Loads Component (`/search`)
- Advanced search and filter interface
- Filter by status, state, payload range, locations
- Paginated results
- Clear filters functionality
- Responsive table display

### 5. Enhanced Navigation
- Updated navbar with links to new features
- Conditional navigation based on login status
- Dashboard, Search, and Notifications links
- Improved user experience

## Key Improvements

1. **Better Load Tracking**: Loads now have a complete history of status changes
2. **Real-time Notifications**: Users are notified about important events (load assignments, completions, status updates)
3. **User Feedback**: Rating system allows users to rate each other after completed loads
4. **Better Search**: Advanced search and filtering capabilities for loads
5. **Dashboard Analytics**: Users can see their statistics at a glance
6. **Enhanced UX**: Better navigation and user interface

## Usage

### Starting the Application

1. **Server**: 
   ```bash
   cd server
   npm install
   npx nodemon server.js
   ```

2. **Client**:
   ```bash
   cd client
   npm install
   npm start
   ```

### Accessing New Features

- Dashboard: Navigate to `/dashboard` after logging in
- Notifications: Navigate to `/notifications` after logging in
- Search Loads: Navigate to `/search` after logging in
- Rate a Load: Navigate to `/rating/:loadId` after completing a load

## API Endpoints Summary

### Dashboard
- `GET /api/dashboard/stats/:userId`
- `GET /api/dashboard/recent-loads/:userId`

### Notifications
- `GET /api/notifications/:userId`
- `GET /api/notifications/unread/:userId`
- `PUT /api/notifications/read/:id`
- `PUT /api/notifications/read-all/:userId`
- `POST /api/notifications`
- `DELETE /api/notifications/:id`

### Ratings
- `POST /api/ratings`
- `GET /api/ratings/user/:userId`
- `GET /api/ratings/load/:loadId`
- `GET /api/ratings/average/:userId`

### Search
- `GET /api/search?status=POSTED&page=1&limit=10`

### Enhanced Load Routes
- `POST /api/load`
- `GET /api/load`
- `GET /api/load/:id`
- `PUT /api/load/status/:id`
- `PUT /api/load` (existing - auto-assign)
- `PUT /api/load/finish/:id` (existing - complete load)


