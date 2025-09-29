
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
  reason: string;
  status: 'open' | 'closed';
  resolution?: 'in_favor_of_buyer' | 'in_favor_of_farmer' | 'mutual';
  conversation: DisputeMessage[];
  createdAt: Timestamp;
}

export default function BuyerDisputesPage() {
  const { user } = useAuth() as { user: User };
  const { toast } = useToast();
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [activeDispute, setActiveDispute] = useState<Dispute | null>(null);
  const [reply, setReply] = useState('');

  useEffect(() => {
    if (!user) return;
    const disputesQuery = query(collection(db, 'disputes'), where('buyerId', '==', user.id));
    const unsubscribe = onSnapshot(disputesQuery, snapshot => {
      const disputesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Dispute));
      setDisputes(disputesData.sort((a,b) => b.createdAt.toMillis() - a.createdAt.toMillis()));
    });

    return () => unsubscribe();
  }, [user]);

  const handleSendReply = async () => {
    if (!reply.trim() || !activeDispute || !user) return;

    const disputeRef = doc(db, 'disputes', activeDispute.id);
    const newReply: DisputeMessage = {
      senderId: user.id,
      senderName: user.name,
      message: reply,
      timestamp: Timestamp.now(),
    };

    await updateDoc(disputeRef, {
      conversation: arrayUnion(newReply)
    });
    setReply('');
    toast({ title: "Reply Sent" });
  };

  const getBadgeForStatus = (status: Dispute['status']) => {
    if (status === 'open') return <Badge variant="destructive">Open</Badge>;
    return <Badge variant="secondary">Closed</Badge>;
  };

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle>Your Disputes</CardTitle>
          <CardDescription>Disputes you have raised against orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            {disputes.length > 0 ? disputes.map(d => (
              <button key={d.id} onClick={() => setActiveDispute(d)} className={`p-3 text-left rounded-lg border ${activeDispute?.id === d.id ? 'bg-secondary' : 'hover:bg-secondary/50'}`}>
                <div className="flex justify-between items-center">
                  <p className="font-semibold text-sm">Order: {d.orderId.substring(0,8)}</p>
                  {getBadgeForStatus(d.status)}
                </div>
                <p className="text-xs text-muted-foreground">vs Farmer: {d.farmerName}</p>
              </button>
            )) : (
                <p className="text-center text-sm text-muted-foreground py-8">You have not raised any disputes.</p>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Conversation</CardTitle>
          {activeDispute && <CardDescription>Order ID: {activeDispute.orderId}</CardDescription>}
        </CardHeader>
        <CardContent className="flex flex-col h-[70vh]">
          {activeDispute ? (
            <>
              <div className="flex-grow overflow-y-auto space-y-4 p-4 bg-muted/30 rounded-lg">
                {activeDispute.conversation.map((msg, index) => (
                  <div key={index} className={`flex items-end gap-2 ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}>
                    {msg.senderId !== user?.id && <Avatar className="h-8 w-8"><AvatarFallback>{msg.senderName?.[0]}</AvatarFallback></Avatar>}
                    <div className={`max-w-xs p-3 rounded-lg ${msg.senderId === user?.id ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>
                      <p className="text-sm">{msg.message}</p>
                       <p className="text-xs text-muted-foreground/80 mt-1 text-right">
                        {msg.timestamp instanceof Timestamp ? formatDistanceToNow(msg.timestamp.toDate(), {addSuffix: true}) : 'sending...'}
                      </p>
                    </div>
                     {msg.senderId === user?.id && <Avatar className="h-8 w-8"><AvatarFallback>{msg.senderName?.[0]}</AvatarFallback></Avatar>}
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
