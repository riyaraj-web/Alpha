"""
Generate 10,000 sample transactions for testing
Run this if transactions.json was not provided
"""

import json
import random
from datetime import datetime, timedelta

# Sample data
MERCHANTS = {
    'groceries': ['Big Bazaar', 'DMart', 'Reliance Fresh', 'More Supermarket', 'Spencer\'s', 'Nature\'s Basket'],
    'dining': ['Domino\'s Pizza', 'McDonald\'s', 'KFC', 'Subway', 'Cafe Coffee Day', 'Starbucks', 'Pizza Hut'],
    'transport': ['Uber', 'Ola', 'Rapido', 'BMTC Bus Pass', 'Metro Card Recharge', 'Indian Oil Petrol'],
    'shopping': ['Amazon', 'Flipkart', 'Myntra', 'Nykaa', 'Ajio', 'Lifestyle', 'Westside'],
    'utilities': ['Electricity Bill', 'Water Bill', 'Gas Cylinder', 'Mobile Recharge', 'Broadband', 'DTH Recharge'],
    'entertainment': ['BookMyShow', 'Netflix', 'Amazon Prime', 'Spotify', 'Disney+ Hotstar', 'YouTube Premium'],
    'healthcare': ['Apollo Pharmacy', 'MedPlus', '1mg', 'Practo', 'Narayana Health', 'Manipal Hospital'],
    'education': ['Udemy', 'Coursera', 'BYJU\'S', 'Unacademy', 'Khan Academy', 'Skillshare'],
    'travel': ['MakeMyTrip', 'Cleartrip', 'Goibibo', 'Airbnb', 'OYO Rooms', 'Treebo Hotels'],
    'other': ['General Store', 'Local Shop', 'ATM Withdrawal', 'Bank Charges', 'Miscellaneous']
}

STATUSES = ['completed', 'pending', 'failed']
STATUS_WEIGHTS = [0.85, 0.10, 0.05]  # 85% completed, 10% pending, 5% failed

def generate_transactions(count=10000):
    transactions = []
    
    # Start from 2 years ago
    start_date = datetime.now() - timedelta(days=730)
    
    for i in range(count):
        # Random category
        category = random.choice(list(MERCHANTS.keys()))
        merchant = random.choice(MERCHANTS[category])
        
        # Random amount based on category
        amount_ranges = {
            'groceries': (200, 5000),
            'dining': (150, 2500),
            'transport': (50, 1500),
            'shopping': (500, 15000),
            'utilities': (300, 3000),
            'entertainment': (99, 999),
            'healthcare': (200, 5000),
            'education': (499, 4999),
            'travel': (1000, 25000),
            'other': (100, 2000)
        }
        
        min_amt, max_amt = amount_ranges[category]
        amount = round(random.uniform(min_amt, max_amt), 2)
        
        # Random status
        status = random.choices(STATUSES, weights=STATUS_WEIGHTS)[0]
        
        # Random date within the 2-year range
        days_offset = random.randint(0, 730)
        transaction_date = start_date + timedelta(days=days_offset)
        
        # Add some random time
        transaction_date = transaction_date.replace(
            hour=random.randint(0, 23),
            minute=random.randint(0, 59),
            second=random.randint(0, 59)
        )
        
        transaction = {
            'id': f'TXN{str(i+1).zfill(6)}',
            'merchant': merchant,
            'amount': amount,
            'category': category,
            'status': status,
            'transaction_date': transaction_date.isoformat() + 'Z',
            'created_at': transaction_date.isoformat() + 'Z'
        }
        
        transactions.append(transaction)
    
    # Sort by date (most recent first)
    transactions.sort(key=lambda x: x['transaction_date'], reverse=True)
    
    return transactions

if __name__ == '__main__':
    print('Generating 10,000 sample transactions...')
    transactions = generate_transactions(10000)
    
    with open('transactions.json', 'w') as f:
        json.dump(transactions, f, indent=2)
    
    print(f'✅ Generated {len(transactions)} transactions')
    print('📁 Saved to transactions.json')
    
    # Print some stats
    total_amount = sum(t['amount'] for t in transactions if t['status'] == 'completed')
    total_coins = int(total_amount // 100)
    
    print(f'\nStats:')
    print(f'  Total completed transactions: {sum(1 for t in transactions if t["status"] == "completed")}')
    print(f'  Total amount: ₹{total_amount:,.2f}')
    print(f'  Total coins earned: {total_coins:,}')
