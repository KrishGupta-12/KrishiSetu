
'use client';

import Image from 'next/image';
import { useState, useMemo, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';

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
import { useOrders } from '@/hooks/use-inquiries';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { getMarketData } from '@/ai/flows/mandi-price-flow';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, doc, getDoc } from 'firebase/firestore';


const cartItemSchema = z.object({
  produceId: z.string(),
  cropName: z.string(),
  farmerId: z.string(),
  farmerName: z.string(),
  unitPrice: z.number(),
  maxQuantity: z.number(),
  requestedQuantity: z.number().min(1, "Quantity must be at least 1"),
});

const orderSchema = z.object({
  deliveryMode: z.enum(['SELF PICKUP', 'HOME DELIVERY']),
  deliveryAddress: z.string().optional(),
  items: z.array(cartItemSchema).min(1, "Your cart is empty."),
}).refine(data => {
    if (data.deliveryMode === 'HOME DELIVERY') {
        return !!data.deliveryAddress && data.deliveryAddress.length > 10;
    }
    return true;
}, {
    message: "A delivery address must be selected for home delivery.",
    path: ["deliveryAddress"],
});

interface TrustScore {
    trustScore: number;
}


export default function BuyerDashboard() {
  const { user } = useAuth() as { user: User };
  const { produceListings } = useProduce();
  const { createOrder } = useOrders();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ cropType: 'all' });
  const [sort, setSort] = useState('newest');
  const [cart, setCart] = useState<Produce[]>([]);
  const { toast } = useToast();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [marketData, setMarketData] = useState<any>({});
  const [loadingMarketData, setLoadingMarketData] = useState(true);
  const [trustScores, setTrustScores] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchTrustScores = async () => {
        if (produceListings.length > 0) {
            const farmerIds = [...new Set(produceListings.map(p => p.farmerId))];
            const scores: Record<string, number> = {};
            for (const farmerId of farmerIds) {
                const trustScoreRef = doc(db, 'trustScores', farmerId);
                const docSnap = await getDoc(trustScoreRef);
                 if (docSnap.exists()) {
                    scores[farmerId] = (docSnap.data() as TrustScore).trustScore;
                }
            }
            setTrustScores(scores);
        }
    };
    fetchTrustScores();
  }, [produceListings]);


  useEffect(() => {
    async function fetchMarketData() {
        try {
            setLoadingMarketData(true);
            const data = await getMarketData();
            setMarketData(data);
        } catch (error) {
            console.error("Failed to fetch market data:", error);
            toast({
                variant: 'destructive',
                title: 'Could not load market prices',
                description: 'Live market data is currently unavailable.'
            });
        } finally {
            setLoadingMarketData(false);
        }
    }
    fetchMarketData();
  }, [toast]);
  
  const savedAddresses = useMemo(() => {
    const addresses = [];
    if (user?.primaryAddress) addresses.push(user.primaryAddress);
    if (user?.additionalAddresses) {
        addresses.push(...user.additionalAddresses);
    }
    return addresses;
  }, [user]);

  const form = useForm<z.infer<typeof orderSchema>>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      deliveryMode: 'SELF PICKUP',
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
  
  const updateCartItemsInForm = (cartData: Produce[]) => {
      const formItems = cartData.map(item => ({
          produceId: item.id,
          cropName: item.cropName,
          farmerId: item.farmerId,
          farmerName: item.farmerName,
          unitPrice: item.unitPrice,
          maxQuantity: item.quantity,
          requestedQuantity: 1,
      }));
      form.setValue('items', formItems);
  }

  const handleOpenCart = (open: boolean) => {
      if (open && cart.length > 0) {
          updateCartItemsInForm(cart);
      }
      setIsCartOpen(open);
  }

  async function onOrderSubmit(values: z.infer<typeof orderSchema>) {
    if (!user) return;
    
    const ordersByFarmer: {[key: string]: any} = {};
    values.items.forEach(item => {
        if (!ordersByFarmer[item.farmerId]) {
            ordersByFarmer[item.farmerId] = {
                farmerId: item.farmerId,
                farmerName: item.farmerName,
                crops: [],
            };
        }
        ordersByFarmer[item.farmerId].crops.push({
            cropName: item.cropName,
            quantity: item.requestedQuantity,
            unitPrice: item.unitPrice,
            total: item.requestedQuantity * item.unitPrice,
            produceId: item.produceId,
        });
    });

    try {
        for (const farmerId in ordersByFarmer) {
            const orderData = ordersByFarmer[farmerId];
            const subtotal = orderData.crops.reduce((acc: number, crop: any) => acc + crop.total, 0);
            const deliveryCharges = values.deliveryMode === 'HOME DELIVERY' ? 250 : 0;
            const platformFee = subtotal * 0.02;
            const taxAmount = (subtotal + platformFee) * 0.05;
            const totalPayable = subtotal + deliveryCharges + platformFee + taxAmount;

            await createOrder({
                buyerId: user.id,
                buyerName: user.name,
                farmerId: orderData.farmerId,
                farmerName: orderData.farmerName,
                crops: orderData.crops,
                subtotal,
                deliveryCharges,
                platformFee,
                taxAmount,
                totalPayable,
                paymentMode: 'UPI', 
                status: 'pending',
                collectionMode: values.deliveryMode,
                deliveryAddress: values.deliveryAddress,
            });
        }
        
        toast({
        title: 'Order(s) Placed!',
        description: "Your order requests have been sent to the farmers.",
        });

        setCart([]);
        form.reset();
        setIsCartOpen(false);
        router.push('/buyer/my-orders');

    } catch (error) {
        console.error("Order creation failed: ", error);
        toast({
            variant: 'destructive',
            title: 'Order Failed',
            description: 'Could not place your order. Please try again.',
        });
    }
  }


  const filteredAndSortedProduce = useMemo(() => {
    let result = produceListings
      .filter(p => p.cropName.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter(p => filters.cropType === 'all' || p.cropName === filters.cropType)
      .filter(p => p.status === 'available');
      
    if (sort === 'price-asc') {
      result.sort((a, b) => a.unitPrice - b.unitPrice);
    } else if (sort === 'price-desc') {
      result.sort((a, b) => b.unitPrice - a.unitPrice);
    } else {
        result.sort((a, b) => (b.listedAt?.toMillis() || 0) - (a.listedAt?.toMillis() || 0));
    }

    return result;
  }, [produceListings, searchTerm, filters, sort]);

  const getPriceDifference = (price: number, cropName: string) => {
    const marketPriceInfo = marketData.prices?.find((p: any) => p.commodity === cropName);
    if (!marketPriceInfo) return null;
    const marketPrice = marketPriceInfo.modal_price;
    const diff = ((price - marketPrice) / marketPrice) * 100;
    return diff.toFixed(0);
  };
  
  const uniqueCropTypes = [...new Set(produceListings.map(p => p.cropName))];
  const watchDeliveryMode = form.watch('deliveryMode');
  const watchedItems = form.watch('items');
  const formatAddressForDisplay = (addr: Address) => `${addr.recipientName}, ${addr.address}, ${addr.contactPhone}`;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
        <Dialog open={isCartOpen} onOpenChange={handleOpenCart}>
          <DialogTrigger asChild>
            <Button variant="outline" disabled={cart.length === 0}>
              <ShoppingCart className="mr-2" /> Cart ({cart.length})
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Order Cart</DialogTitle>
              <DialogDescription>Review your items, specify quantities, and place your order.</DialogDescription>
            </DialogHeader>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onOrderSubmit)}>
                <div className="max-h-[50vh] overflow-y-auto space-y-4 pr-4">
                  {cart.length > 0 ? form.getValues('items').map((item, index) => {
                    return (
                        <div key={item.produceId} className="flex items-center justify-between gap-4 p-2 rounded-lg bg-secondary/30">
                            <div className="flex-grow">
                                <p className="font-semibold">{item.cropName}</p>
                                <p className="text-sm text-muted-foreground">
                                    Available: {item.maxQuantity}kg 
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
                                                    onChange={e => field.onChange(Math.min(item.maxQuantity, parseInt(e.target.value) || 0))}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                    />
                                    <Button type="button" variant="outline" size="icon" className="h-7 w-7"
                                        onClick={() => form.setValue(`items.${index}.requestedQuantity`, Math.min(item.maxQuantity, item.requestedQuantity + 1))}>
                                        <PlusCircle className="h-4 w-4" />
                                    </Button>
                                    <span className="text-sm text-muted-foreground">kg</span>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.produceId)}><X className="h-4 w-4" /></Button>
                        </div>
                    );
                  }) : <p className="text-muted-foreground text-center py-8">Your cart is empty. Add items from the marketplace.</p>}
                
                 {cart.length > 0 && (
                    <div className="space-y-6 pt-4 border-t">
                        <FormField control={form.control} name="deliveryMode" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Delivery Option</FormLabel>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4 items-center">
                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl><RadioGroupItem value="SELF PICKUP" /></FormControl>
                                        <FormLabel className="font-normal flex items-center gap-2"><Warehouse/> Self Pickup from Farm</FormLabel>
                                    </FormItem>
                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl><RadioGroupItem value="HOME DELIVERY" /></FormControl>
                                        <FormLabel className="font-normal flex items-center gap-2"><Truck/> Home Delivery</FormLabel>
                                    </FormItem>
                                </RadioGroup>
                            </FormItem>
                        )}/>
                        {watchDeliveryMode === 'HOME DELIVERY' && (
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
                        Place Order ({watchedItems.length} {watchedItems.length === 1 ? 'item' : 'items'})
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
          const marketPriceDiff = getPriceDifference(produce.unitPrice, produce.cropName);
          const forecast = marketData.prices?.find((p:any) => p.commodity === produce.cropName)?.forecast || 'stable';
          const score = trustScores[produce.farmerId];

          return (
            <Card key={produce.id} className="flex flex-col">
              <CardHeader className="p-0">
                <div className="relative w-full h-48">
                  <Image
                    src={produce.photoURL}
                    alt={produce.cropName}
                    fill
                    objectFit="cover"
                    className="rounded-t-lg"
                  />
                   {score && (
                        <Badge className="absolute top-2 right-2 flex items-center gap-1">
                            {score} <Star className="h-3 w-3 fill-yellow-300 text-yellow-400" />
                        </Badge>
                   )}
                </div>
              </CardHeader>
              <CardContent className="p-4 flex-grow space-y-2">
                <CardTitle className="text-xl">{produce.cropName}</CardTitle>
                 <p className="text-sm text-muted-foreground">
                    Listed by <span className="font-semibold text-foreground">{produce.farmerName}</span>
                </p>
                
                <div className="mt-2 flex justify-between items-baseline">
                  <div>
                    <p className="text-lg font-semibold text-primary">Rs. {produce.unitPrice}/kg</p>
                     {marketPriceDiff && !loadingMarketData && <p className={`text-xs ${parseFloat(marketPriceDiff) > 0 ? 'text-red-500' : 'text-green-600'}`}>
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
                 <p className="text-sm text-muted-foreground pt-1">{produce.quantity}kg available</p>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button onClick={() => addToCart(produce)} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                  <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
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
