"""
Database seed script for CoinPay application.
Creates schema and loads transaction data + reward catalogue.

Usage: python seed.py
"""

import json
import os
from datetime import datetime
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

from models import Base, Transaction, Reward
from database import DATABASE_URL

def parse_date(date_str):
    """Parse various date formats to datetime object."""
    formats = [
        '%Y-%m-%dT%H:%M:%S.%fZ',
        '%Y-%m-%dT%H:%M:%SZ',
        '%Y-%m-%d %H:%M:%S',
        '%Y-%m-%d',
    ]
    
    for fmt in formats:
        try:
            return datetime.strptime(date_str, fmt)
        except ValueError:
            continue
    
    # Fallback: try ISO format
    try:
        return datetime.fromisoformat(date_str.replace('Z', '+00:00'))
    except:
        print(f"Warning: Could not parse date: {date_str}")
        return datetime.utcnow()

def seed_database():
    """Main seeding function."""
    load_dotenv()
    
    # Create engine
    engine = create_engine(DATABASE_URL)
    
    print("=" * 60)
    print("CoinPay Database Seed Script")
    print("=" * 60)
    
    # Drop all tables and recreate
    print("\n[1/4] Dropping existing tables...")
    Base.metadata.drop_all(bind=engine)
    print("✓ Tables dropped")
    
    print("\n[2/4] Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created")
    
    # Create session
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Load transactions from JSON
        print("\n[3/4] Loading transactions data...")
        
        # Look for transactions.json in current directory or parent
        json_path = None
        if os.path.exists('transactions.json'):
            json_path = 'transactions.json'
        elif os.path.exists('../transactions.json'):
            json_path = '../transactions.json'
        else:
            print("⚠ transactions.json not found. Skipping transaction seed.")
            print("  Place transactions.json in the backend directory or parent directory.")
            transactions_data = []
        
        if json_path:
            with open(json_path, 'r') as f:
                transactions_data = json.load(f)
            print(f"✓ Loaded {len(transactions_data)} transactions from {json_path}")
            
            # Insert transactions in batches
            batch_size = 1000
            for i in range(0, len(transactions_data), batch_size):
                batch = transactions_data[i:i + batch_size]
                
                for txn_data in batch:
                    transaction = Transaction(
                        id=txn_data.get('id', f"TXN{i}"),
                        merchant=txn_data.get('merchant', 'Unknown'),
                        amount=float(txn_data.get('amount', 0)),
                        category=txn_data.get('category', 'other'),
                        status=txn_data.get('status', 'completed'),
                        transaction_date=parse_date(txn_data.get('transaction_date', txn_data.get('date', ''))),
                        created_at=parse_date(txn_data.get('created_at', txn_data.get('date', '')))
                    )
                    db.add(transaction)
                
                db.commit()
                print(f"  ✓ Inserted batch {i // batch_size + 1} ({min(i + batch_size, len(transactions_data))}/{len(transactions_data)})")
        
        # Seed rewards catalogue
        print("\n[4/4] Seeding rewards catalogue...")
        
        rewards = [
            Reward(
                name="Amazon Gift Card ₹500",
                description="Get ₹500 Amazon gift card for your shopping",
                coin_cost=500,
                image_url="/rewards/amazon.png",
                available=True
            ),
            Reward(
                name="Starbucks Coffee Voucher",
                description="Enjoy a free coffee at Starbucks",
                coin_cost=200,
                image_url="/rewards/starbucks.png",
                available=True
            ),
            Reward(
                name="Movie Ticket",
                description="One movie ticket at PVR Cinemas",
                coin_cost=300,
                image_url="/rewards/movie.png",
                available=True
            ),
            Reward(
                name="Cashback ₹500",
                description="Direct cashback to your account",
                coin_cost=250,
                image_url="/rewards/cashback.png",
                available=True
            ),
            Reward(
                name="Fuel Voucher ₹400",
                description="Fuel voucher for any petrol pump",
                coin_cost=400,
                image_url="/rewards/fuel.png",
                available=True
            ),
            Reward(
                name="Dining Voucher ₹500",
                description="₹500 voucher at partner restaurants",
                coin_cost=350,
                image_url="/rewards/dining.png",
                available=True
            ),
        ]
        
        for reward in rewards:
            db.add(reward)
        
        db.commit()
        print(f"✓ Created {len(rewards)} rewards")
        
        # Print summary
        print("\n" + "=" * 60)
        print("Seed Summary:")
        print("=" * 60)
        
        transaction_count = db.query(Transaction).count()
        reward_count = db.query(Reward).count()
        
        print(f"Transactions: {transaction_count}")
        print(f"Rewards: {reward_count}")
        
        # Calculate sample coin balance
        if transaction_count > 0:
            from sqlalchemy import func
            total_completed = db.query(func.sum(Transaction.amount)).filter(
                Transaction.status == "completed"
            ).scalar() or 0
            sample_coins = int(total_completed // 100)
            print(f"Sample Coin Balance: {sample_coins} coins")
        
        print("\n✅ Database seeded successfully!")
        print("=" * 60)
        
    except Exception as e:
        print(f"\n❌ Error during seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
