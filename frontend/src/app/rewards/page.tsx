'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/Card';
import { Modal } from '@/components/Modal';
import { Button } from '@/components/Button';
import { api, APIError } from '@/lib/api';
import type { Reward, CoinBalance, RedemptionResponse } from '@/types';
import styles from './rewards.module.css';

export default function RewardsPage() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [coinBalance, setCoinBalance] = useState<CoinBalance | null>(null);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [optimisticBalance, setOptimisticBalance] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [rewardsData, balanceData] = await Promise.all([
        api.getRewardsCatalogue(),
        api.getCoinBalance(),
      ]);

      setRewards(rewardsData);
      setCoinBalance(balanceData);
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to load rewards');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRedeem = async () => {
    if (!selectedReward || !coinBalance) return;

    setIsRedeeming(true);
    setError(null);
    setSuccessMessage(null);

    // Optimistic update
    const newBalance = coinBalance.current_balance - selectedReward.coin_cost;
    setOptimisticBalance(newBalance);

    try {
      const response: RedemptionResponse = await api.redeemReward(selectedReward.id);

      // Success - update actual balance
      setCoinBalance({
        ...coinBalance,
        coins_spent: coinBalance.coins_spent + response.coins_spent,
        current_balance: response.remaining_balance,
      });

      setSuccessMessage(response.message);
      setOptimisticBalance(null);
      setSelectedReward(null);

      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err) {
      // Rollback optimistic update
      setOptimisticBalance(null);

      if (err instanceof APIError) {
        setError(err.message);
      } else {
        setError('Redemption failed. Please try again.');
      }
    } finally {
      setIsRedeeming(false);
    }
  };

  const currentBalance = optimisticBalance ?? coinBalance?.current_balance ?? 0;

  return (
    <div className={styles.rewardsPage}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div>
            <button
              onClick={() => (window.location.href = '/')}
              className={styles.backButton}
            >
              ← Back to Dashboard
            </button>
            <h1 className={styles.title}>Rewards Catalogue</h1>
            <p className={styles.subtitle}>Redeem your coins for exciting rewards</p>
          </div>
          <div className={styles.coinBalance}>
            <div className={styles.coinIcon}>🪙</div>
            <div>
              <div className={styles.coinLabel}>Available Coins</div>
              <div className={styles.coinAmount}>
                {currentBalance.toLocaleString()} coins
              </div>
              {optimisticBalance !== null && (
                <div className={styles.optimisticNote}>
                  (Pending confirmation...)
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {/* Success Message */}
        {successMessage && (
          <div className={styles.successBanner}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {successMessage}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className={styles.errorBanner}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {error}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className={styles.rewardsGrid}>
            {[...Array(6)].map((_, i) => (
              <Card key={i} className={styles.skeletonCard}>
                <div className={styles.skeletonImage}></div>
                <CardBody>
                  <div className={styles.skeletonText}></div>
                  <div className={styles.skeletonText}></div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}

        {/* Rewards Grid */}
        {!isLoading && rewards.length > 0 && (
          <div className={styles.rewardsGrid}>
            {rewards.map((reward) => {
              const canAfford = currentBalance >= reward.coin_cost;

              return (
                <Card
                  key={reward.id}
                  className={`${styles.rewardCard} ${!canAfford ? styles.disabled : ''}`}
                  hoverable={canAfford}
                >
                  <div className={styles.rewardImage}>
                    {reward.image_url ? (
                      <img src={reward.image_url} alt={reward.name} />
                    ) : (
                      <div className={styles.placeholderImage}>
                        <span className={styles.placeholderIcon}>🎁</span>
                      </div>
                    )}
                    {!canAfford && (
                      <div className={styles.insufficientBadge}>
                        Insufficient Coins
                      </div>
                    )}
                  </div>
                  <CardBody>
                    <h3 className={styles.rewardName}>{reward.name}</h3>
                    <p className={styles.rewardDescription}>{reward.description}</p>
                  </CardBody>
                  <CardFooter>
                    <div className={styles.rewardFooter}>
                      <div className={styles.coinCost}>
                        <span className={styles.coinIcon}>🪙</span>
                        <span className={styles.costAmount}>
                          {reward.coin_cost.toLocaleString()} coins
                        </span>
                      </div>
                      <Button
                        variant={canAfford ? 'primary' : 'outline'}
                        size="small"
                        disabled={!canAfford || isRedeeming}
                        onClick={() => setSelectedReward(reward)}
                      >
                        Redeem
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && rewards.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🎁</div>
            <h2>No Rewards Available</h2>
            <p>Check back later for exciting rewards!</p>
          </div>
        )}
      </main>

      {/* Redemption Confirmation Modal */}
      {selectedReward && (
        <Modal
          isOpen={!!selectedReward}
          onClose={() => !isRedeeming && setSelectedReward(null)}
          title="Confirm Redemption"
          size="small"
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => setSelectedReward(null)}
                disabled={isRedeeming}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleRedeem}
                disabled={isRedeeming}
              >
                {isRedeeming ? 'Redeeming...' : 'Confirm Redemption'}
              </Button>
            </>
          }
        >
          <div className={styles.confirmationContent}>
            <div className={styles.confirmationReward}>
              <h3>{selectedReward.name}</h3>
              <p>{selectedReward.description}</p>
            </div>

            <div className={styles.confirmationDetails}>
              <div className={styles.confirmationRow}>
                <span>Coin Cost:</span>
                <span className={styles.confirmationValue}>
                  {selectedReward.coin_cost.toLocaleString()} coins
                </span>
              </div>
              <div className={styles.confirmationRow}>
                <span>Current Balance:</span>
                <span className={styles.confirmationValue}>
                  {currentBalance.toLocaleString()} coins
                </span>
              </div>
              <div className={styles.confirmationRow}>
                <span>Remaining Balance:</span>
                <span className={styles.confirmationValue}>
                  {(currentBalance - selectedReward.coin_cost).toLocaleString()} coins
                </span>
              </div>
            </div>

            <div className={styles.confirmationWarning}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M10 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>This action cannot be undone.</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
