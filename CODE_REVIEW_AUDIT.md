# COMPREHENSIVE CODE REVIEW REPORT
## Next.js 16 + TypeScript + Prisma Jewelry Website

**Analysis Date:** July 23, 2026  
**Total TypeScript Files Analyzed:** 90+  
**Codebase Size:** ~14,000+ lines across services, API routes, components, and utilities

---

## CRITICAL ISSUES ⛔

### 1. **Hardcoded Localhost URLs in Production Code**
- **File:** `src/services/email.service.ts` (Lines 91, 98, 135, 140, 174, 178)
- **Severity:** CRITICAL - Email links point to localhost in production
- **Details:**
  - Line 91: `http://localhost:3000/account#bookings`
  - Line 98: `http://localhost:3000/admin?tab=bookings`
  - Line 135: `http://localhost:3000/account#orders`
  - Line 140: `http://localhost:3000/admin?tab=orders`
  - Line 174: `http://localhost:3000/account`
  - Line 178: `http://localhost:3000/admin?tab=custom`
- **Impact:** All email notifications will have broken links in production; users cannot access their accounts/bookings from emails
- **Fix:** Use environment variable `NEXT_PUBLIC_APP_URL`:
```typescript
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "http://localhost:3000";
```

### 2. **Silent Error Swallowing in Audit Logging**
- **File:** `src/services/audit.service.ts` (Line 38)
- **Severity:** CRITICAL - Silent failures mask security incidents
- **Details:**
```typescript
prisma.auditLog.create({...}).catch(() => {});  // Swallows errors silently
```
- **Impact:** Audit log failures completely hidden; could mask security incidents or bugs
- **Fix:**
```typescript
prisma.auditLog.create({...}).catch((err) => {
  if (process.env.NODE_ENV === "development") {
    console.error("[AUDIT ERROR]", err);
  }
});
```

### 3. **Type Unsafe Error Handling - Empty Error Objects**
- **File:** `src/app/admin/(dashboard)/_hooks/useAdminMutations.ts` (Lines 29, 40, 61, 95)
- **Severity:** CRITICAL - Broken admin UX
- **Details:**
```typescript
if (!r.ok) throw Error();  // Throws empty error message
```
- **Impact:** Admin dashboard shows "Error" instead of helpful messages; difficult to debug; poor UX
- **Fix:**
```typescript
if (!r.ok) throw new Error(await r.text() || `HTTP ${r.status}`);
```

### 4. **Unsafe Type Casts Bypassing TypeScript**
- **File:** `src/lib/auth.config.ts` (Lines 176, 193-197, 213-217)
- **Severity:** CRITICAL - TypeScript safety completely defeated
- **Details:**
```typescript
const fpRequest = req as unknown as Request;  // Line 176
(token as Record<string, unknown>).id = user.id;  // Line 193
(session as unknown as Record<string, unknown>).user = {...};  // Line 213
```
- **Impact:** Type safety completely defeated; potential runtime errors missed by type checker
- **Fix:** Use proper TypeScript augmentation:
```typescript
declare module "next-auth" {
  interface Session {
    user: { id: string; role: string; fp: string };
  }
}
```

### 5. **Unvalidated Pagination Parameters Leading to DoS**
- **File:** Multiple API routes:
  - `src/app/api/admin/products/route.ts:33-34`
  - `src/app/api/admin/bookings/route.ts:15-16`
  - `src/app/api/admin/custom-orders/route.ts:13-14`
  - `src/app/api/admin/orders/route.ts:15-16`
  - `src/app/api/admin/contacts/route.ts:13-14`
- **Severity:** CRITICAL - DoS vulnerability
- **Details:**
```typescript
const page = parseInt(searchParams.get("page") ?? "1");
const limit = parseInt(searchParams.get("limit") ?? "50");
// No validation - attacker can request limit=1000000
```
- **Impact:** Admin can be hit with massive page limits causing database and memory exhaustion
- **Fix:**
```typescript
const page = Math.max(1, Math.min(parseInt(searchParams.get("page") ?? "1"), 1000));
const limit = Math.max(1, Math.min(parseInt(searchParams.get("limit") ?? "50"), 100));
```

### 6. **Unsafe Type Casts in PDF Response**
- **File:** 
  - `src/app/orders/[id]/invoice/route.ts` (Lines 30, 43)
  - `src/app/api/admin/orders/pdf/route.ts` (Lines 28, 41)
- **Severity:** CRITICAL - Type safety violation
- **Details:**
```typescript
return new NextResponse(buffer as unknown as BodyInit, {...});
```
- **Impact:** Potential runtime errors; IDE cannot help with API changes
- **Fix:** Use proper typing for PDFKit buffer:
```typescript
const chunks: Buffer[] = [];
doc.on("data", (chunk: Buffer) => chunks.push(chunk));
return new NextResponse(Buffer.concat(chunks), {...});
```

---

## HIGH PRIORITY ISSUES 🔴

### 7. **Console Logging Sensitive Information in Production**
- **File:** 
  - `src/services/audit.service.ts` (Lines 21, 23)
  - `src/services/email.service.ts` (Lines 37, 40-44)
- **Severity:** HIGH - Information disclosure
- **Details:**
```typescript
console.log("[AUDIT]", JSON.stringify(log, null, 2));  // Line 23 runs in prod
console.log("📧 Email");  // Email bodies logged
```
- **Impact:** Production logs exposed; email bodies with PII logged to server
- **Fix:**
```typescript
if (process.env.NODE_ENV === "development") {
  console.log("[AUDIT]", JSON.stringify(log, null, 2));
}
```

### 8. **Email Failures Silently Fail - No Retry Logic**
- **File:** Multiple routes:
  - `src/app/api/orders/route.ts:56`
  - `src/app/api/bookings/route.ts:52`
  - `src/app/api/custom-orders/route.ts:78`
  - `src/app/api/contact/route.ts:42`
- **Severity:** HIGH - Silent failures affect user experience
- **Details:**
```typescript
notifyOrderCreated({...}).catch(console.error);
```
- **Impact:** Email notifications fail silently; users never know orders failed; no retry mechanism
- **Fix:** Implement proper logging and monitoring:
```typescript
notifyOrderCreated({...}).catch((err) => {
  logger.error("Email notification failed", { orderId: order.id, error: err });
  // Optionally: queue for retry
});
```

### 9. **Session Fingerprinting Bypassed by Proxies**
- **File:** `src/lib/session-fingerprint.ts` (Lines 16-23)
- **Severity:** HIGH - Security weakness
- **Details:**
```typescript
if (!ip || ip === "unknown") return "unknown";  // All unknowns get same value
```
- **Impact:** All users behind proxies get same fingerprint; stolen session cookies easier to use
- **Fix:** Generate unique hash for unknowns:
```typescript
if (!ip || ip === "unknown") return crypto.randomBytes(16).toString("hex");
```

### 10. **Unvalidated Enum Status Values in Database Updates**
- **File:** Multiple admin routes:
  - `src/app/api/admin/orders/route.ts:47`
  - `src/app/api/admin/bookings/route.ts:47`
  - `src/app/api/admin/custom-orders/route.ts:45`
- **Severity:** HIGH - Data integrity violation
- **Details:**
```typescript
const status = body.status;  // No validation
const updated = await updateOrderStatus(id, status);
```
- **Impact:** Arbitrary strings can be saved to database; breaks data integrity
- **Fix:**
```typescript
const statusSchema = z.enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]);
const parsed = statusSchema.safeParse(body.status);
if (!parsed.success) return NextResponse.json({...}, { status: 400 });
const updated = await updateOrderStatus(id, parsed.data);
```

### 11. **Type Loss with Record<string, unknown>**
- **File:** 
  - `src/app/admin/(dashboard)/_hooks/useAdminData.ts:20`
  - `src/app/admin/(dashboard)/_components/DataTable.tsx` (Multiple)
  - `src/app/(public)/account/page.tsx:33-34`
- **Severity:** HIGH - Erodes type safety
- **Details:**
```typescript
const [listData, setListData] = useState<Record<string, unknown>[]>([]);
```
- **Impact:** Lost type information; IDE autocomplete useless; runtime errors in rendering
- **Fix:** Define proper interfaces:
```typescript
interface Order { 
  id: string; 
  total: number; 
  status: OrderStatus; 
  createdAt: string; 
}
const [listData, setListData] = useState<Order[]>([]);
```

---

## MEDIUM PRIORITY ISSUES 🟠

### 12. **Hardcoded Fallback Emails and Business Details**
- **File:** `src/services/email.service.ts` (Lines 1-2, 96-97)
- **Severity:** MEDIUM
- **Details:**
```typescript
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@levor.com";
const FROM_EMAIL = process.env.FROM_EMAIL ?? "noreply@levor.com";
const address = process.env.BUSINESS_ADDRESS || "Your Address Here";
const phone = process.env.BUSINESS_PHONE || "+91 00000 00000";
```
- **Impact:** Wrong fallback addresses for different deployments; placeholder phone visible in invoices
- **Fix:** Require these in environment:
```typescript
const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;
if (!ADMIN_EMAIL) throw new Error("ADMIN_EMAIL required");
```

### 13. **In-Memory Rate Limiting Not Persistent Across Restarts**
- **File:** `src/lib/rate-limit.ts` (Lines 8, 31-37)
- **Severity:** MEDIUM - Rate limits reset on server restart
- **Details:**
```typescript
const store = new Map<string, RateLimitEntry>();  // In-memory only
```
- **Impact:** In load-balanced/multi-instance setups, rate limiting is bypassed; server restart resets all limits
- **Fix:** Use Redis for persistent rate limiting:
```typescript
const count = await redis.incr(`rl:${ip}:${endpoint}`);
if (count === 1) await redis.expire(`rl:${ip}:${endpoint}`, windowSeconds);
```

### 14. **Weak WebP File Validation**
- **File:** `src/services/upload.service.ts:18`
- **Severity:** MEDIUM - Insufficient validation
- **Details:**
```typescript
"image/webp": [new Uint8Array([0x52, 0x49, 0x46, 0x46])],  // Only checks "RIFF"
```
- **Impact:** RIFF is used for WAV/AVI/WebP; needs full WebP signature checking
- **Fix:** Use more comprehensive magic byte validation

### 15. **Weak CSRF Token Comparison**
- **File:** `src/lib/csrf.ts:35`
- **Severity:** MEDIUM - Timing attack possible
- **Details:**
```typescript
return diff === 0 && headerToken === cookieToken;  // Loose comparison breaks timing safety
```
- **Impact:** After timing-safe comparison, loose `===` reintroduces timing attack
- **Fix:**
```typescript
return diff === 0;  // Only use timing-safe result
```

### 16. **API Key Exposed in URL String**
- **File:** `src/services/gold-rate.service.ts:116`
- **Severity:** MEDIUM - API key in URL
- **Details:**
```typescript
const res = await fetch(`${apiUrl}?api_key=${apiKey}`, {...});
```
- **Impact:** API key visible in logs, browser history, proxies, request logs
- **Fix:** Use Authorization header:
```typescript
headers: { "Authorization": `Bearer ${apiKey}` }
```

### 17. **Inconsistent Error Handling Patterns**
- **File:** Multiple API routes
- **Severity:** MEDIUM - Maintenance burden
- **Details:** Mix of `.catch(console.error)`, `.catch(() => {})`, and `safeError()` patterns
- **Impact:** Hard to track which errors are logged; inconsistent maintenance
- **Fix:** Standardize error handling using wrapper function across all routes

### 18. **Duplicate Admin API Route Logic**
- **File:** All admin list routes (products, bookings, orders, custom-orders, contacts)
- **Severity:** MEDIUM - Code maintenance burden
- **Details:** GET and QUERY methods contain nearly identical code
- **Impact:** Bug fixes needed in multiple places; inconsistent behavior
- **Fix:** Create shared handler function

### 19. **Deeply Nested Callback Logic in Admin Mutations**
- **File:** `src/app/admin/(dashboard)/_hooks/useAdminMutations.ts:52-65`
- **Severity:** MEDIUM - Code readability
- **Impact:** Hard to maintain; easy to introduce bugs; hard to test
- **Fix:** Extract into separate functions with clear names

### 20. **Untyped Form Data Objects**
- **File:** `src/app/admin/(dashboard)/_hooks/useAdminMutations.ts:20`
- **Severity:** MEDIUM - Type safety erosion
- **Details:**
```typescript
const [formData, setFormData] = useState<Record<string, string>>({});
```
- **Fix:** Use typed interfaces for each form

### 21. **Potential IDOR in Booking Cancellation**
- **File:** `src/services/booking.service.ts:47-50`
- **Severity:** MEDIUM - IDOR risk if userId not verified
- **Details:** Service accepts userId but API route must verify it matches session
- **Fix:** Always verify ownership in API route before calling service

### 22. **Insufficient Input Validation on URL Fields**
- **File:** `src/lib/validation.ts:3-10`
- **Severity:** MEDIUM - XSS via URL bypass
- **Details:** Allows `//` protocol bypass and potentially javascript: URLs
- **Fix:** Stricter regex validation and protocol checking

### 23. **No Rate Limiting on Account Password Changes**
- **File:** `src/app/api/account/route.ts:29`
- **Severity:** MEDIUM - Weak brute force protection
- **Details:** Rate limit only on PATCH; vulnerable to enumeration
- **Fix:** Apply consistent rate limiting to all auth endpoints

### 24. **Missing Sanitization of Nested JSON Fields**
- **File:** `src/services/product.service.ts:90`
- **Severity:** MEDIUM - XSS in product specs
- **Details:** `specs?: { label: string; value: string }[]` not sanitized
- **Fix:** Recursively sanitize nested objects

---

## LOW PRIORITY ISSUES 🟡

### 25. **Unused Error in Catch Block**
- **File:** `src/lib/session-fingerprint.ts:55`
- **Details:** `catch` block doesn't use error parameter
- **Fix:** Use underscore: `catch (_err) {}`

### 26. **Magic Numbers Without Context**
- **File:** `src/services/gold-rate.service.ts:69-72`
- **Details:** `rate = base * 0.94` lacks explanation
- **Fix:** Add comments explaining magic constants

### 27. **Missing JSDoc on Service Functions**
- **File:** `src/services/*.ts`
- **Details:** Public functions lack documentation
- **Fix:** Add JSDoc with @param and @returns annotations

### 28. **Non-Standard QUERY HTTP Method**
- **File:** Multiple admin API routes
- **Details:** Custom "QUERY" method instead of standard GET or POST
- **Fix:** Use standard REST conventions

### 29. **Inefficient String Matching in Fingerprinting**
- **File:** `src/lib/session-fingerprint.ts:52`
- **Details:** Unnecessary length check before timing-safe comparison
- **Fix:** Just use timing-safe comparison

### 30. **Local File Upload Not Scalable**
- **File:** `src/services/upload.service.ts:4`
- **Details:** `UPLOAD_DIR = path.join(process.cwd(), "public", "uploads")`
- **Impact:** Won't work on Vercel or multi-server setups
- **Fix:** Migrate to S3/Cloudinary

---

## SUMMARY TABLE

| Severity | Count | Key Issues |
|----------|-------|-----------|
| **CRITICAL** | 6 | Hardcoded localhost, silent audit failures, type safety violations, DoS via pagination, empty errors, unsafe PDF casts |
| **HIGH** | 5 | Console logging, email failures, fingerprint weaknesses, unvalidated enums, type erosion |
| **MEDIUM** | 10 | Hardcoded emails, in-memory rate limit, weak validation, API key exposure, inconsistent patterns, duplicate code, IDOR, XSS risks |
| **LOW** | 5 | Missing docs, magic numbers, unused errors, non-standard methods, scalability concerns |

**Total Issues Found: 26 major issues**

---

## RECOMMENDED PRIORITY FIXES

### 🚨 Fix Today (Production-Breaking)
1. **Hardcoded localhost URLs** → Use environment variables
2. **Pagination DoS** → Add bounds checking (page ≤ 1000, limit ≤ 100)
3. **Silent error swallowing** → Replace `.catch(console.error)` with proper logging

### 📋 Fix This Sprint
1. Convert `Record<string, unknown>` → typed interfaces (Order, Booking, etc.)
2. Add status enum validation on all updates
3. Remove console.log from production code paths
4. Move API keys from URL → Authorization header
5. Add timeout to all email operations with retry logic

### 🔄 Fix Next Sprint  
1. Refactor duplicate admin route logic
2. Migrate rate limiting to Redis
3. Implement structured logging instead of console
4. Add TypeScript strict mode
5. Extract and document service functions with JSDoc

### 💾 Technical Debt
1. Remove all `as unknown` type casts
2. Replace custom QUERY method with REST standards
3. Migrate file uploads to S3/CDN
4. Set up proper error monitoring (Sentry/etc.)
5. Add E2E tests for auth/CSRF flows

---

**End of Comprehensive Code Review Report**
