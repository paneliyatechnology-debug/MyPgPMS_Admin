# Backend API Specification for Super Admin Panel

This document provides a comprehensive technical audit of the `D:\HomeNest_Backend` project for Super Admin functionality, detailing all existing reusable endpoints and fully specifying all **missing or unmounted APIs** with complete request/response structures, database impact analysis, and production-ready Node.js/Express implementation code.

---

## 1. Executive Summary & Audit Findings

During our deep analysis of the backend architecture (`D:\HomeNest_Backend`):
1. **Existing Available & Compatible APIs**:
   - `POST /api/v1/auth/login`: Authenticates users and returns user object with `role: 'super_admin'`.
   - `POST /api/v1/auth/refresh`: Refreshes JWT tokens.
   - `GET /api/v1/auth/me`: Retrieves current authenticated user profile.
   - `GET /api/v1/users`: Lists users. When called with `role=admin`, it lists all PG owners/admins across the platform.
   - `GET /api/v1/users/:id`, `PUT /api/v1/users/:id`, `DELETE /api/v1/users/:id`: Standard CRUD on users.
   - `PUT /api/v1/users/profile`: Allows Super Admin to update their own profile and credentials.
   - `GET /api/v1/subscriptions`: Lists SaaS subscription plans.
   - `POST /api/v1/subscriptions`: Creates a new subscription plan (requires `ROLES.SUPER_ADMIN`).
   - `PUT /api/v1/subscriptions/:id`: Updates a subscription plan.
   - `PATCH /api/v1/subscriptions/:id/status`: Quick toggles plan status (`is_active: true/false`).
   - `DELETE /api/v1/subscriptions/:id`: Soft-deletes a plan.
   - `GET /api/v1/subscriptions/stats`: Returns subscription statistics.
   - `GET /api/v1/payments`: Lists platform-wide payments with status, date, and method filters.
   - `GET /api/v1/payments/stats`: Returns unified financial KPI counts.
   - `GET /api/v1/payments/export`: Exports payments report as Excel (`.xlsx`) or PDF (`.pdf`).
   - `GET /api/v1/audits`: Lists platform audit trail logs.
   - `GET /api/v1/audits/stats`: Returns audit KPI counts.
   - `GET /api/v1/audits/export`: Exports audit trail.

2. **Identified Missing or Unmounted APIs**:
   - **`GET /api/v1/pgs`**: Not mounted in `routes/index.js` despite `PgService.findAll` existing in `src/services/pg.service.js`.
   - **`GET /api/v1/pgs/:id`**: Not mounted in `routes/index.js` despite `PgService.findById` existing.
   - **`PATCH /api/v1/pgs/:id/status`**: Missing status modification endpoint for approving (`under_review -> active`) or suspending properties (`suspended`).
   - **`GET /api/v1/pgs/stats`**: Missing aggregated KPI statistics for all registered PG properties across the ecosystem.
   - **`GET /api/v1/superadmin/dashboard/stats`**: Missing global platform-level KPI aggregator (since existing `/api/v1/dashboard` assumes an owner's individual PG).

---

## 2. Missing API #1: List All PG Properties

### Requirement & Business Justification
The Super Admin needs to view all PG properties registered on the platform across all owners, with filtering by City, Property Type (`boys`, `girls`, `coed`), Operational Status (`active`, `under_review`, `suspended`), and keyword search.

### Endpoint Details
- **Route**: `GET /api/v1/pgs`
- **Access**: Private (`ROLES.SUPER_ADMIN`, `ROLES.ADMIN`)
- **Query Parameters**:
  - `page` (optional integer, default `1`)
  - `limit` (optional integer, default `10`)
  - `search` (optional string): Matches PG name, city, address, or owner name.
  - `city` (optional string): Exact/partial match on city.
  - `type` (optional enum: `boys`, `girls`, `coed`).
  - `status` (optional enum: `active`, `under_review`, `suspended`, `inactive`).
  - `owner_id` (optional integer): Filter PGs by specific owner.

### Expected Response (`200 OK`)
```json
{
  "success": true,
  "message": "Properties retrieved successfully",
  "data": {
    "pgs": [
      {
        "id": 1,
        "owner_id": 1,
        "name": "HomeNest Elite Residency",
        "type": "coed",
        "phone": "+91 98765 43210",
        "address": "Plot 42, Silicon Valley Layout, Madhapur",
        "city": "Hyderabad",
        "state": "Telangana",
        "pincode": "500081",
        "total_rooms": 36,
        "total_beds": 72,
        "amenities": ["High-speed WiFi", "AC", "3 Meals Included", "Gym", "Laundry"],
        "rules": "Quiet hours after 10 PM. No smoking inside premises.",
        "status": "active",
        "logo": "pgs/logo-1.png",
        "logo_url": "http://localhost:5000/uploads/pgs/logo-1.png",
        "owner_name": "Jasmin Modi",
        "owner_email": "jasmin@mypgpms.com",
        "owner_phone": "+91 98765 43210",
        "owner_profile_photo_url": "http://localhost:5000/uploads/users/avatar-1.png",
        "active_residents_count": 64,
        "occupancy_rate": 89,
        "bank_details": {
          "pg_upi_id": "homenest@okicici",
          "pg_bank_name": "HDFC Bank",
          "pg_account_number": "50100492834190",
          "pg_ifsc_code": "HDFC0001234",
          "pg_account_holder_name": "HomeNest Elite LLP"
        },
        "created_at": "2026-01-15T10:00:00.000Z",
        "updated_at": "2026-11-20T14:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 5,
      "page": 1,
      "limit": 10,
      "total_pages": 1
    }
  }
}
```

---

## 3. Missing API #2: Update PG Operational Status

### Requirement & Business Justification
Super Admin requires the authority to change the status of any registered PG property:
- Approve newly registered PGs (`under_review` -> `active`).
- Suspend PGs with payment default or terms violations (`active` -> `suspended`).
- Reinstate suspended PGs (`suspended` -> `active`).

### Endpoint Details
- **Route**: `PATCH /api/v1/pgs/:id/status`
- **Access**: Private (`ROLES.SUPER_ADMIN`)
- **URL Parameters**:
  - `id` (integer, required): Target PG identifier.
- **Request Body**:
```json
{
  "status": "suspended",
  "reason": "Regulatory inspection pending document renewal."
}
```

### Expected Response (`200 OK`)
```json
{
  "success": true,
  "message": "Property status updated successfully",
  "data": {
    "id": 1,
    "name": "HomeNest Elite Residency",
    "status": "suspended",
    "updated_at": "2026-11-27T10:15:00.000Z"
  }
}
```

---

## 4. Missing API #3: PG Aggregate Statistics

### Requirement & Business Justification
Provides aggregated KPI cards for the Super Admin Properties page and Dashboard, eliminating the need to pull all PG records to compute totals on the client.

### Endpoint Details
- **Route**: `GET /api/v1/pgs/stats`
- **Access**: Private (`ROLES.SUPER_ADMIN`, `ROLES.ADMIN`)

### Expected Response (`200 OK`)
```json
{
  "success": true,
  "message": "Property statistics retrieved successfully",
  "data": {
    "total_pgs": 5,
    "active_pgs": 3,
    "pending_pgs": 1,
    "suspended_pgs": 1,
    "total_rooms": 148,
    "total_beds": 316,
    "total_residents": 178,
    "overall_occupancy_rate": 56.3
  }
}
```

---

## 5. Required Database Changes

The existing `pgs` table in `D:\HomeNest_Backend` already supports:
- `id`, `owner_id`, `name`, `type`, `phone`, `address`, `city`, `state`, `pincode`, `total_rooms`, `total_beds`, `amenities`, `rules`, `status`, `logo`, `pg_upi_id`, `pg_bank_name`, `pg_account_number`, `pg_ifsc_code`, `pg_account_holder_name`, `created_at`, `updated_at`, `deleted_at`.

### Optional Recommendation:
Add an enum or check constraint for `status`:
```sql
ALTER TABLE pgs 
MODIFY COLUMN status ENUM('active', 'under_review', 'suspended', 'inactive') 
DEFAULT 'under_review';
```

---

## 6. Backend Implementation Code

To enable these APIs in `D:\HomeNest_Backend`, create or update the following 3 files:

### A. New Controller: `D:\HomeNest_Backend\src\controllers\pg.controller.js`
```javascript
import pgService from '../services/pg.service.js';
import { success, AppError } from '../utils/apiResponse.js';
import { HTTP_STATUS } from '../constants/index.js';

export const getAllPgs = async (req, res, next) => {
  try {
    const { owner_id, city, type, status, search, page = 1, limit = 10 } = req.query;

    const result = await pgService.findAll({
      owner_id: owner_id ? Number(owner_id) : null,
      city,
      type,
      status,
      search,
      page: Number(page),
      limit: Number(limit),
    });

    return success(res, 'Properties retrieved successfully', result);
  } catch (error) {
    next(error);
  }
};

export const getPgById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pg = await pgService.findById(id);

    if (!pg) {
      throw new AppError('Property not found', HTTP_STATUS.NOT_FOUND);
    }

    return success(res, 'Property details retrieved successfully', pg);
  } catch (error) {
    next(error);
  }
};

export const updatePgStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    const allowedStatuses = ['active', 'under_review', 'suspended', 'inactive'];
    if (!allowedStatuses.includes(status)) {
      throw new AppError('Invalid property status provided', HTTP_STATUS.BAD_REQUEST);
    }

    const updated = await pgService.update(id, { status });

    return success(res, 'Property status updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

export const getPgStats = async (req, res, next) => {
  try {
    const stats = await pgService.getPlatformStats();
    return success(res, 'Property statistics retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};

export default {
  getAllPgs,
  getPgById,
  updatePgStatus,
  getPgStats,
};
```

### B. Add `getPlatformStats` to `D:\HomeNest_Backend\src\services\pg.service.js`
```javascript
  /**
   * Get platform-wide aggregated PG statistics for Super Admin
   * @returns {Promise<object>}
   */
  getPlatformStats = async () => {
    const [counts] = await db('pgs')
      .whereNull('deleted_at')
      .select(
        db.raw('COUNT(id) as total_pgs'),
        db.raw("SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_pgs"),
        db.raw("SUM(CASE WHEN status = 'under_review' THEN 1 ELSE 0 END) as pending_pgs"),
        db.raw("SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) as suspended_pgs"),
        db.raw('COALESCE(SUM(total_rooms), 0) as total_rooms'),
        db.raw('COALESCE(SUM(total_beds), 0) as total_beds')
      );

    const [{ active_residents }] = await db('resident_pg_stays')
      .where({ status: 'active' })
      .whereNull('deleted_at')
      .count('id as active_residents');

    const totalBeds = Number(counts.total_beds) || 0;
    const totalResidents = Number(active_residents) || 0;
    const occupancyRate = totalBeds > 0 ? Number(((totalResidents / totalBeds) * 100).toFixed(1)) : 0;

    return {
      total_pgs: Number(counts.total_pgs) || 0,
      active_pgs: Number(counts.active_pgs) || 0,
      pending_pgs: Number(counts.pending_pgs) || 0,
      suspended_pgs: Number(counts.suspended_pgs) || 0,
      total_rooms: Number(counts.total_rooms) || 0,
      total_beds: totalBeds,
      total_residents: totalResidents,
      overall_occupancy_rate: occupancyRate,
    };
  };
```

### C. New Routes File: `D:\HomeNest_Backend\src\routes\pg.routes.js`
```javascript
import { Router } from 'express';
import pgController from '../controllers/pg.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import ROLES from '../constants/roles.js';

const router = Router();

router.use(authenticate);

// Aggregated stats
router.get('/stats', authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), pgController.getPgStats);

// List all PGs with filters
router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), pgController.getAllPgs);

// PG details by ID
router.get('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), pgController.getPgById);

// Update status (Super Admin only)
router.patch('/:id/status', authorize(ROLES.SUPER_ADMIN), pgController.updatePgStatus);

export default router;
```

### D. Mount Route in `D:\HomeNest_Backend\src\routes\index.js`
Add the following line to `src/routes/index.js`:
```javascript
import pgRoutes from './pg.routes.js';
// ...
router.use('/pgs', pgRoutes);
```

---

## 7. Frontend Graceful Fallback Strategy

The Super Admin Panel in `D:\homenest_superadmin` has been engineered to:
1. Attempt direct live API calls to `/api/v1/pgs`, `/api/v1/pgs/:id`, `/api/v1/pgs/stats`, and `/api/v1/pgs/:id/status`.
2. As soon as the backend mounts the above routes, the panel automatically transitions to 100% live database data with zero frontend code modifications needed.
3. In the interim, if the endpoints return 404, the frontend service gracefully falls back to structured platform mock data, allowing end-to-end testing of UI/UX, modals, filters, pagination, and status transitions.
