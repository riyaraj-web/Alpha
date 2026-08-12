# Testing Guide

Quick manual testing checklist before deployment.

## Prerequisites

- Backend running at http://localhost:8000
- Frontend running at http://localhost:3000
- Database seeded with data

## Backend API Tests

### 1. Health Check
```bash
curl http://localhost:8000/
```
**Expected:** `{"message": "CoinPay API", "version": "1.0.0"}`

### 2. Get Transactions (Paginated)
```bash
curl "http://localhost:8000/api/transactions?page=1&limit=10"
```
**Expected:** JSON with `data`, `total`, `page`, `pages`

### 3. Get Single Transaction
```bash
curl http://localhost:8000/api/transactions/TXN000001
```
**Expected:** Single transaction object

### 4. Get Coin Balance
```bash
curl http://localhost:8000/api/rewards/balance
```
**Expected:** `{"total_coins": X, "coins_spent": Y, "current_balance": Z}`

### 5. Get Rewards Catalogue
```bash
curl http://localhost:8000/api/rewards/catalogue
```
**Expected:** Array of 6 rewards

### 6. Category Analytics
```bash
curl http://localhost:8000/api/analytics/category
```
**Expected:** Array with category spending breakdown

### 7. Monthly Analytics
```bash
curl http://localhost:8000/api/analytics/monthly
```
**Expected:** Array with monthly spending trends

### 8. Filter Transactions
```bash
curl "http://localhost:8000/api/transactions?category=groceries&status=completed&page=1&limit=5"
```
**Expected:** Filtered transaction list

### 9. Search Merchant
```bash
curl "http://localhost:8000/api/transactions?merchant=Amazon&page=1&limit=5"
```
**Expected:** Transactions matching "Amazon"

### 10. Sort Transactions
```bash
curl "http://localhost:8000/api/transactions?sort_by=amount&sort_order=desc&page=1&limit=5"
```
**Expected:** Transactions sorted by amount (highest first)

---

## Frontend Manual Tests

### Dashboard Page (/)

#### Visual Tests
- [ ] Header shows "CoinPay Dashboard" title
- [ ] Coin balance displays in header (should be ~284,000 coins)
- [ ] Two charts visible: Category pie chart and Monthly trend
- [ ] Transactions table shows data
- [ ] Table has sticky header on scroll

#### Interaction Tests
- [ ] **Search:** Type "Amazon" in merchant search
  - Should filter transactions in real-time (300ms debounce)
- [ ] **Category filter:** Select "groceries" from dropdown
  - Table should show only grocery transactions
- [ ] **Status filter:** Select "completed"
  - Table should update
- [ ] **Clear filters:** Click "Clear" button
  - All filters reset
- [ ] **Sort by amount:** Click "Amount" column header
  - Table should sort ascending, click again for descending
  - Arrow indicator should show sort direction
- [ ] **Sort by date:** Click "Date" column header
  - Table should sort by date
- [ ] **Row click:** Click any transaction row
  - Modal should open with transaction details
- [ ] **Modal close:** Press Escape key
  - Modal should close
- [ ] **Chart interaction:** Click a category slice in pie chart
  - Transactions table should filter to that category
- [ ] **Pagination:** Click "Next" button
  - Should load page 2 of transactions
- [ ] **Pagination info:** Check page info displays "Page 2 of X"

#### Keyboard Navigation
- [ ] Tab through table rows
  - Focus indicator visible
- [ ] Arrow up/down in table
  - Focus moves between rows
- [ ] Enter on focused row
  - Opens transaction detail modal
- [ ] Tab in modal
  - Focus stays within modal (focus trap)
- [ ] Escape in modal
  - Closes modal, returns focus to table

### Rewards Page (/rewards)

#### Visual Tests
- [ ] Header shows "Rewards Catalogue"
- [ ] Coin balance displays
- [ ] 6 reward cards visible in grid
- [ ] Each card shows name, description, coin cost, and Redeem button
- [ ] Cards with insufficient coins show "Insufficient Coins" badge
- [ ] Disabled cards are visually dimmed

#### Interaction Tests
- [ ] **Click affordable reward:** Click "Redeem" on a reward you can afford
  - Confirmation modal opens
  - Shows reward details, coin cost, current balance, remaining balance
  - Shows warning "This action cannot be undone"
- [ ] **Confirm redemption:** Click "Confirm Redemption" button
  - Button text changes to "Redeeming..."
  - Coin balance updates optimistically (decreases immediately)
  - Success message appears: "Successfully redeemed [Reward Name]"
  - Modal closes automatically
  - Coin balance in header updates
  - Pending note shows temporarily
- [ ] **Cancel redemption:** Click "Redeem", then "Cancel"
  - Modal closes without changes
- [ ] **Insufficient coins:** Click "Redeem" on expensive reward
  - Button should be disabled (can't click)
- [ ] **Back to dashboard:** Click "← Back to Dashboard"
  - Navigates to main dashboard page

#### Error Handling
- [ ] **Test rollback:** (Requires backend manipulation)
  - Trigger a failed redemption
  - Optimistic balance should roll back
  - Error message should display

---

## Responsive Tests

### Mobile (360px width)
- [ ] Dashboard layout stacks vertically
- [ ] Charts display correctly (might need horizontal scroll)
- [ ] Table has horizontal scroll with sticky first column
- [ ] Filters stack vertically
- [ ] Search input full width
- [ ] Modal takes full screen on mobile
- [ ] Reward cards stack in single column

### Tablet (768px width)
- [ ] Charts display side-by-side (if screen wide enough)
- [ ] Table shows all columns
- [ ] Filters wrap appropriately
- [ ] Reward cards show 2 columns

### Desktop (1440px+)
- [ ] Dashboard centered with max-width
- [ ] All content well-spaced
- [ ] Reward cards show 3 columns

---

## Performance Tests

### Large Dataset Handling
- [ ] **10,000 transactions:** Table should load without lag
  - Initial render under 1 second
  - Scrolling is smooth
  - Sorting completes in under 500ms
- [ ] **Filter performance:** Applying multiple filters
  - Should complete in under 1 second
  - Loading indicator shows during fetch
- [ ] **Search debouncing:** Type quickly in search
  - Only last search term triggers API call
  - No lag while typing

### Network Simulation
- [ ] **Slow 3G:** Throttle network in DevTools
  - Loading states visible
  - No broken UI during loading
- [ ] **Offline:** Disconnect network
  - Appropriate error messages
  - No unhandled errors in console

---

## Accessibility Tests

### Keyboard Only
- [ ] Navigate entire app without mouse
- [ ] All interactive elements reachable via Tab
- [ ] Visible focus indicators
- [ ] Escape key closes modals
- [ ] Enter activates buttons/links

### Screen Reader (Optional)
- [ ] Table has proper role attributes
- [ ] Modal announces correctly
- [ ] Form inputs have labels
- [ ] Status updates announced

---

## Browser Compatibility

Test in:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

---

## Edge Cases

### Empty States
- [ ] **No filtered results:** Apply filter that matches nothing
  - "No transactions found" message displays
- [ ] **No rewards available:** (Would require backend change)
  - Empty state shows

### Boundary Values
- [ ] **Page 1 pagination:** Previous button disabled
- [ ] **Last page pagination:** Next button disabled
- [ ] **Zero coin balance:** (Would require spending all coins)
  - All rewards show as unaffordable

### Error States
- [ ] **Backend down:** Stop backend server
  - Frontend shows error message
  - No unhandled errors
  - Retry mechanism or helpful message
- [ ] **Invalid transaction ID:** Navigate to `/api/transactions/INVALID`
  - 404 error handled gracefully

---

## Security Tests

### Input Validation
- [ ] **SQL injection attempt:** Try searching for `'; DROP TABLE transactions;--`
  - Should be safely escaped (no SQL execution)
- [ ] **XSS attempt:** Try merchant name with `<script>alert('XSS')</script>`
  - Should be sanitized (no script execution)

### CORS
- [ ] **Cross-origin request:** Try API call from different domain
  - Should be blocked unless domain in CORS_ORIGINS

---

## Automated Testing (If Implemented)

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

---

## Success Criteria

All tests passing = Ready for deployment ✅

**Time estimate:** 30-45 minutes for full manual test suite
