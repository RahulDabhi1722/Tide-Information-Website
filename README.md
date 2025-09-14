# Tides Information Application

A full-stack application that provides tide information based on geographical coordinates. The application consists of a React frontend and Express.js backend that serves as a proxy to the WorldTides API.

video : https://github.com/user-attachments/assets/f1556049-93ae-4c5f-82aa-d0c998a747a5

## Project Structure

```text
Tides Information/
├── frontend/         # React frontend application
│   ├── src/          # Source code
│   │   ├── api/      # API integration code
│   │   ├── components/ # React components
│   │   └── ...
│   └── ...
├── backend/          # Express.js backend server
│   ├── controllers/  # Request handlers
│   ├── middleware/   # Express middleware
│   ├── models/       # Mongoose models
│   ├── routes/       # API routes
│   └── server.js     # Server entry point
└── README.md         # This file
```

## Features

- Real-time tide data retrieval based on location
- Interactive tide visualization
- Server-side caching for improved performance
- Rate limiting for API protection
- Error handling and fallback strategies

## Prerequisites

- Node.js 14.x or higher
- MongoDB (optional, for backend caching)
- WorldTides API key

## Getting Started

### Backend Setup

1. Navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file with:

   ```env
   WORLDTIDES_API_KEY=your_worldtides_api_key
   MONGO_URI=your_mongodb_connection_string (optional)
   PORT=5000
   ```

4. Start the backend:

   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file with:

   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. Start the frontend:

   ```bash
   npm start
   ```

## API Usage

The backend provides the following API endpoint:

- **GET /api/tides?lat={latitude}&lon={longitude}**
  
  Returns tide data for the specified coordinates.

## Architecture Overview

### Frontend

- Built with React
- Makes API calls to the backend
- Displays tide information in an interactive UI

### Backend

- Express.js server
- Acts as a proxy to the WorldTides API
- Implements caching using MongoDB
- Provides rate limiting and error handling

## Error Handling

The application includes comprehensive error handling:

1. Frontend shows user-friendly error messages
2. Backend provides standardized error responses
3. Logging for server-side errors

## Performance Considerations

- Geospatial caching reduces API calls
- Rate limiting protects against abuse
- Optimized data transfer between frontend and backend

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Data provided by WorldTides.info API
