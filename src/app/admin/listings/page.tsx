'use client';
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
import { useProduce } from '@/hooks/use-produce';

export default function AdminListingsPage() {
  const { produceListings } = useProduce();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Produce Listings</CardTitle>
        <CardDescription>
          Monitor all produce listed in the marketplace.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Crop</TableHead>
              <TableHead>Farmer</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {produceListings.map((listing) => (
              <TableRow key={listing.id}>
                <TableCell className="font-medium flex items-center gap-2">
                   <Image src={listing.photoUrl} alt={listing.cropName} width={40} height={40} className="rounded-md" data-ai-hint={listing.photoHint} />
                  {listing.cropName}
                </TableCell>
                <TableCell>{listing.farmerName}</TableCell>
                <TableCell>{listing.quantity}</TableCell>
                <TableCell>{listing.price}</TableCell>
                 <TableCell>
                  <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Active</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
