# Tides Information API Documentation

This document provides detailed information about the endpoints available in the Tides Information API.

## Base URL

```text
http://localhost:5000/api
```

For production, replace with your deployed API URL.

## Authentication

No authentication is required to use the API. However, the API is protected with rate limiting:

- **General API Limit**: 100 requests per 15 minutes per IP address
- **Tide Data Endpoint Limit**: 50 requests per hour per IP address

## Endpoints

### Get Tide Data

Retrieves tide information for a specific geographical location.

**URL**: `/tides`

**Method**: `GET`

**Query Parameters**:

| Parameter | Type    | Required | Description               |
|-----------|---------|----------|---------------------------|
| lat       | Number  | Yes      | Latitude coordinate       |
| lon       | Number  | Yes      | Longitude coordinate      |
| radius    | Number  | No       | Search radius in km (default: 1.0) |

**Example Request**:

```http
GET /api/tides?lat=25.7907&lon=-80.1300
```

**Successful Response** (200 OK):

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
    {
      "type": "Low",
      "height": 0.15,
      "time": "2023-08-15T20:45:00-04:00"
    }
  ],
  "tides": [
    {
      "height": 0.42,
      "time": "2023-08-15T09:00:00-04:00"
    },
    {
      "height": 0.45,
      "time": "2023-08-15T09:10:00-04:00"
    },
    // Additional data points...
  ],
  "status": 200,
  "requestLat": 25.7907,
  "requestLon": -80.1300,
  "responseLat": 25.7682,
  "responseLon": -80.1301,
  "copyright": "Tide data provided by WorldTides.info"
}
```

**Error Response** (400 Bad Request - Missing Parameters):

```json
{
  "error": "Latitude and longitude are required",
  "message": "Please provide both 'lat' and 'lon' query parameters",
  "example": "/api/tides?lat=25.7907&lon=-80.1300"
}
```

**Error Response** (400 Bad Request - Invalid Format):

```json
{
  "error": "Invalid coordinates format",
  "message": "Latitude and longitude must be valid numbers"
}
```

**Error Response** (400 Bad Request - Out of Range):

```json
{
  "error": "Invalid latitude",
  "message": "Latitude must be between -90 and 90 degrees"
}
```

**Error Response** (404 Not Found):

```json
{
  "error": "No tide data available for this location"
}
```

**Error Response** (429 Too Many Requests):

```json
{
  "error": "Too many requests, please try again later"
}
```

**Error Response** (500 Internal Server Error):

```json
{
  "error": "Failed to fetch tide data. Please try again later."
}
```

**Error Response** (504 Gateway Timeout):

```json
{
  "error": "Connection to WorldTides API timed out. Please try again later."
}
```

### Health Check

Check if the API is operational.

**URL**: `/health`

**Method**: `GET`

**Example Request**:

```http
GET /api/health
```

**Successful Response** (200 OK):

```json
{
  "status": "up",
  "message": "Service is fully operational",
  "timestamp": "2023-08-15T12:34:56.789Z",
  "version": "1.0.0",
  "components": {
    "api": { "status": "up" },
    "database": { "status": "up" },
    "worldTidesApi": { "status": "up" }
  }
}
```

**Degraded Response** (200 OK):

```json
{
  "status": "degraded",
  "message": "Service is operating with some components degraded",
  "timestamp": "2023-08-15T12:34:56.789Z",
  "version": "1.0.0",
  "components": {
    "api": { "status": "up" },
    "database": { "status": "down" },
    "worldTidesApi": { "status": "up" }
  }
}
```

## Error Handling

The API returns appropriate HTTP status codes along with error messages:

- **400 Bad Request**: When required parameters are missing or invalid
  - Missing latitude or longitude parameters
  - Invalid coordinate format (non-numeric values)
  - Coordinates out of valid range (latitude: -90 to 90, longitude: -180 to 180)
- **404 Not Found**: When requested data cannot be found
  - Location is too far from any coast
  - No tide stations available for the requested area
- **429 Too Many Requests**: When rate limit is exceeded
  - General API rate limit: 100 requests per 15 minutes per IP
  - Tide data endpoint rate limit: 50 requests per hour per IP
- **500 Internal Server Error**: When an unexpected error occurs
  - WorldTides API unavailable or returns an error
  - Database connection issues
  - Unexpected server-side errors

## Caching Behavior

The API implements a geospatial caching system:

1. If cached data exists for the requested coordinates within the specified radius (default 1km), it will be returned immediately.
2. Cached data is valid for 6 hours.
3. If no cached data is available, a request will be made to the WorldTides API and the result will be cached.

This improves response times and reduces the number of external API calls.