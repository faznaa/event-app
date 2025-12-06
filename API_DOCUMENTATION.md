# Event Backend API Documentation

Base URL: `http://localhost:3000`

## Authentication

### Register
*   **URL**: `/auth/register`
*   **Method**: `POST`
*   **Body**:
    ```json
    {
      "name": "John Doe",
      "email": "john@example.com",
      "password": "password123",
      "phone": "1234567890",
      "role": "customer" // or "admin"
    }
    ```
*   **Success Response**: `201 Created`
    ```json
    {
      "user": { ... },
      "token": "jwt_token_here"
    }
    ```

### Login
*   **URL**: `/auth/login`
*   **Method**: `POST`
*   **Body**:
    ```json
    {
      "email": "john@example.com",
      "password": "password123"
    }
    ```
*   **Success Response**: `200 OK`
    ```json
    {
      "user": { ... },
      "token": "jwt_token_here"
    }
    ```

### Get Current User
*   **URL**: `/auth/me`
*   **Method**: `GET`
*   **Headers**: `Authorization: Bearer <token>`
*   **Success Response**: `200 OK` (User object)

---

## Events

### Create Event (Admin Only)
*   **URL**: `/events`
*   **Method**: `POST`
*   **Headers**: `Authorization: Bearer <token>`
*   **Body**:
    ```json
    {
      "name": "Summer Festival",
      "description": "A fun summer event",
      "venue": "Central Park",
      "startDate": "2023-07-01T10:00:00.000Z",
      "endDate": "2023-07-03T22:00:00.000Z",
      "status": "draft" // draft, active, archived
    }
    ```
*   **Success Response**: `201 Created`

### Get All Events
*   **URL**: `/events`
*   **Method**: `GET`
*   **Headers**: `Authorization: Bearer <token>`
*   **Success Response**: `200 OK` (Array of events)

### Get Event Details
*   **URL**: `/events/:eventId`
*   **Method**: `GET`
*   **Headers**: `Authorization: Bearer <token>`
*   **Success Response**: `200 OK`

### Update Event (Admin Only)
*   **URL**: `/events/:eventId`
*   **Method**: `PUT`
*   **Headers**: `Authorization: Bearer <token>`
*   **Body**: (Any subset of event fields)
*   **Success Response**: `200 OK`

### Delete Event (Admin Only)
*   **URL**: `/events/:eventId`
*   **Method**: `DELETE`
*   **Headers**: `Authorization: Bearer <token>`
*   **Success Response**: `200 OK`

---

## Stalls & Layouts

### Map Layout to Stalls (Admin Only)
Generates stall entries in the DB from the layout elements.
*   **URL**: `/stalls/map-layout`
*   **Method**: `POST`
*   **Headers**: `Authorization: Bearer <token>`
*   **Body**:
    ```json
    {
      "eventId": "event_id_here"
    }
    ```
*   **Success Response**: `201 Created`

### List Stalls for Event
*   **URL**: `/events/:eventId/stalls`
*   **Method**: `GET`
*   **Headers**: `Authorization: Bearer <token>`
*   **Success Response**: `200 OK` (Array of stalls)

### Get Stall Details
*   **URL**: `/stalls/:stallId`
*   **Method**: `GET`
*   **Headers**: `Authorization: Bearer <token>`
*   **Success Response**: `200 OK`

### Update Stall (Admin Only)
*   **URL**: `/stalls/:stallId`
*   **Method**: `PUT`
*   **Headers**: `Authorization: Bearer <token>`
*   **Body**:
    ```json
    {
      "price": 500,
      "status": "available", // available, pending, booked
      "label": "Stall A1"
    }
    ```
*   **Success Response**: `200 OK`

### Bulk Upload Stalls (Admin Only)
*   **URL**: `/events/:eventId/stalls/bulk`
*   **Method**: `POST`
*   **Headers**: `Authorization: Bearer <token>`
*   **Body**:
    ```json
    {
      "stalls": [
        { "layoutElementId": "1", "label": "S1", "price": 100 },
        { "layoutElementId": "2", "label": "S2", "price": 100 }
      ]
    }
    ```
*   **Success Response**: `201 Created`

---

## Bookings

### Book a Stall (Customer)
*   **URL**: `/stalls/:stallId/book`
*   **Method**: `POST`
*   **Headers**: `Authorization: Bearer <token>`
*   **Body**:
    ```json
    {
      "form": {
        "businessName": "My Awesome Shop",
        "ownerName": "Jane Doe",
        "contact": "9876543210",
        "additionalDetails": "Need electricity"
      }
    }
    ```
*   **Success Response**: `201 Created` (Booking Request object)

### Get My Bookings (Customer)
*   **URL**: `/my/bookings`
*   **Method**: `GET`
*   **Headers**: `Authorization: Bearer <token>`
*   **Success Response**: `200 OK` (Array of bookings)

### Cancel Booking (Customer)
*   **URL**: `/bookings/:bookingId/cancel`
*   **Method**: `PUT`
*   **Headers**: `Authorization: Bearer <token>`
*   **Success Response**: `200 OK`
