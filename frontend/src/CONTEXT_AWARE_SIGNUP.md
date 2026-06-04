# Context-Aware Signup Implementation Guide

## Overview
The frontend signup has been updated to support context-specific roles for three user types:
- **Freelance** - Homeowners, Designers, Factory owners
- **Staff** - IKVerse internal staff (Admin, Sales, Support)
- **Company** - SaaS company tenants (Project Manager, Site Supervisor, Accounts, Org Support)

## Updated Features

### 1. **New Signup Routes**
```
/signup              → Freelance signup (default)
/staff/signup        → IKVerse staff signup
/company/signup      → Company admin signup
```

### 2. **Context-Aware Role Selector**
- New component: `ContextAwareRoleSelector`
- Shows only roles available for the current context
- Displays role descriptions
- Features role icons and visual selection

### 3. **Updated Role System**

#### Freelance Context (/)
- ✅ Homeowner - Property owner
- ✅ Designer - Interior designer/architect
- ✅ Factory - Modular factory owner

#### Staff Context (/staff)
- ✅ Super Admin - Full platform control
- ✅ Marketing & Sales - Ad/promotion management
- ✅ Product Support - Platform-level support

#### Company Context (/company)
- ✅ Project Admin/Manager - Company highest role
- ✅ Site Supervisor - On-ground execution
- ✅ Accounting & Billing - Finance team
- ✅ Customer Support - Company support team

## Files Changed

### New Files
1. **src/components/auth/parts/ContextAwareRoleSelector.tsx**
   - Context-aware role selection UI
   - Shows only roles for current context
   - Displays descriptions and icons

### Updated Files
1. **src/types/auth.ts**
   - Extended `UserRole` type to include all 10 roles
   - Added `ROLES_BY_CONTEXT` mapping
   - Added `ROLE_DESCRIPTIONS` for each role
   - Updated `ROLE_LABELS` with full descriptions

2. **src/components/auth/forms/SignupForm.tsx**
   - Updated schema to accept all 10 roles
   - Detects context from URL using `detectContextFromUrl()`
   - Uses `ContextAwareRoleSelector` instead of simple button grid
   - Sets default role based on context
   - Updated all `navigate()` calls to use `buildPath()`

3. **src/pages/Signup.tsx**
   - Imported `useContextPath` hook
   - Updated navigation to use `buildPath()`

## How It Works

### Role Selection Logic
```typescript
// Signup form auto-detects context from URL
const context = detectContextFromUrl(window.location.href);

// Sets default role from available roles for that context
defaultValues: {
  role: ROLES_BY_CONTEXT[context]?.[0] || 'homeowner'
}

// Role selector shows only roles for the context
<ContextAwareRoleSelector
  context={context}
  selectedRole={selectedRole}
  onRoleChange={(role) => setValue('role', role)}
/>
```

### Navigation Flow
```
User visits /staff/signup
  ↓
Frontend detects context = "staff"
  ↓
Shows roles: Admin, Sales, Support
  ↓
User selects Admin
  ↓
Form submits with role="ADMIN"
  ↓
Backend assigns ADMIN role via Auth0
  ↓
Redirects to /staff/dashboard
```

## Testing Checklist

### Freelance Context
- [ ] Navigate to `/signup`
- [ ] Verify 3 roles shown: Homeowner, Designer, Factory
- [ ] Select each role and verify description changes
- [ ] Complete signup with role
- [ ] Verify redirects to `/dashboard`

### Staff Context
- [ ] Navigate to `/staff/signup`
- [ ] Verify 3 roles shown: Admin, Sales, Support
- [ ] Select each role and verify description changes
- [ ] Complete signup with role
- [ ] Verify redirects to `/staff/dashboard`

### Company Context
- [ ] Navigate to `/company/signup`
- [ ] Verify 4 roles shown: Project Manager, Site Supervisor, Accounts, Support
- [ ] Select each role and verify description changes
- [ ] Complete signup with role
- [ ] Verify redirects to `/company/dashboard`

### Cross-Context Navigation
- [ ] Start signup at `/signup`, cancel → verify can navigate to `/staff/signup`
- [ ] Role selection context persists correctly
- [ ] Form validation works for all roles

### Signup Flow
- [ ] Email/password validation works
- [ ] Mobile number validation works for 10 digits
- [ ] OTP verification flows work
- [ ] Successful signup creates account with correct role
- [ ] Auto-login after signup works
- [ ] Redirects to correct dashboard path

## Role Mapping to Backend

When signup completes, role is converted to uppercase:
```
Frontend: role="admin"
Backend receives: role="ADMIN"
Auth0 assignment: ADMIN (ProjectRoleDB created)
```

All 10 roles are now properly mapped in backend:
- `app/config/rbac_policy.py` has `PolicyRole` enum
- Auth0 custom actions assign role to token
- Backend validates role in requests

## API Integration

### Signup API Call
```typescript
await AuthAPI.signup({
  email: formData.email,
  password: formData.password,
  role: formData.role.toUpperCase(),  // e.g., "ADMIN", "PROJECT_MANAGER"
  first_name: formData.firstName,
  last_name: formData.lastName,
  mobile: `${formData.mobileCountryCode}${formData.mobileNumber}`,
  city: formData.city,
  otp_verification_id: verifiedId,
});
```

The backend handles role assignment via:
1. Creates user in Auth0
2. Assigns role via Management API
3. Maps context in database
4. Returns success

## Future Enhancements

1. **Admin Panel** - Super Admin can create users for other contexts
2. **Company Invites** - Project Manager can invite team members
3. **Role Switching** - Users can switch contexts if authorized
4. **Role Hierarchy** - Define permissions per context/role combo
5. **Audit Logging** - Track signup by context and role

## Troubleshooting

### Wrong roles showing?
- Check URL path - verify `/staff`, `/company`, or `/` prefix
- Context detection happens in component initialization
- Hard refresh if cached

### Signup failing with role?
- Verify role is in the 10 supported roles
- Check backend Auth0 Management API token
- Review `AuthAPI.signup()` for errors

### Redirecting to wrong dashboard?
- Check `buildPath()` utility is being used
- Verify `useContextPath()` hook returns correct context
- Ensure Auth0 response contains role claim

## References
- Document: IKVerse Login Hierarchy.docx
- Backend RBAC: `app/config/rbac_policy.py`
- Frontend context utilities: `src/lib/context.ts`
- Role definitions: `src/types/auth.ts`
