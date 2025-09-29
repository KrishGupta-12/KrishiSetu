
'use client';

import Image from 'next/image';
import { useState, useMemo, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { collection, getDocs, where, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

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
import { useAuth, User, Address } from '@/hooks/use-auth';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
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
  Star,
  MinusCircle,
  PlusCircle,
  Truck,
  Warehouse,
  Leaf,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useInquiries } from '@/hooks/use-inquiries';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';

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

const inquiryItemSchema = z.object({
  produceId: z.string(),
  cropName: z.string(),
  quantity: z.string(),
  price: z.string(),
  farmerName: z.string(),
  farmerId: z.string(),
  requestedQuantity: z.number().min(1, "Quantity must be at least 1"),
});

const inquirySchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "A valid phone number is required"),
  deliveryMethod: z.enum(['pickup', 'delivery']),
  deliveryAddress: z.string().optional(),
  items: z.array(inquiryItemSchema).min(1, "You must request at least one item."),
}).refine(data => {
    if (data.deliveryMethod === 'delivery') {
        return !!data.deliveryAddress && data.deliveryAddress.length > 10;
    }
    return true;
}, {
    message: "A delivery address must be selected.",
    path: ["deliveryAddress"],
});


export default function BuyerDashboard() {
  const { user } = useAuth() as { user: User };
  const { produceListings } = useProduce();
  const { addInquiry } = useInquiries();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ cropType: 'all', priceRange: 'all' });
  const [sort, setSort] = useState('newest');
  const [cart, setCart] = useState<Produce[]>([]);
  const { toast } = useToast();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [farmerDetails, setFarmerDetails] = useState<{[key: string]: User}>({});

  const savedAddresses = useMemo(() => {
    const addresses = [];
    if (user?.primaryAddress) addresses.push(user.primaryAddress);
    if (user?.additionalAddresses) {
        addresses.push(...user.additionalAddresses);
    }
    return addresses;
  }, [user]);

  const form = useForm<z.infer<typeof inquirySchema>>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: user?.name || '',
      phone: '',
      deliveryMethod: 'pickup',
      deliveryAddress: user?.primaryAddress?.address || '',
      items: [],
    },
  });

  const handleContact = (farmerName: string) => {
    window.location.href = `mailto:demo-farmer@example.com?subject=Inquiry about your produce from KrishiSetu&body=Hello ${farmerName}, I\'m interested in your listing.`;
  };

  const addToCart = (produce: Produce) => {
    if (cart.find(item => item.id === produce.id)) {
        toast({
            variant: 'destructive',
            title: 'Already in Cart',
            description: `${produce.cropName} is already in your inquiry cart.`,
        });
        return;
    }
    setCart(prev => [...prev, produce]);
    toast({
      title: 'Added to Cart',
      description: `${produce.cropName} has been added to your inquiry cart.`,
    });
  };

  const removeFromCart = (produceId: string) => {
    setCart(prev => prev.filter(item => item.id !== produceId));
    const currentItems = form.getValues('items');
    form.setValue('items', currentItems.filter(item => item.produceId !== produceId));
  }
  
  const updateCartItemsInForm = (cart: Produce[]) => {
      const formItems = cart.map(item => ({
          produceId: item.id,
          cropName: item.cropName,
          quantity: item.quantity,
          price: item.price,
          farmerName: item.farmerName,
          farmerId: item.farmerId,
          requestedQuantity: 1, // Default to 1
      }));
      form.setValue('items', formItems);
  }

  const handleOpenCart = (open: boolean) => {
      if (open && cart.length > 0) {
          updateCartItemsInForm(cart);
      }
      setIsCartOpen(open);
  }

  async function onInquirySubmit(values: z.infer<typeof inquirySchema>) {
    if (!user) return;

    await addInquiry({
      ...values,
      buyerId: user.id,
      buyerName: values.name,
    });
    
    toast({
      title: 'Inquiry Sent!',
      description: "Your request has been sent to the farmers. They will respond shortly.",
    });

    setCart([]);
    form.reset({
        name: user?.name || '',
        phone: '',
        deliveryMethod: 'pickup',
        deliveryAddress: user?.primaryAddress?.address || '',
        items: [],
    });
    setIsCartOpen(false);
  }


  const filteredAndSortedProduce = useMemo(() => {
    let result = produceListings
      .filter(p => p.cropName.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter(p => filters.cropType === 'all' || p.cropName === filters.cropType)
      .filter(p => p.status === 'Available');
      
    // Sorting logic
    if (sort === 'price-asc') {
      result.sort((a, b) => parseFloat(a.price.split('/')[0].replace('Rs. ', '')) - parseFloat(b.price.split('/')[0].replace('Rs. ', '')));
    } else if (sort === 'price-desc') {
      result.sort((a, b) => parseFloat(b.price.split('/')[0].replace('Rs. ', '')) - parseFloat(a.price.split('/')[0].replace('Rs. ', '')));
    } else {
        result.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
    }

    return result;
  }, [produceListings, searchTerm, filters, sort]);

  useEffect(() => {
    const fetchFarmerDetails = async () => {
        const farmerIds = [...new Set(filteredAndSortedProduce.map(p => p.farmerId))];
        if (farmerIds.length === 0) return;

        const newFarmerDetails: {[key: string]: User} = {};
        const farmersQuery = query(collection(db, 'users'), where('__name__', 'in', farmerIds));
        const querySnapshot = await getDocs(farmersQuery);
        querySnapshot.forEach(doc => {
            newFarmerDetails[doc.id] = {id: doc.id, ...doc.data()} as User;
        });
        setFarmerDetails(prev => ({...prev, ...newFarmerDetails}));
    };
    fetchFarmerDetails();
  }, [filteredAndSortedProduce]);

  const getPriceDifference = (price: string, cropName: keyof typeof marketPrices) => {
    const itemPrice = parseFloat(price.split('/')[0].replace('Rs. ', ''));
    const marketPrice = marketPrices[cropName];
    if (!marketPrice) return null;
    const diff = ((itemPrice - marketPrice) / marketPrice) * 100;
    return diff.toFixed(0);
  };
  
  const uniqueCropTypes = [...new Set(produceListings.map(p => p.cropName))];
  const watchDeliveryMethod = form.watch('deliveryMethod');
  const watchedItems = form.watch('items');
  const formatAddressForDisplay = (addr: Address) => `${addr.recipientName}, ${addr.address}, ${addr.contactPhone}`;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
        <Dialog open={isCartOpen} onOpenChange={handleOpenCart}>
          <DialogTrigger asChild>
            <Button variant="outline" disabled={cart.length === 0}>
              <ShoppingCart className="mr-2" /> Smart Cart ({cart.length})
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Smart Inquiry Cart</DialogTitle>
              <DialogDescription>Review your items, specify quantities, and send a bulk inquiry.</DialogDescription>
            </DialogHeader>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onInquirySubmit)}>
                <div className="max-h-[50vh] overflow-y-auto space-y-4 pr-4">
                  {cart.length > 0 ? form.getValues('items').map((item, index) => {
                    const originalProduce = cart.find(p => p.id === item.produceId);
                    // Extract numeric part of quantity string, e.g. "50 kg" -> 50
                    const maxQty = parseInt(originalProduce?.quantity.match(/\d+/)?.[0] || '1');
                    
                    return (
                        <div key={item.produceId} className="flex items-center justify-between gap-4 p-2 rounded-lg bg-secondary/30">
                            <div className="flex-grow">
                                <p className="font-semibold">{item.cropName}</p>
                                <p className="text-sm text-muted-foreground">
                                    Available: {item.quantity} from {item.farmerName}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                     <Button type="button" variant="outline" size="icon" className="h-7 w-7"
                                        onClick={() => form.setValue(`items.${index}.requestedQuantity`, Math.max(1, item.requestedQuantity - 1))}>
                                        <MinusCircle className="h-4 w-4" />
                                    </Button>
                                    <FormField
                                    control={form.control}
                                    name={`items.${index}.requestedQuantity`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Input {...field}
                                                    type="number"
                                                    className="w-20 h-8 text-center"
                                                    onChange={e => field.onChange(Math.min(maxQty, parseInt(e.target.value) || 0))}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                    />
                                    <Button type="button" variant="outline" size="icon" className="h-7 w-7"
                                        onClick={() => form.setValue(`items.${index}.requestedQuantity`, Math.min(maxQty, item.requestedQuantity + 1))}>
                                        <PlusCircle className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.produceId)}><X className="h-4 w-4" /></Button>
                        </div>
                    );
                  }) : <p className="text-muted-foreground text-center py-8">Your cart is empty. Add items from the marketplace.</p>}
                
                 {cart.length > 0 && (
                    <div className="space-y-6 pt-4 border-t">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Your Name</FormLabel>
                                    <FormControl><Input placeholder="Enter your full name" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Phone Number</FormLabel>
                                    <FormControl><Input placeholder="Enter your contact number" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>
                        <FormField control={form.control} name="deliveryMethod" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Delivery Option</FormLabel>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4 items-center">
                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl><RadioGroupItem value="pickup" /></FormControl>
                                        <FormLabel className="font-normal flex items-center gap-2"><Warehouse/> Self Pickup from Farm</FormLabel>
                                    </FormItem>
                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl><RadioGroupItem value="delivery" /></FormControl>
                                        <FormLabel className="font-normal flex items-center gap-2"><Truck/> Home Delivery</FormLabel>
                                    </FormItem>
                                </RadioGroup>
                            </FormItem>
                        )}/>
                        {watchDeliveryMethod === 'delivery' && (
                             <FormField
                                control={form.control}
                                name="deliveryAddress"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Delivery Address</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a saved address" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                        {savedAddresses.length > 0 ? savedAddresses.map((addr, i) => (
                                            <SelectItem key={i} value={formatAddressForDisplay(addr)}>{formatAddressForDisplay(addr)}</SelectItem>
                                        )) : (
                                            <div className="p-2 text-sm text-muted-foreground">No saved addresses. Please add one in your profile.</div>
                                        )}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                        )}
                    </div>
                )}
                </div>
                <DialogFooter className="pt-4 mt-4 border-t">
                    <Button type="submit" disabled={cart.length === 0} className="w-full">
                        Send Bulk Inquiry ({watchedItems.length} {watchedItems.length === 1 ? 'item' : 'items'})
                    </Button>
                </DialogFooter>
            </form>
            </Form>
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
          const farmer = farmerDetails[produce.farmerId];
          const marketPriceDiff = getPriceDifference(produce.price, produce.cropName as keyof typeof marketPrices);
          const forecast = priceForecasts[produce.cropName as keyof typeof priceForecasts];

          return (
            <Card key={produce.id} className="flex flex-col">
              <CardHeader className="p-0">
                <div className="relative w-full h-48">
                  <Image
                    src={produce.photoUrl}
                    alt={produce.cropName}
                    fill
                    objectFit="cover"
                    className="rounded-t-lg"
                    data-ai-hint={produce.photoHint}
                  />
                   {produce.isOrganic && (
                    <Badge variant="secondary" className="absolute top-2 left-2 bg-green-100 text-green-800 border-green-200">
                        <Leaf className="mr-1 h-3 w-3" /> Organic
                    </Badge>
                  )}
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
                        {farmer && <div className="space-y-4">
                            <p><strong>Name:</strong> {farmer.name}</p>
                            <div className="flex items-center gap-2"><strong>Digital ID:</strong> <Badge variant="secondary">{farmer.digitalId}</Badge></div>
                            <div className="flex items-center gap-2"><strong>Trust Score:</strong> <div className="flex items-center">{farmer.trustScore} <Star className="h-4 w-4 ml-1 text-yellow-500 fill-yellow-500"/></div></div>
                        </div>}
                         <DialogFooter>
                            <Button onClick={() => handleContact(produce.farmerName)} className="w-full">
                                <MessageCircle className="mr-2 h-4 w-4" /> Contact Farmer (Mock)
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                
                <div className="flex items-center gap-2">
                  {farmer?.status === 'Verified' && <Badge variant="outline" className="border-green-500 text-green-700 flex items-center gap-1"><ShieldCheck className="h-3 w-3" />Verified</Badge>}
                  {farmer?.trustScore && <Badge variant="secondary" className="flex items-center gap-1">{farmer.trustScore} <Star className="h-3 w-3"/></Badge>}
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
