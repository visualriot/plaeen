// Rate Limiting Configuration Summary
// This document outlines all rate limits applied across the application

/\*\*

- AUTHENTICATION ENDPOINTS (Server Actions)
- ============================================
  \*/

// 1. Login (src/actions/login.ts)
// Rate Limit: 5 attempts per minute per IP
// Impact: Prevents brute force attacks on user credentials
// Trigger: Every failed/successful login attempt

// 2. Signup (src/actions/signUp.ts)
// Rate Limit: 3 attempts per minute per IP
// Impact: Prevents automated account creation/spam
// Trigger: Every signup attempt

/\*\*

- PUBLIC/UNAUTHENTICATED ENDPOINTS
- ==================================
  \*/

// 3. Check Username Availability (GET /api/user/check-username)
// Rate Limit: 10 requests per minute per IP
// Impact: Prevents enumeration attacks (discovering valid usernames)
// Trigger: Every username check query
// Authentication: None (public endpoint)

/\*\*

- USER PROFILE ENDPOINTS (Authenticated)
- ======================================
  \*/

// 4. User Profile Update (POST /api/user)
// Rate Limit: 15 requests per minute per user
// Impact: Prevents spam/abuse of profile changes
// Trigger: Every username or avatar update
// Authentication: Required (user ID from session)

/\*\*

- TEAM MANAGEMENT ENDPOINTS (Authenticated)
- =========================================
  \*/

// 5. Team Creation (POST /api/team)
// Rate Limit: 10 requests per minute per user
// Impact: Prevents creation of excessive teams
// Trigger: Every team creation
// Authentication: Required

// 6. Team Update (PUT /api/team/[teamId])
// Rate Limit: 15 requests per minute per user
// Impact: Prevents rapid team modifications
// Trigger: Every team name/image update
// Authentication: Required

// 7. Team Deletion (DELETE /api/team/[teamId])
// Rate Limit: 5 requests per minute per user (STRICT - irreversible action)
// Impact: Prevents accidental/malicious bulk deletions
// Trigger: Every team deletion
// Authentication: Required

/\*\*

- WISHLIST ENDPOINTS (Authenticated)
- =================================
  \*/

// 8. Add to Wishlist (POST /api/wishlist)
// Rate Limit: 20 requests per minute per user
// Impact: Prevents bulk wishlist spam
// Trigger: Every game added to wishlist
// Authentication: Required

// 9. Remove from Wishlist (DELETE /api/wishlist/[gameId])
// Rate Limit: 30 requests per minute per user
// Impact: Allows faster removal without strict limits
// Trigger: Every game removed
// Authentication: Required

/\*\*

- GAME SESSION ENDPOINTS (Authenticated)
- ======================================
  \*/

// 10. Create Game Session (POST /api/team/[teamId]/session)
// Rate Limit: 20 requests per minute per user
// Impact: Prevents spam game session creation
// Trigger: Every session creation
// Authentication: Required

/\*\*

- CALENDAR/AVAILABILITY ENDPOINTS (Authenticated)
- ==============================================
  \*/

// 11. Update Calendar Availability (POST /api/availability)
// Rate Limit: 30 requests per minute per user
// Impact: Prevents rapid calendar manipulation
// Trigger: Every availability update
// Authentication: Required

/\*\*

- IMPLEMENTATION DETAILS
- ======================
  \*/

// Rate Limiter Type: In-Memory Sliding Window
// - Simple, fast, no external dependencies
// - Automatic cleanup of expired entries every 60 seconds
// - Works well for single-server deployments

// Key Identification:
// - Login/Signup: By client IP
// - All other endpoints: By user ID (session-based)
// - Format: `endpoint:identifier` (e.g., "login:192.168.1.1" or "user-post:user123")

// Response Format on Rate Limit:
// HTTP 429 Too Many Requests
// Content-Type: application/json
// Retry-After: [seconds] (header)
// {
// "error": "Too many requests",
// "code": "RATE_LIMIT_EXCEEDED",
// "retryAfter": 45
// }

/\*\*

- SECURITY BENEFITS
- =================
  \*/

// 1. Brute Force Protection
// - Login limited to 5/min prevents credential guessing
// - Signup limited to 3/min prevents account enumeration

// 2. DoS Prevention
// - Prevents rapid API requests that could overwhelm database
// - Username check rate limit prevents enumeration-based reconnaissance

// 3. Resource Protection
// - Database-heavy operations (team/wishlist) have conservative limits
// - Prevents accidental/malicious bulk operations

// 4. User Experience
// - Generous limits for legitimate use (30/min for calendar updates)
// - Strict limits for dangerous operations (5/min for deletions)

/\*\*

- MONITORING RECOMMENDATIONS
- ==========================
  \*/

// Consider logging:
// - Repeated rate limit violations from same IP (possible attack)
// - Patterns of rate limit hits across multiple endpoints (coordinated attack)
// - High rate limit hits on user accounts (potential compromise)

// Example monitoring queries:
// - IPs hitting rate limits >50 times in an hour
// - Users hitting rate limits on multiple endpoints
// - Rapid 429 responses in access logs

/\*\*

- FUTURE IMPROVEMENTS
- ===================
  \*/

// 1. Distributed Rate Limiting
// - For multi-server deployments, use Redis-based rate limiting
// - Ensures consistent limits across all instances

// 2. Progressive Delays
// - Instead of hard 429 responses, implement exponential backoff
// - Softer rate limiting for better UX

// 3. Adaptive Limits
// - Adjust limits based on server load
// - Tighter limits during high traffic

// 4. Whitelist/Bypass
// - Premium users could have higher limits
// - Internal services could bypass limits

// 5. Better IP Detection
// - More robust IP extraction for load-balanced environments
// - Support for additional proxy headers
