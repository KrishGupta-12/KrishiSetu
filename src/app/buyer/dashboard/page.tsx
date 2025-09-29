'use client';

import Image from 'next/image';
import { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProduce, Produce } from '@/hooks/use-produce';
import {
  MessageCircle,
  ArrowUp,
  ArrowDown,
  ShoppingCart,
  Search,
  SlidersHorizontal,
  X,
  Phone,
  ShieldCheck,
  Star
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

// Mock data, in a real app this would come from an API
const marketPrices = {
  Tomatoes: 22,
  Corn: 8,
  Wheat: 18,
};

const priceForecasts = {
  Tomatoes: 'up',
  Corn: 'down',
  Wheat: 'stable',
};

const farmerData: any = {
    'farmer-1': {
        digitalId: 'UKJ789P123',
        creditScore: 4.5,
        verified: true,
        location: 'Pune, Maharashtra',
    },
    'farmer-2': {
        digitalId: 'XYZ456Q789',
        creditScore: 4.2,
        verified: true,
        location: 'Nashik, Maharashtra',
    }
}


export default function BuyerDashboard() {
  const { produceListings } = useProduce();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ cropType: 'all', priceRange: 'all' });
  const [sort, setSort] = useState('newest');
  const [cart, setCart] = useState<Produce[]>([]);
  const { toast } = useToast();

  const handleContact = (farmerName: string) => {
    window.location.href = `mailto:demo-farmer@example.com?subject=Inquiry about your produce from KrishiSetu&body=Hello ${farmerName}, I'm interested in your listing.`;
  };

  const addToCart = (produce: Produce) => {
    setCart(prev => [...prev, produce]);
    toast({
      title: 'Added to Cart',
      description: `${produce.cropName} has been added to your inquiry cart.`,
    });
  };

  const removeFromCart = (produceId: string) => {
    setCart(prev => prev.filter(item => item.id !== produceId));
  }

  const sendBulkInquiry = () => {
    const inquiryBody = cart.map(item => `- ${item.cropName} (${item.quantity}) from ${item.farmerName}`).join('\n');
    window.location.href = `mailto:?subject=Bulk Inquiry from KrishiSetu&body=Hello, I'm interested in the following items:\n\n${inquiryBody}\n\nPlease provide your best price.`;
    setCart([]);
  }

  const filteredAndSortedProduce = useMemo(() => {
    let result = produceListings
      .filter(p => p.cropName.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter(p => filters.cropType === 'all' || p.cropName === filters.cropType);
      
    // Sorting logic
    if (sort === 'price-asc') {
      result.sort((a, b) => parseFloat(a.price.split('/')[0].replace('Rs. ', '')) - parseFloat(b.price.split('/')[0].replace('Rs. ', '')));
    } else if (sort === 'price-desc') {
      result.sort((a, b) => parseFloat(b.price.split('/')[0].replace('Rs. ', '')) - parseFloat(a.price.split('/')[0].replace('Rs. ', '')));
    }
    // Add more sorting for freshness/distance if data is available

    return result;
  }, [produceListings, searchTerm, filters, sort]);

  const getPriceDifference = (price: string, cropName: keyof typeof marketPrices) => {
    const itemPrice = parseFloat(price.split('/')[0].replace('Rs. ', ''));
    const marketPrice = marketPrices[cropName];
    if (!marketPrice) return null;
    const diff = ((itemPrice - marketPrice) / marketPrice) * 100;
    return diff.toFixed(0);
  };
  
  const uniqueCropTypes = [...new Set(produceListings.map(p => p.cropName))];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" disabled={cart.length === 0}>
              <ShoppingCart className="mr-2" /> Smart Cart ({cart.length})
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Smart Inquiry Cart</DialogTitle>
              <DialogDescription>Review your items and send a bulk inquiry to the farmers.</DialogDescription>
            </DialogHeader>
            <div className="max-h-64 overflow-y-auto space-y-4 pr-2">
              {cart.length > 0 ? cart.map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{item.cropName}</p>
                    <p className="text-sm text-muted-foreground">{item.quantity} from {item.farmerName}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)}><X className="h-4 w-4" /></Button>
                </div>
              )) : <p className="text-muted-foreground text-center">Your cart is empty.</p>}
            </div>
            <DialogFooter>
              <Button onClick={sendBulkInquiry} disabled={cart.length === 0} className="w-full">
                Send Bulk Inquiry
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6 p-4 border rounded-lg bg-card">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Search by crop name..." className="pl-10" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div className="flex gap-4">
          <Select value={filters.cropType} onValueChange={value => setFilters(f => ({...f, cropType: value}))}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Crop" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Crops</SelectItem>
              {uniqueCropTypes.map(crop => <SelectItem key={crop} value={crop}>{crop}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredAndSortedProduce.length === 0 ? (
         <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm mt-8 py-24">
            <div className="flex flex-col items-center gap-1 text-center">
              <h3 className="text-2xl font-bold tracking-tight">
                No produce available
              </h3>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search or filters.
              </p>
            </div>
          </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredAndSortedProduce.map((produce) => {
          const farmer = farmerData[produce.farmerId];
          const marketPriceDiff = getPriceDifference(produce.price, produce.cropName as keyof typeof marketPrices);
          const forecast = priceForecasts[produce.cropName as keyof typeof priceForecasts];

          return (
            <Card key={produce.id} className="flex flex-col">
              <CardHeader className="p-0">
                <div className="relative w-full h-48">
                  <Image
                    src={produce.photoUrl}
                    alt={produce.cropName}
                    layout="fill"
                    objectFit="cover"
                    className="rounded-t-lg"
                    data-ai-hint={produce.photoHint}
                  />
                </div>
              </CardHeader>
              <CardContent className="p-4 flex-grow space-y-2">
                <CardTitle className="text-xl">{produce.cropName}</CardTitle>
                <Dialog>
                    <DialogTrigger asChild>
                        <button className="text-sm text-muted-foreground hover:text-primary transition-colors text-left">
                            Listed by <span className="font-semibold text-foreground">{produce.farmerName}</span>
                        </button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Farmer Profile</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <p><strong>Name:</strong> {produce.farmerName}</p>
                            <p><strong>Location:</strong> {farmer?.location}</p>
                            <div className="flex items-center gap-2"><strong>Digital ID:</strong> <Badge variant="secondary">{farmer?.digitalId}</Badge></div>
                            <div className="flex items-center gap-2"><strong>Trust Score:</strong> <div className="flex items-center">{farmer?.creditScore} <Star className="h-4 w-4 ml-1 text-yellow-500 fill-yellow-500"/></div></div>
                            <p><strong>Crops Listed:</strong> {produceListings.filter(p => p.farmerId === produce.farmerId).map(p => p.cropName).join(', ')}</p>
                        </div>
                         <DialogFooter>
                            <Button onClick={() => handleContact(produce.farmerName)} className="w-full">
                                <MessageCircle className="mr-2 h-4 w-4" /> Contact Farmer (Mock)
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                
                <div className="flex items-center gap-2">
                  {farmer?.verified && <Badge variant="outline" className="border-green-500 text-green-700 flex items-center gap-1"><ShieldCheck className="h-3 w-3" />Verified</Badge>}
                  <Badge variant="secondary" className="flex items-center gap-1">{farmer?.creditScore} <Star className="h-3 w-3"/></Badge>
                </div>

                <div className="mt-2 flex justify-between items-baseline">
                  <div>
                    <p className="text-lg font-semibold text-primary">{produce.price}</p>
                     {marketPriceDiff && <p className={`text-xs ${parseFloat(marketPriceDiff) > 0 ? 'text-red-500' : 'text-green-600'}`}>
                        {parseFloat(marketPriceDiff) > 0 ? `+${marketPriceDiff}` : marketPriceDiff}% vs market
                     </p>}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <span>Forecast:</span>
                    {forecast === 'up' && <ArrowUp className="h-4 w-4 text-red-500" />}
                    {forecast === 'down' && <ArrowDown className="h-4 w-4 text-green-600" />}
                    {forecast === 'stable' && <span className="font-bold">-</span>}
                  </div>
                </div>
                 <p className="text-sm text-muted-foreground pt-1">{produce.quantity}</p>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button onClick={() => addToCart(produce)} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                  <ShoppingCart className="mr-2 h-4 w-4" /> Request to Buy
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
      )}
    </div>
  );
}
