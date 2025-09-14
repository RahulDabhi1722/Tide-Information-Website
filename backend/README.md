# Tides Information Backend API

This is the backend service for the Tides Information application. It provides tide data through a RESTful API and handles caching to reduce external API calls.

## Features

- **Proxy API**: Acts as a middleware between the client and the WorldTides API
- **Data Caching**: Reduces external API calls by caching responses in MongoDB
- **Rate Limiting**: Prevents API abuse with tiered rate limiting
- **Error Handling**: Provides consistent error responses
- **Environment Management**: Uses dotenv for configuration

## API Endpoints

### Get Tide Data

- **URL**: `/api/tides`
- **Method**: `GET`
- **Query Parameters**:
  - `lat` (required): Latitude coordinate
  - `lon` (required): Longitude coordinate
- **Rate Limit**: 50 requests per hour per IP
- **Success Response**:

```json
{
  "coastName": "Miami Beach",
  "timezone": "America/New_York",
  "highlow": [
    {
      "type": "High",
      "height": 0.85,
      "time": "2023-08-15T14:35:00-04:00"
    },
    ...
  ],
  "tides": [
    {
      "height": 0.42,
      "time": "2023-08-15T09:00:00-04:00"
    },
    ...
  ],
  "status": 200,
  "requestLat": 25.7907,
  "requestLon": -80.1300,
  "responseLat": 25.7682,
  "responseLon": -80.1301,
  "copyright": "Tide data provided by WorldTides.info"
}
```

- **Error Response**:

```json
{
  "error": "Error message details"
}
```

## Setup Instructions

1. Clone the repository
2. Install dependencies with `npm install`
3. Create a `.env` file with:

```env
WORLDTIDES_API_KEY=your_worldtides_api_key
MONGO_URI=your_mongodb_connection_string (optional for caching)
PORT=5000 (default)
```

1. Run the server with `npm start` or `npx nodemon server.js` for development

## Technology Stack

- Node.js
- Express
- MongoDB (optional, for caching)
- Mongoose (for database operations)
- Axios (for API requests)
- Luxon (for time handling)
- express-rate-limit (for API protection)

## Environment Variables

- `WORLDTIDES_API_KEY`: Your WorldTides API key
- `MONGO_URI`: MongoDB connection string (optional, enables caching)
- `PORT`: Port to run the server (defaults to 5000)

## Caching Strategy

The API implements geospatial caching for tide data:

1. When a request comes in, we check if there's cached data within 1km of the requested coordinates
2. If found, we return the cached data without calling WorldTides API
3. If not found, we make a request to WorldTides API and cache the result
4. Cache entries expire after 6 hours

This significantly reduces external API calls and improves response time.