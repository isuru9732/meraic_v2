# Property Management System - User Service

A robust Node.js microservice for user authentication and management with JWT tokens, built for a property management system.

## Features

- 🔐 **JWT Authentication** - Access & refresh token implementation
- 👥 **Role-based Access Control** - Property owners, tenants, admin, maintenance
- 🛡️ **Security** - Password hashing, rate limiting, input validation
- 📧 **Email Integration** - Password reset functionality
- 🗄️ **PostgreSQL** - Robust data persistence with Sequelize ORM
- 🔄 **Token Management** - Refresh token rotation and blacklisting
- 📊 **Comprehensive Logging** - Winston logger integration
- 🧪 **Testing** - Unit and integration tests with Jest
- 🐳 **Docker Support** - Containerized deployment

## Quick Start

### Prerequisites

- Node.js (>= 16.0.0)
- PostgreSQL (>= 12.0)
- npm or yarn

### Installation

1. **Clone and setup**
```bash
git clone <repository-url>
cd user-service
npm install
```

2. **Environment Configuration**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Database Setup**
```bash
# Create database
createdb property_management

# Run migrations
npm run migrate

# Seed demo data (optional)
npm run seed
```

4. **Start Development Server**
```bash
npm run dev
```

The service will be available at `http://localhost:3001`

## Docker Deployment

```bash
# Build and run with Docker Compose
npm run docker:run

# Or manually
docker build -t user-service .
docker run -p 3001:3001 user-service
```

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/v1/users/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "role": "property_owner"
}
```

#### Login
```http
POST /api/v1/users/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### Refresh Token
```http
POST /api/v1/users/refresh-token
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

#### Logout
```http
POST /api/v1/users/logout
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

### Profile Management

#### Get Profile
```http
GET /api/v1/users/profile
Authorization: Bearer <access-token>
```

#### Update Profile
```http
PUT /api/v1/users/profile
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "firstName": "Jane",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

#### Change Password
```http
POST /api/v1/users/change-password
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!"
}
```

### Admin Endpoints

#### Get Users by Role
```http
GET /api/v1/users/role/property_owner
Authorization: Bearer <admin-access-token>
```

#### Deactivate User
```http
PUT /api/v1/users/:userId/deactivate
Authorization: Bearer <admin-access-token>
```

## User Roles

- **property_owner** - Property owners who manage properties
- **tenant** - Tenants who rent properties
- **admin** - System administrators
- **maintenance** - Maintenance staff

## Security Features

- ✅ Password strength validation (min 8 chars, mixed case, numbers, symbols)
- ✅ Rate limiting on authentication endpoints
- ✅ JWT token expiration and rotation
- ✅ Refresh token blacklisting
- ✅ Input validation and sanitization
- ✅ SQL injection protection
- ✅ XSS protection headers

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Database Schema

### Users Table
```sql
CREATE TABLE user_schema.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    email_verified BOOLEAN DEFAULT false,
    profile_image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);
```

## Configuration

Key environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 3001 |
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_NAME` | Database name | property_management |
| `JWT_ACCESS_SECRET` | JWT access token secret | - |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | - |
| `JWT_ACCESS_EXPIRY` | Access token expiry | 15m |
| `JWT_REFRESH_EXPIRY` | Refresh token expiry | 7d |

## Project Structure

```
user-service/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── database/        # Migrations and seeders
├── middleware/      # Express middleware
├── models/          # Database models
├── repositories/    # Data access layer
├── routes/          # API routes
├── services/        # Business logic
├── tests/           # Test files
├── utils/           # Utility functions
└── validators/      # Input validation
```

## Development Scripts

```bash
npm run dev          # Start development server
npm run migrate      # Run database migrations
npm run seed         # Seed demo data
npm run lint         # Run ESLint
npm run lint:fix     # Fix linting issues
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run linting and tests
6. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For questions and support, please open an issue on the repository or contact the development team.
