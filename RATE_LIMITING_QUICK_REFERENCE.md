# Rate Limiting Quick Reference

## For Developers

### How Rate Limiting Works

1. **Request comes in**
2. Check rate limit using client IP (public endpoints) or user ID (authenticated)
3. If exceeded: return 429 Too Many Requests
4. If allowed: process request normally

### Using Rate Limiting in New Endpoints

```typescript
import {
  rateLimiter,
  getClientIp,
  rateLimitResponse,
} from "@/lib/utils/rateLimit";

// For public endpoints (using IP)
export async function GET(req: Request) {
  const clientIp = getClientIp(req);
  const { isLimited, retryAfter } = rateLimiter.check(
    `endpoint-name:${clientIp}`,
    10, // max requests
    60 // time window in seconds
  );

  if (isLimited) {
    return rateLimitResponse(retryAfter);
  }
  // ... rest of logic
}

// For authenticated endpoints (using user ID)
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { isLimited, retryAfter } = rateLimiter.check(
    `endpoint-name:${session.user.id}`,
    20, // max requests
    60 // time window in seconds
  );

  if (isLimited) {
    return rateLimitResponse(retryAfter);
  }
  // ... rest of logic
}
```

## Recommended Limits by Use Case

| Use Case                     | Requests/Minute | Reasoning                           |
| ---------------------------- | --------------- | ----------------------------------- |
| **Login/Auth**               | 3-5             | Strict - security critical          |
| **Sensitive Info Check**     | 10              | Moderate - prevents enumeration     |
| **Deletion Operations**      | 5               | Strict - irreversible               |
| **Create/Update**            | 10-20           | Moderate - common operations        |
| **Read Operations**          | 20-50           | Generous - frequent legitimate use  |
| **Rapid Actions** (calendar) | 30-50           | Generous - user-initiated, frequent |

## Testing Rate Limits

### Using curl

```bash
# Test username check (10/min limit)
for i in {1..12}; do
  curl "http://localhost:3000/api/user/check-username?username=test$i"
  sleep 1
done
# 11th and 12th should return 429
```

### Using Node.js

```typescript
const testRateLimit = async () => {
  for (let i = 0; i < 12; i++) {
    const res = await fetch(`/api/endpoint`);
    console.log(`Request ${i + 1}:`, res.status);
    await new Promise((r) => setTimeout(r, 1000));
  }
};
```

## Monitoring Rate Limits

### What to Log

```typescript
// In error logging/monitoring
if (status === 429) {
  logger.warn({
    event: "rate_limit_exceeded",
    endpoint: req.url,
    identifier: clientIp || userId,
    timestamp: new Date(),
  });
}
```

### Alert Thresholds

- **IP with >100 rate limit hits/hour** = Likely attack
- **User with >10 rate limit hits/hour** = Likely abuse or compromise
- **Endpoint with >500 rate limit hits/hour** = Coordinated attack

## FAQ

**Q: Can I increase the limits?**
A: Yes, modify the numbers in the rate limiter calls. Limits are per-minute and configurable.

**Q: What happens when user hits the limit?**
A: Server returns 429 status with `retryAfter` header indicating seconds to wait.

**Q: Does rate limiting persist across restarts?**
A: No, it's in-memory only. On server restart, counters reset. This is fine for preventing attacks in production.

**Q: Can I use this with multiple servers?**
A: Not currently - each server has separate limits. For multi-server, upgrade to Redis-based rate limiting.

**Q: How much memory does this use?**
A: Minimal - only stores active entries (IP or user ID + timestamp). Cleaned up automatically every 60 seconds.

**Q: What's the difference between 429 and 403?**

- **403 Forbidden** = You're not allowed (wrong credentials, wrong permissions)
- **429 Too Many Requests** = You're allowed but asking too frequently

## Troubleshooting

### "User keeps getting rate limited"

- Check if they're on a VPN (different IPs might trigger limit)
- Verify the time window matches expected behavior
- Consider increasing the limit if legitimate use pattern

### "Rate limiting not working"

- Verify imports: `import { rateLimiter } from "@/lib/utils/rateLimit"`
- Check endpoint has the rate limit check BEFORE processing
- Verify the key is unique (include endpoint name)

### "Performance degradation"

- In-memory rate limiter is very fast (microseconds)
- If slowness occurs, it's from something else
- Check database queries, not rate limiting
