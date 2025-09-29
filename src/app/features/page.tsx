import { Leaf, ShoppingCart, Users, BarChart, CheckSquare, MessageSquare } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const featureDetails = [
  {
    id: 'crop-doctor',
    icon: Leaf,
    title: 'AI Crop Doctor',
    description: 'Upload a photo of your crop to get instant AI-powered advice on diseases, pests, and nutrient deficiencies. Our advanced models analyze the image and provide actionable recommendations to help you protect your yield and improve crop health.',
    imageId: 'crop-1'
  },
  {
    id: 'marketplace',
    icon: ShoppingCart,
    title: 'Direct Marketplace',
    description: 'List your produce on our transparent marketplace and connect directly with a wide network of buyers. Cut out the middlemen, get fair prices, and manage your sales with ease. Buyers can send inquiries for single or multiple items.',
    imageId: 'produce-1'
  },
  {
    id: 'community',
    icon: MessageSquare,
    title: 'Farmer Community Forum',
    description: 'Join a vibrant community of fellow farmers, agricultural experts, and buyers. Ask questions, share your experiences, and get advice on best practices, market trends, and new technologies. Learn together and grow together.',
    imageId: 'farm-2'
  },
  {
    id: 'trust',
    icon: BarChart,
    title: 'Digital Identity & Trust Score',
    description: "Build your digital identity on the KrishiSetu platform. Through a seamless verification process, you establish credibility. Your activities, successful transactions, and positive buyer feedback all contribute to a dynamic Trust Score, unlocking better opportunities.",
    imageId: 'id-card-placeholder'
  },
];

export default function FeaturesPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Our Features</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Tools and technology to empower every step of your farming journey.
        </p>
      </div>

      <div className="space-y-16">
        {featureDetails.map((feature, index) => {
          const image = PlaceHolderImages.find(p => p.id === feature.imageId);
          return (
            <div key={feature.id} id={feature.id} className={`grid md:grid-cols-2 gap-12 items-center ${index % 2 === 1 ? 'md:grid-flow-col-dense' : ''}`}>
              <div className={index % 2 === 1 ? 'md:col-start-2' : ''}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-3xl font-bold">{feature.title}</h2>
                </div>
                <p className="text-muted-foreground text-lg">{feature.description}</p>
              </div>
              <div className={`mt-10 md:mt-0 ${index % 2 === 1 ? 'md:col-start-1' : ''}`}>
                {image && 
                    <Image 
                        src={image.imageUrl} 
                        alt={feature.title} 
                        width={600} 
                        height={400}
                        className="rounded-xl shadow-lg object-cover"
                        data-ai-hint={image.imageHint}
                    />
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
