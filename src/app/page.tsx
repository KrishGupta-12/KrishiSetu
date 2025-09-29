import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Leaf, ShoppingCart, Users } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');

  const features = [
    {
      icon: Leaf,
      title: 'AI Crop Doctor',
      description: 'Get instant, AI-driven diagnostics for crop diseases and pests to protect your yield.',
    },
    {
      icon: ShoppingCart,
      title: 'Direct Marketplace',
      description: 'Connect directly with buyers to sell your produce at fair market prices, cutting out middlemen.',
    },
    {
      icon: Users,
      title: 'Farmer Community',
      description: 'Join a network of fellow farmers and experts to share knowledge and best practices.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-14 flex items-center bg-card border-b">
        <Logo className="h-8" />
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link href="#features" className="text-sm font-medium hover:underline underline-offset-4">
            Features
          </Link>
          <Button asChild variant="outline">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Link href="/signup">Sign Up</Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1">
        <section className="relative w-full h-[60vh] pt-12 md:pt-24 lg:pt-32">
            {heroImage && 
              <Image
                src={heroImage.imageUrl}
                alt="Farm landscape"
                layout="fill"
                objectFit="cover"
                className="z-0"
                data-ai-hint={heroImage.imageHint}
                priority
            />}
            <div className="absolute inset-0 bg-black/50 z-10"/>
            <div className="container px-4 md:px-6 relative z-20">
                <div className="flex flex-col items-center space-y-4 text-center text-white">
                    <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                        Empowering Farmers with AI Technology
                    </h1>
                    <p className="max-w-[600px] md:text-xl">
                        KrishiSetu is your all-in-one platform for crop advisory, market access, and community support.
                    </p>
                    <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                        <Link href="/signup">Get Started for Free</Link>
                    </Button>
                </div>
            </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Features for Modern Farming</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  KrishiSetu provides the tools and insights you need to increase productivity and profitability.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 mt-12">
              {features.map((feature, index) => (
                 <Card key={index} className="h-full">
                    <CardHeader className="flex flex-row items-center gap-4">
                        <div className="bg-primary/10 p-3 rounded-full">
                            <feature.icon className="h-6 w-6 text-primary" />
                        </div>
                        <CardTitle>{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 KrishiSetu. All rights reserved.</p>
      </footer>
    </div>
  );
}
