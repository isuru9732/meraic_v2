# User Service Setup Guide

## Prerequisites

- **Node.js** >= 16.0.0
- **npm** >= 8.0.0
- **PostgreSQL** >= 12.0
- **Git**

## Quick Setup

### 1. Clone and Install
```bash
git clone <repository-url>
cd user-service
npm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
```

Edit `.env` file with your configuration:
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=property_management
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Secrets (Generate strong secrets)
JWT_ACCESS_SECRET=your-super-secret-access-key-minimum-32-characters-long
JWT_REFRESH_SECRET=your-super-secret-refresh-key-minimum-32-characters-long

# Email (Optional for password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### 3. Database Setup
```bash
# Create database
createdb property_management

# Run migrations
npm run migrate

# Seed demo data (optional)
npm run seed
```

### 4. Start Development Server
```bash
npm run dev
```

The service will be available at `http://localhost:3001`

## Production Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build manually
docker build -t user-service .
docker run -p 3001:3001 --env-file .env user-service
```

### Manual Deployment
```bash
# Install production dependencies
npm ci --only=production

# Set environment variables
export NODE_ENV=production
export DB_HOST=your_db_host
# ... other env vars

# Start application
npm start
```

## Configuration Guide

### JWT Configuration
Generate secure secrets (minimum 32 characters):
```bash
# Generate random secrets
openssl rand -base64 32
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Database Configuration
Ensure your PostgreSQL instance:
- Has `uuid-ossp` extension enabled
- User has create schema permissions
- Connection pool settings are appropriate for your load

### Email Configuration
For Gmail:
1. Enable 2-factor authentication
2. Generate app-specific password
3. Use app password in EMAIL_PASS

### Security Configuration
```env
# Rate limiting
RATE_LIMIT_WINDOW_MS=900000      # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100      # per window
AUTH_RATE_LIMIT_MAX_REQUESTS=5   # for auth endpoints

# Password hashing
BCRYPT_ROUNDS=12                 # Higher = more secure but slower

# Token expiry
JWT_ACCESS_EXPIRY=15m            # Short-lived access tokens
JWT_REFRESH_EXPIRY=7d            # Longer refresh tokens
```

## Testing

### Running Tests
```bash
# All tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:coverage
```

### Test Database
Create separate test database:
```bash
createdb property_management_test
```

Set test environment:
```env
NODE_ENV=test
DB_NAME=property_management_test
```

## Monitoring and Logging

### Log Files
- `logs/app.log` - General application logs
- `logs/error.log` - Error logs only
- `logs/exceptions.log` - Uncaught exceptions
- `logs/rejections.log` - Unhandled promise rejections

### Log Levels
- `error` - Error conditions
- `warn` - Warning conditions  
- `info` - Informational messages
- `debug` - Debug-level messages

Set log level:
```env
LOG_LEVEL=info
```

## Performance Optimization

### Database Optimization
1. **Indexes** - Ensure proper indexes on frequently queried columns
2. **Connection Pooling** - Configure appropriate pool size
3. **Query Optimization** - Use explain analyze for slow queries

### Application Optimization
1. **Caching** - Implement Redis for session/token caching
2. **Compression** - Gzip compression is enabled by default
3. **Rate Limiting** - Adjust limits based on usage patterns

## Troubleshooting

### Common Issues

#### Database Connection Failed
```bash
# Check PostgreSQL is running
sudo service postgresql status

# Check connection
psql -h localhost -U postgres -d property_management
```

#### JWT Secret Errors
Ensure JWT secrets are:
- At least 32 characters long
- Properly escaped in environment variables
- Different for access and refresh tokens

#### Migration Errors
```bash
# Check migration status
npx sequelize-cli db:migrate:status

# Rollback if needed
npx sequelize-cli db:migrate:undo

# Manual migration
psql -d property_management -f database/manual-migration.sql
```

#### Email Not Working
- Check SMTP settings
- Verify firewall/network connectivity
- Test with telnet: `telnet smtp.gmail.com 587`

### Health Checks

#### Application Health
```bash
curl http://localhost:3001/health
```

#### Database Health
```bash
# Check database connectivity
npm run migrate -- --dry-run
```

### Debug Mode
```bash
# Start with debug logging
LOG_LEVEL=debug npm run dev

# Node.js debugging
DEBUG=* npm run dev
```

## Maintenance

### Regular Tasks

#### Token Cleanup
Run periodically to clean expired tokens:
```javascript
const userService = require('./services/userService');
await userService.cleanupExpiredTokens();
```

#### Database Maintenance
```sql
-- Analyze tables for query optimization
ANALYZE;

-- Vacuum to reclaim space
VACUUM;

-- Update statistics
UPDATE pg_stat_user_tables SET n_tup_ins=0, n_tup_upd=0, n_tup_del=0;
```

#### Log Rotation
Logs auto-rotate when they exceed 5MB, keeping 5 files.

### Backup Strategy
1. **Database Backups**
   ```bash
   pg_dump property_management > backup_$(date +%Y%m%d).sql
   ```

2. **Configuration Backups**
   - Store `.env` securely
   - Version control configuration files

### Updates
```bash
# Update dependencies
npm audit
npm update

# Run tests after updates
npm test

# Update migrations if needed
npm run migrate
```

## Security Checklist

- [ ] Strong JWT secrets (32+ characters)
- [ ] HTTPS in production
- [ ] Rate limiting configured
- [ ] Input validation on all endpoints
- [ ] SQL injection protection (Sequelize ORM)
- [ ] XSS protection headers (Helmet)
- [ ] Password strength requirements
- [ ] Email verification implemented
- [ ] Audit logging enabled
- [ ] Regular security updates
- [ ] Environment variables secured
- [ ] Database access restricted

## Support

For issues:
1. Check logs in `logs/` directory
2. Verify configuration
3. Test database connectivity
4. Check GitHub issues
5. Contact development team
