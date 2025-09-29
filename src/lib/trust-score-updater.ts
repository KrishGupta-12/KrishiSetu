
'use server';

import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, Timestamp, runTransaction, getDoc } from 'firebase/firestore';

interface Review {
    rating: number;
}

interface Order {
    status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
}

interface Dispute {
    status: 'open' | 'closed';
    resolution?: 'in_favor_of_buyer' | 'in_favor_of_farmer' | 'mutual';
}

// Function to calculate and update a farmer's trust score
export async function updateTrustScore(farmerId: string) {
    if (!farmerId) return;

    try {
        // Fetch all data outside of the transaction
        const reviewsQuery = query(collection(db, 'reviews'), where('farmerId', '==', farmerId));
        const ordersQuery = query(collection(db, 'orders'), where('farmerId', '==', farmerId));
        const disputesQuery = query(collection(db, 'disputes'), where('farmerId', '==', farmerId), where('resolution', '==', 'in_favor_of_buyer'));

        const [reviewsSnap, ordersSnap, disputesSnap] = await Promise.all([
            getDocs(reviewsQuery),
            getDocs(ordersQuery),
            getDocs(disputesQuery)
        ]);

        await runTransaction(db, async (transaction) => {
            const trustScoreRef = doc(db, 'trustScores', farmerId);
            const trustScoreSnap = await transaction.get(trustScoreRef);
            
            if (!trustScoreSnap.exists()) {
                console.log(`No trust score document for farmer ${farmerId} to update.`);
                return; 
            }

            // 1. Profile Verification Score (assumed to be set at verification time)
            const profileVerifiedScore = 20; // Always 20 for a verified farmer

            // 2. Buyer Ratings Score
            const reviews = reviewsSnap.docs.map(d => d.data() as Review);
            let buyerRatingsAvg = 0;
            let buyerRatingsScore = 20; // Default to 20 if no ratings
            if (reviews.length > 0) {
                const totalRating = reviews.reduce((acc, curr) => acc + curr.rating, 0);
                buyerRatingsAvg = totalRating / reviews.length;
                buyerRatingsScore = (buyerRatingsAvg / 5) * 20;
            }


            // 3. Transaction Reliability Score
            const orders = ordersSnap.docs.map(d => d.data() as Order);
            const completedOrders = orders.filter(o => o.status === 'delivered').length;
            const lostDisputes = disputesSnap.size;
            
            let transactionReliability = 30; // Start with max
            if (completedOrders > 0) {
                const reliabilityRatio = (completedOrders - lostDisputes) / completedOrders;
                transactionReliability = Math.max(0, reliabilityRatio * 30);
            } else if (lostDisputes > 0) {
                transactionReliability = 0; // If they have disputes but no completed orders
            }

            // Get existing manual scores
            const cropHistoryScore = trustScoreSnap.data().cropHistoryScore || 0; // Max 10
            const timelinessScore = trustScoreSnap.data().timelinessScore || 20; // Max 20

            // 4. Calculate Final Trust Score
            const totalScore = profileVerifiedScore + buyerRatingsScore + transactionReliability + cropHistoryScore + timelinessScore;

            const finalScore = Math.min(100, Math.round(totalScore));
            
            // 5. Update the document
            transaction.update(trustScoreRef, {
                trustScore: finalScore,
                buyerRatingsAvg: parseFloat(buyerRatingsAvg.toFixed(2)),
                transactionReliability: parseFloat(transactionReliability.toFixed(2)),
                lastUpdated: Timestamp.now(),
            });
        });
        console.log(`Successfully updated trust score for farmer ${farmerId}.`);

    } catch (error) {
        console.error("Error updating trust score:", error);
    }
}
