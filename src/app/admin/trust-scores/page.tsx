
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, runTransaction, getDoc, setDoc } from 'firebase/firestore';
import type { User } from '@/hooks/use-auth';
import { Label } from '@/components/ui/label';

interface TrustScore {
  trustScore: number;
  profileVerified: boolean;
  cropHistoryScore: number;
  transactionReliability: number;
  buyerRatingsAvg: number;
  timelinessScore: number;
}

interface FarmerWithScore extends User {
  trustScoreData?: TrustScore;
}

type ScoreUpdate = Partial<Pick<TrustScore, 'transactionReliability' | 'cropHistoryScore' | 'timelinessScore' | 'buyerRatingsAvg'>>;

export default function TrustScoresPage() {
  const [farmers, setFarmers] = useState<FarmerWithScore[]>([]);
  const [scoresToUpdate, setScoresToUpdate] = useState<Record<string, ScoreUpdate>>({});
  const { toast } = useToast();

  useEffect(() => {
    const farmersQuery = query(collection(db, 'users'), where('role', '==', 'farmer'));
    const unsubscribeFarmers = onSnapshot(farmersQuery, (snapshot) => {
      const farmersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      
      const trustScoresQuery = query(collection(db, 'trustScores'));
      const unsubscribeScores = onSnapshot(trustScoresQuery, (scoreSnapshot) => {
        const scoresData: Record<string, TrustScore> = {};
        scoreSnapshot.forEach(doc => {
          scoresData[doc.id] = doc.data() as TrustScore;
        });

        const combinedData = farmersData.map(farmer => ({
          ...farmer,
          trustScoreData: scoresData[farmer.digitalId],
        }));
        setFarmers(combinedData);
      });

      return () => unsubscribeScores();
    });

    return () => unsubscribeFarmers();
  }, []);

  const handleScoreChange = (farmerId: string, field: keyof ScoreUpdate, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setScoresToUpdate(prev => ({
        ...prev,
        [farmerId]: {
          ...prev[farmerId],
          [field]: numValue,
        }
      }));
    }
  };

  const handleUpdateScore = async (farmerDigitalId: string) => {
    const newScores = scoresToUpdate[farmerDigitalId];
    if (!newScores) return;

    const trustScoreRef = doc(db, 'trustScores', farmerDigitalId);

    try {
        await runTransaction(db, async (transaction) => {
            const trustScoreDoc = await transaction.get(trustScoreRef);
            
            let currentData: Partial<TrustScore> = {
                profileVerified: true, // Default to true as they are farmers
                buyerRatingsAvg: 0,
                transactionReliability: 30,
                cropHistoryScore: 0,
                timelinessScore: 20
            };

            if (trustScoreDoc.exists()) {
                currentData = { ...currentData, ...trustScoreDoc.data() };
            }

            const updatedData = { ...currentData, ...newScores } as TrustScore;
            
            const profileScore = 20; // Always 20 for a verified farmer
            
            // If no ratings, default to a perfect score of 20.
            const ratingScore = (updatedData.buyerRatingsAvg && updatedData.buyerRatingsAvg > 0)
                ? (updatedData.buyerRatingsAvg / 5) * 20
                : 20;

            const totalScore = 
                profileScore +
                ratingScore +
                updatedData.transactionReliability +
                updatedData.cropHistoryScore +
                updatedData.timelinessScore;
            
            const finalScore = Math.min(100, Math.round(totalScore));

            const finalUpdateData = { ...updatedData, trustScore: finalScore, profileVerified: true };

            if (trustScoreDoc.exists()) {
                 transaction.update(trustScoreRef, finalUpdateData);
            } else {
                 transaction.set(trustScoreRef, finalUpdateData);
            }
        });

      toast({
        title: 'Score Updated',
        description: `Trust score for farmer ${farmerDigitalId} has been recalculated and updated.`,
      });
      // Remove from update queue
      setScoresToUpdate(prev => {
          const newUpdates = {...prev};
          delete newUpdates[farmerDigitalId];
          return newUpdates;
      });

    } catch (error) {
        console.error(error);
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update the trust score.',
      });
    }
  };

  const getProfileScoreDisplay = (farmer: FarmerWithScore) => {
      if (farmer.status === 'Verified' || farmer.trustScoreData?.profileVerified) {
          return '20';
      }
      return '0';
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Trust Scores</CardTitle>
        <CardDescription>Manually override components of a farmer's trust score. The total score will be recalculated.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Farmer</TableHead>
              <TableHead>Profile (20)</TableHead>
              <TableHead>Avg. Rating (0-5)</TableHead>
              <TableHead>Reliability (30)</TableHead>
              <TableHead>Crop History (10)</TableHead>
              <TableHead>Timeliness (20)</TableHead>
              <TableHead>Total Score</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {farmers.map(farmer => (
              <TableRow key={farmer.id}>
                <TableCell className="font-medium">{farmer.name}<br/><span className="text-xs text-muted-foreground">{farmer.digitalId}</span></TableCell>
                <TableCell className="font-semibold text-muted-foreground">{getProfileScoreDisplay(farmer)}</TableCell>
                <TableCell>
                   <Input
                    type="number"
                    step="0.1"
                    min="0" max="5" className="w-24"
                    placeholder={(farmer.trustScoreData?.buyerRatingsAvg ?? 0).toString()}
                    defaultValue={farmer.trustScoreData?.buyerRatingsAvg}
                    onChange={(e) => handleScoreChange(farmer.digitalId, 'buyerRatingsAvg', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="0" max="30" className="w-24"
                    placeholder={(farmer.trustScoreData?.transactionReliability ?? 30).toString()}
                    defaultValue={farmer.trustScoreData?.transactionReliability}
                    onChange={(e) => handleScoreChange(farmer.digitalId, 'transactionReliability', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                   <Input
                    type="number"
                    min="0" max="10" className="w-24"
                    placeholder={(farmer.trustScoreData?.cropHistoryScore ?? 0).toString()}
                    defaultValue={farmer.trustScoreData?.cropHistoryScore}
                    onChange={(e) => handleScoreChange(farmer.digitalId, 'cropHistoryScore', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                    <Input
                    type="number"
                    min="0" max="20" className="w-24"
                    placeholder={(farmer.trustScoreData?.timelinessScore ?? 20).toString()}
                    defaultValue={farmer.trustScoreData?.timelinessScore}
                    onChange={(e) => handleScoreChange(farmer.digitalId, 'timelinessScore', e.target.value)}
                  />
                </TableCell>
                <TableCell className="font-bold text-lg">{farmer.trustScoreData?.trustScore ?? 'N/A'}</TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    onClick={() => handleUpdateScore(farmer.digitalId)}
                    disabled={!scoresToUpdate[farmer.digitalId]}
                  >
                    Recalculate & Update
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
