
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import type { User } from '@/hooks/use-auth';

interface TrustScore {
  trustScore: number;
}

interface FarmerWithScore extends User {
  trustScore?: number;
}

export default function TrustScoresPage() {
  const [farmers, setFarmers] = useState<FarmerWithScore[]>([]);
  const [scoresToUpdate, setScoresToUpdate] = useState<Record<string, number>>({});
  const { toast } = useToast();

  useEffect(() => {
    const farmersQuery = query(collection(db, 'users'), where('role', '==', 'farmer'));
    const unsubscribeFarmers = onSnapshot(farmersQuery, (snapshot) => {
      const farmersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      
      const trustScoresQuery = query(collection(db, 'trustScores'));
      const unsubscribeScores = onSnapshot(trustScoresQuery, (scoreSnapshot) => {
        const scoresData: Record<string, number> = {};
        scoreSnapshot.forEach(doc => {
          scoresData[doc.id] = (doc.data() as TrustScore).trustScore;
        });

        const combinedData = farmersData.map(farmer => ({
          ...farmer,
          trustScore: scoresData[farmer.digitalId],
        }));
        setFarmers(combinedData);
      });

      return () => unsubscribeScores();
    });

    return () => unsubscribeFarmers();
  }, []);

  const handleScoreChange = (farmerId: string, newScore: string) => {
    const score = parseInt(newScore, 10);
    if (!isNaN(score) && score >= 0 && score <= 100) {
      setScoresToUpdate(prev => ({ ...prev, [farmerId]: score }));
    } else if (newScore === '') {
        const newScores = {...scoresToUpdate};
        delete newScores[farmerId];
        setScoresToUpdate(newScores);
    }
  };

  const handleUpdateScore = async (farmerDigitalId: string) => {
    const newScore = scoresToUpdate[farmerDigitalId];
    if (newScore === undefined) return;

    const trustScoreRef = doc(db, 'trustScores', farmerDigitalId);
    try {
      await updateDoc(trustScoreRef, { trustScore: newScore });
      toast({
        title: 'Score Updated',
        description: `Trust score for farmer ${farmerDigitalId} has been updated to ${newScore}.`,
      });
      // Remove from update queue
      const newScores = {...scoresToUpdate};
      delete newScores[farmerDigitalId];
      setScoresToUpdate(newScores);

    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update the trust score. The document might not exist yet.',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Trust Scores</CardTitle>
        <CardDescription>Manually override and update trust scores for farmers.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Farmer Name</TableHead>
              <TableHead>Digital ID</TableHead>
              <TableHead>Current Score</TableHead>
              <TableHead>New Score (0-100)</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {farmers.map(farmer => (
              <TableRow key={farmer.id}>
                <TableCell className="font-medium">{farmer.name}</TableCell>
                <TableCell>{farmer.digitalId}</TableCell>
                <TableCell>{farmer.trustScore ?? 'N/A'}</TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    className="w-32"
                    placeholder={(farmer.trustScore ?? '').toString()}
                    value={scoresToUpdate[farmer.digitalId] ?? ''}
                    onChange={(e) => handleScoreChange(farmer.digitalId, e.target.value)}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    onClick={() => handleUpdateScore(farmer.digitalId)}
                    disabled={scoresToUpdate[farmer.digitalId] === undefined}
                  >
                    Update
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
