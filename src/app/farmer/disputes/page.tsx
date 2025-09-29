
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, doc, updateDoc, arrayUnion, Timestamp } from 'firebase/firestore';
import { useAuth, User } from '@/hooks/use-auth';
import { formatDistanceToNow } from 'date-fns';

interface DisputeMessage {
  senderId: string;
  senderName: string;
  message: string;
  timestamp: Timestamp;
}

interface Dispute {
  id: string;
  orderId: string;
  buyerId: string;
  farmerId: string;
  farmerAuthUid: string;
  reason: string;
  status: 'open' | 'closed';
  resolution?: 'in_favor_of_buyer' | 'in_favor_of_farmer' | 'mutual';
  conversation: DisputeMessage[];
  createdAt: Timestamp;
}

export default function FarmerDisputesPage() {
  const { user } = useAuth() as { user: User };
  const { toast } = useToast();
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [activeDispute, setActiveDispute] = useState<Dispute | null>(null);
  const [reply, setReply] = useState('');

  useEffect(() => {
    if (!user) return;
    const disputesQuery = query(collection(db, 'disputes'), where('farmerAuthUid', '==', user.id));
    const unsubscribe = onSnapshot(disputesQuery, snapshot => {
      const disputesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Dispute));
      setDisputes(disputesData.sort((a,b) => b.createdAt.toMillis() - a.createdAt.toMillis()));
    });

    return () => unsubscribe();
  }, [user]);

  const handleSendReply = async () => {
    if (!reply.trim() || !activeDispute || !user) return;

    const disputeRef = doc(db, 'disputes', activeDispute.id);
    const newReply: Omit<DisputeMessage, 'timestamp'> = {
      senderId: user.id,
      senderName: user.name,
      message: reply,
    };

    await updateDoc(disputeRef, {
      conversation: arrayUnion({
        ...newReply,
        timestamp: Timestamp.now()
      })
    });

    // Manually update local state to show message instantly
    const updatedActiveDispute = {
        ...activeDispute,
        conversation: [...activeDispute.conversation, { ...newReply, timestamp: Timestamp.now() }]
    };
    setActiveDispute(updatedActiveDispute);
    const updatedDisputes = disputes.map(d => d.id === activeDispute.id ? updatedActiveDispute : d);
    setDisputes(updatedDisputes);


    setReply('');
    toast({ title: "Reply Sent" });
  };
  
  const getResolutionText = (resolution: Dispute['resolution']) => {
    if (resolution === 'in_favor_of_farmer') return 'Resolved in your favor';
    if (resolution === 'in_favor_of_buyer') return 'Resolved in buyer\'s favor';
    if (resolution === 'mutual') return 'Resolved mutually';
    return 'Closed';
  }

  const getDisputeOutcomeBadge = (dispute: Dispute) => {
    if (dispute.status === 'open') {
      return <Badge variant="destructive">Open</Badge>;
    }
    
    switch (dispute.resolution) {
      case 'in_favor_of_farmer':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Won</Badge>;
      case 'in_favor_of_buyer':
        return <Badge variant="destructive">Lost</Badge>;
      default:
        return <Badge variant="secondary">Closed</Badge>;
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle>Your Disputes</CardTitle>
          <CardDescription>Disputes raised by buyers against your orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            {disputes.length > 0 ? disputes.map(d => (
              <button key={d.id} onClick={() => setActiveDispute(d)} className={`p-3 text-left rounded-lg border ${activeDispute?.id === d.id ? 'bg-secondary' : 'hover:bg-secondary/50'}`}>
                <div className="flex justify-between items-center">
                  <p className="font-semibold text-sm">Order: {d.orderId.substring(0,8)}</p>
                  {getDisputeOutcomeBadge(d)}
                </div>
                <p className="text-xs text-muted-foreground">Buyer ID: {d.buyerId.substring(0,8)}...</p>
              </button>
            )) : (
                <p className="text-center text-sm text-muted-foreground py-8">No disputes found.</p>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Conversation</CardTitle>
          {activeDispute && <CardDescription>
              Order ID: {activeDispute.orderId}
              {activeDispute.status === 'closed' && (
                  <span className={`ml-2 font-semibold ${activeDispute.resolution === 'in_favor_of_farmer' ? 'text-green-600' : 'text-red-600'}`}>
                     - {getResolutionText(activeDispute.resolution)}
                  </span>
              )}
          </CardDescription>}
        </CardHeader>
        <CardContent className="flex flex-col h-[70vh]">
          {activeDispute ? (
            <>
              <div className="flex-grow overflow-y-auto space-y-4 p-4 bg-muted/30 rounded-lg">
                {activeDispute.conversation.map((msg, index) => (
                  <div key={index} className={`flex items-end gap-2 ${msg.senderId === user?.id ? 'justify-end' : ''}`}>
                    {msg.senderId !== user?.id && <Avatar className="h-8 w-8"><AvatarFallback>{msg.senderName?.[0]}</AvatarFallback></Avatar>}
                    <div className={`max-w-xs p-3 rounded-lg ${msg.senderId === user?.id ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>
                      <p className="text-sm">{msg.message}</p>
                       <p className="text-xs text-muted-foreground/80 mt-1 text-right">
                        {msg.timestamp instanceof Timestamp ? formatDistanceToNow(msg.timestamp.toDate(), {addSuffix: true}) : 'sending...'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {activeDispute.status === 'open' && (
                <div className="mt-4 flex gap-2">
                  <Textarea value={reply} onChange={e => setReply(e.target.value)} placeholder="Type your reply..."/>
                  <Button onClick={handleSendReply} disabled={!reply.trim()}>Send</Button>
                </div>
              )}
            </>
          ) : (
            <div className="flex-grow flex items-center justify-center text-muted-foreground">Select a dispute to view the conversation.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
