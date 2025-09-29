
'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { useAuth, UserStatus } from '@/hooks/use-auth';

type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'onHold';
type TabStatus = VerificationStatus | 'All';

interface Verification {
    id: string;
    userId: string; // The auth UID
    farmerId: string; // The KRISHI-F-... ID
    farmerName: string;
    submittedAt: Timestamp;
    status: VerificationStatus;
    aadhaarNumber: string;
    farmLocation: string;
    farmSize: string;
    farmerPhotoURL: string;
    farmPhotoURL: string;
    farmerGovIdPhotoURL: string;
    adminComments?: string;
}

export default function AdminVerificationsPage() {
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [selectedVerification, setSelectedVerification] = useState<Verification | null>(null);
  const [activeTab, setActiveTab] = useState<TabStatus>('pending');
  const { updateUserStatus } = useAuth();
  
  const [onHoldReason, setOnHoldReason] = useState('');
  const [showOnHoldDialog, setShowOnHoldDialog] = useState(false);
  
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, 'farmerVerifications'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const verificationsData: Verification[] = [];
        querySnapshot.forEach((doc) => {
            verificationsData.push({ id: doc.id, ...doc.data() } as Verification);
        });
        setVerifications(verificationsData.sort((a, b) => b.submittedAt.toMillis() - a.submittedAt.toMillis()));
    });
    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (newStatus: VerificationStatus, reason?: string) => {
    if (!selectedVerification) return;

    const verificationDocRef = doc(db, 'farmerVerifications', selectedVerification.id);
    
    try {
        await updateDoc(verificationDocRef, { status: newStatus, adminComments: reason || null });
        
        let userStatus: UserStatus;
        if (newStatus === 'approved') userStatus = 'Verified';
        else if (newStatus === 'rejected') userStatus = 'Rejected';
        else if (newStatus === 'onHold') userStatus = 'On Hold';
        else userStatus = 'Pending';
        
        // Use the stored userId (auth UID) to update the user document
        await updateUserStatus(selectedVerification.userId, userStatus, reason);

        toast({
            title: `Application ${newStatus}`,
            description: `The farmer's verification status has been updated.`
        });
        
    } catch (error) {
         toast({
            variant: 'destructive',
            title: `Failed to update status`,
            description: `An error occurred. Please try again.`
        });
    }

    // Close all dialogs
    setSelectedVerification(null);
    setShowOnHoldDialog(false);
    setShowRejectionDialog(false);
    setOnHoldReason('');
    setRejectionReason('');
  };

  const statusCounts = useMemo(() => verifications.reduce((acc, v) => {
    acc[v.status] = (acc[v.status] || 0) + 1;
    acc.All = (acc.All || 0) + 1;
    return acc;
  }, { All: 0, pending: 0, approved: 0, rejected: 0, 'onHold': 0 } as Record<TabStatus, number>), [verifications]);
  
  const filteredVerifications = useMemo(() => {
    if (activeTab === 'All') return verifications;
    return verifications.filter(v => v.status === activeTab);
  }, [verifications, activeTab]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Farmer Verifications</CardTitle>
          <CardDescription>
            Review and manage farmer verification submissions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabStatus)}>
            <TabsList className="grid w-full grid-cols-5 mb-4">
              {(['All', 'pending', 'approved', 'rejected', 'onHold'] as TabStatus[]).map(status => (
                  <TabsTrigger key={status} value={status} className="capitalize">{status} ({statusCounts[status] || 0})</TabsTrigger>
              ))}
            </TabsList>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Farmer Name</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVerifications.map((verification) => (
                  <TableRow key={verification.id}>
                    <TableCell className="font-medium">{verification.farmerName}</TableCell>
                    <TableCell>{verification.submittedAt.toDate().toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                            verification.status === 'approved' ? 'default'
                            : verification.status === 'pending' ? 'secondary'
                            : verification.status === 'onHold' ? 'outline'
                            : 'destructive'
                        }
                        className={
                             `capitalize ${verification.status === 'approved' ? 'bg-green-100 text-green-800 border-green-200'
                             : verification.status === 'onHold' ? 'bg-white text-foreground'
                             : ''}`
                        }
                      >
                          {verification.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                       <Button variant="outline" size="sm" onClick={() => setSelectedVerification(verification)}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
                        </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Tabs>
        </CardContent>
      </Card>
      
      <Dialog open={!!selectedVerification} onOpenChange={(open) => !open && setSelectedVerification(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Verification Details for {selectedVerification?.farmerName}</DialogTitle>
            <DialogDescription>
                Review the submitted information below and take action.
            </DialogDescription>
          </DialogHeader>
          {selectedVerification ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto p-1">
                <div className="space-y-4">
                    <h3 className="font-semibold">Personal Details</h3>
                    <p><strong>Full Name:</strong> {selectedVerification.farmerName}</p>
                    <p><strong>Digital ID:</strong> {selectedVerification.farmerId}</p>
                    <p><strong>Aadhaar:</strong> {selectedVerification.aadhaarNumber}</p>
                    
                    <h3 className="font-semibold mt-4">Farm Details</h3>
                    <p><strong>Location:</strong> {selectedVerification.farmLocation}</p>
                    <p><strong>Farm Size:</strong> {selectedVerification.farmSize}</p>
                </div>
                 <div className="space-y-4">
                    <h3 className="font-semibold">Submitted Documents</h3>
                    <div>
                        <p className="font-medium">Farmer's Photo</p>
                        <Image src={selectedVerification.farmerPhotoURL} alt="Farmer" width={150} height={150} className="rounded-lg mt-1 border" />
                    </div>
                     <div>
                        <p className="font-medium">Government ID</p>
                        <Image src={selectedVerification.farmerGovIdPhotoURL} alt="ID Card" width={250} height={150} className="rounded-lg mt-1 border" />
                    </div>
                     <div>
                        <p className="font-medium">Farm Photo</p>
                        <Image src={selectedVerification.farmPhotoURL} alt="Farm" width={250} height={150} className="rounded-lg border object-cover" />
                    </div>
                 </div>
                 {selectedVerification.adminComments && (
                    <div className="md:col-span-2 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-4">
                        <p><strong>Reason for '{selectedVerification.status}' status:</strong> {selectedVerification.adminComments}</p>
                    </div>
                 )}
            </div>
          ) : (
             <div className="text-center p-8 text-muted-foreground">
                No details have been submitted for this verification request.
             </div>
          )}
          <DialogFooter>
             <Button variant="outline" onClick={() => setShowOnHoldDialog(true)}>
                <Clock className="mr-2 h-4 w-4" />On Hold
            </Button>
            <Button variant="destructive" onClick={() => setShowRejectionDialog(true)}>
                <XCircle className="mr-2 h-4 w-4" />Reject
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => handleStatusChange('approved')}>
                <CheckCircle className="mr-2 h-4 w-4" />Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showOnHoldDialog} onOpenChange={setShowOnHoldDialog}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Place Application On Hold</AlertDialogTitle>
                  <AlertDialogDescription>
                      Please provide a reason for placing this application on hold. The farmer will be notified and asked to make corrections.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                  <Label htmlFor="on-hold-reason">Reason / Admin Comment</Label>
                  <Textarea 
                      id="on-hold-reason"
                      placeholder="e.g., 'ID photo is blurry, please re-upload a clearer image.'"
                      value={onHoldReason}
                      onChange={(e) => setOnHoldReason(e.target.value)}
                  />
              </div>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleStatusChange('onHold', onHoldReason)} disabled={!onHoldReason}>
                      Confirm
                  </AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
      
       <AlertDialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Reject Application</AlertDialogTitle>
                  <AlertDialogDescription>
                      Please provide a reason for rejecting this application. This feedback is valuable for the farmer.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                  <Label htmlFor="rejection-reason">Reason / Admin Comment</Label>
                  <Textarea 
                      id="rejection-reason"
                      placeholder="e.g., 'Submitted documents are invalid.'"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                  />
              </div>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleStatusChange('rejected', rejectionReason)} disabled={!rejectionReason}>
                      Confirm Rejection
                  </AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
