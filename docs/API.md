# User Service API Documentation

## Base URL
```
http://localhost:3001/api/v1
```

## Authentication
Most endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## Endpoints

### Public Endpoints

#### Register User
Create a new user account.

**POST** `/users/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "role": "property_owner"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+1234567890",
      "role": "property_owner",
      "status": "active",
      "emailVerified": false,
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  },
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

#### Login
Authenticate user and get tokens.

**POST** `/users/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "property_owner",
      "lastLogin": "2025-01-01T00:00:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "550e8400e29b41d4a716446655440000"
    }
  },
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

#### Refresh Token
Get a new access token using refresh token.

**POST** `/users/refresh-token`

**Request Body:**
```json
{
  "refreshToken": "550e8400e29b41d4a716446655440000"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Forgot Password
Request password reset email.

**POST** `/users/forgot-password`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

#### Reset Password
Reset password using reset token.

**POST** `/users/reset-password`

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

### Protected Endpoints

#### Get Profile
Get current user profile.

**GET** `/users/profile`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+1234567890",
      "role": "property_owner",
      "status": "active",
      "emailVerified": false,
      "profileImageUrl": null,
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z",
      "lastLogin": "2025-01-01T00:00:00.000Z"
    }
  }
}
```

#### Update Profile
Update user profile information.

**PUT** `/users/profile`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phone": "+1234567891",
  "profileImageUrl": "https://example.com/image.jpg"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": "uuid",
      "firstName": "Jane",
      "lastName": "Smith",
      "phone": "+1234567891",
      "profileImageUrl": "https://example.com/image.jpg"
    }
  }
}
```

#### Change Password
Change user password.

**POST** `/users/change-password`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

#### Logout
Logout from current device.

**POST** `/users/logout`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "refreshToken": "550e8400e29b41d4a716446655440000"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### Logout All Devices
Logout from all devices.

**POST** `/users/logout-all`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out from all devices"
}
```

### Admin Endpoints

#### Get Users by Role
Get all users with specific role (Admin only).

**GET** `/users/role/:role`

**Headers:** `Authorization: Bearer <admin-token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Users with role property_owner retrieved",
  "data": {
    "users": [
      {
        "id": "uuid",
        "email": "owner@example.com",
        "firstName": "John",
        "lastName": "Owner",
        "role": "property_owner",
        "status": "active"
      }
    ]
  }
}
```

#### Get User Statistics
Get user statistics (Admin only).

**GET** `/users/stats`

**Headers:** `Authorization: Bearer <admin-token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "User statistics retrieved",
  "data": {
    "stats": {
      "totalUsers": 150,
      "activeUsers": 142,
      "verifiedUsers": 120,
      "recentRegistrations": 25,
      "usersByRole": [
        { "role": "property_owner", "count": 45 },
        { "role": "tenant", "count": 89 },
        { "role": "admin", "count": 3 },
        { "role": "maintenance", "count": 13 }
      ]
    }
  }
}
```

#### Deactivate User
Deactivate a user account (Admin only).

**PUT** `/users/:userId/deactivate`

**Headers:** `Authorization: Bearer <admin-token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "User deactivated successfully"
}
```

## Error Responses

### Validation Error
**Status:** `400 Bad Request`
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters long"
    }
  ],
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

### Authentication Error
**Status:** `401 Unauthorized`
```json
{
  "success": false,
  "message": "Invalid or expired token",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

### Authorization Error
**Status:** `403 Forbidden`
```json
{
  "success": false,
  "message": "Insufficient permissions",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

### Not Found Error
**Status:** `404 Not Found`
```json
{
  "success": false,
  "message": "Resource not found",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

### Server Error
**Status:** `500 Internal Server Error`
```json
{
  "success": false,
  "message": "Internal server error",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## Rate Limiting

- **Global Rate Limit:** 100 requests per 15 minutes per IP
- **Authentication Rate Limit:** 5 requests per 15 minutes per IP for login/register endpoints

When rate limit is exceeded:
**Status:** `429 Too Many Requests`
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## User Roles

- `property_owner` - Property owners who manage properties
- `tenant` - Tenants who rent properties  
- `admin` - System administrators with full access
- `maintenance` - Maintenance staff

## User Status

- `active` - User can login and use the system
- `inactive` - User cannot login (soft delete)
- `suspended` - User temporarily cannot login
