# Product Assumptions

This document captures the product decisions made where the brief was ambiguous or left room for interpretation.

## Transactions

1. **Transaction Status**: Assumed three status types:
   - `completed`: Successfully processed payment
   - `pending`: Payment in progress
   - `failed`: Payment failed or declined
   
2. **Date Range Filtering**: Defaults to "All Time" but provides quick filters for Last 30 Days, Last 90 Days, This Year, etc.

3. **Amount Range**: Assumed INR currency throughout (₹) with amounts ranging from small (₹50) to large (₹50,000+) transactions.

4. **Categories**: Inferred from transaction data - groceries, dining, transport, shopping, utilities, entertainment, healthcare, education, travel, and other.

5. **Transaction Details**: Assumed each transaction should show:
   - Merchant name and category
   - Amount and status
   - Date and time
   - Transaction ID
   - Payment method (implied as credit card)

## Rewards System

1. **Coin Calculation**: 
   - 1 coin = ₹100 spent
   - Only successful/completed transactions earn coins
   - Fractional amounts are floored (₹150 = 1 coin, not 1.5)

2. **Coin Cap Per Transaction**: Set at 500 coins per transaction (₹50,000 spending cap for coin earning per transaction).

3. **Reward Catalogue**: Created 6 rewards:
   - Amazon Gift Card (500 coins)
   - Starbucks Coffee Voucher (200 coins)
   - Movie Ticket (300 coins)
   - Cashback ₹500 (250 coins)
   - Fuel Voucher (400 coins)
   - Dining Voucher (350 coins)

4. **Redemption Flow**:
   - User selects reward from catalogue
   - Confirmation modal shows coin cost and remaining balance
   - Upon confirmation, API call processes redemption
   - Balance updates optimistically, rolls back on failure
   - Success/error messages displayed prominently

5. **Redemption Validation**: Backend validates:
   - User has sufficient coins
   - Reward exists and is available
   - Returns 400 for insufficient balance, 404 for invalid reward

## Analytics

1. **Category Breakdown**: Pie chart showing percentage distribution across all categories for filtered transactions.

2. **Monthly Trend**: Line chart showing spending over time, grouped by month. Shows last 12 months by default.

3. **Chart Interactivity**: 
   - Clicking a category slice filters the transaction table to that category
   - Clicking a month point filters to that month's date range
   - Clear visual feedback for active filters

4. **Empty States**: When no transactions match filters, show helpful empty state message.

## UI/UX Decisions

1. **Layout**: Dashboard layout with:
   - Top navigation with coin balance always visible
   - Main content area split between analytics (top) and transactions (bottom)
   - Rewards accessible via navigation

2. **Mobile Experience**: 
   - Stacked layout on mobile (charts above table)
   - Horizontal scroll for table on small screens with sticky first column
   - Bottom sheet for transaction details on mobile vs modal on desktop

3. **Color Scheme**: 
   - Primary: Blue (#2563eb) for actions and links
   - Success: Green for completed transactions
   - Warning: Yellow for pending
   - Error: Red for failed transactions
   - Neutral grays for backgrounds and borders

4. **Loading States**: Skeleton loaders for initial data fetch, spinner for filter updates.

5. **Error Handling**: 
   - Toast notifications for transient errors
   - Inline error messages for form validation
   - Fallback UI for catastrophic failures

## Data Assumptions

1. **Data Volume**: Built to handle 10,000+ transactions efficiently with server-side pagination and filtering.

2. **Data Quality**: Assumed some data cleanup needed:
   - Consistent date format parsing
   - Category normalization
   - Currency formatting

3. **User Context**: Single-user application (no multi-user authentication assumed for this prototype).

4. **Historical Data**: Transactions span multiple years, analytics should handle this gracefully.
