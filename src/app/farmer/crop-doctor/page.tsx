'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Upload, Leaf, AlertTriangle, Clock } from 'lucide-react';
import { getCropAdvisoryAction } from './actions';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { formatDistanceToNow } from 'date-fns';

interface AdvisoryHistoryItem {
  id: string;
  advisory: string;
  date: Date;
  image: string;
}

export default function CropDoctorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [advisory, setAdvisory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<AdvisoryHistoryItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const storedHistory = localStorage.getItem('crop-doctor-history');
    if (storedHistory) {
      // Need to parse dates correctly
      const parsed = JSON.parse(storedHistory).map((item: any) => ({...item, date: new Date(item.date)}));
      setHistory(parsed);
    }
  }, []);

  const saveToHistory = (newAdvisory: string, image: string) => {
    const newHistoryItem: AdvisoryHistoryItem = {
      id: `hist-${Date.now()}`,
      advisory: newAdvisory,
      date: new Date(),
      image: image,
    };
    const updatedHistory = [newHistoryItem, ...history].slice(0, 5); // Keep last 5
    setHistory(updatedHistory);
    localStorage.setItem('crop-doctor-history', JSON.stringify(updatedHistory));
  };


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: 'destructive',
          title: 'File too large',
          description: 'Please upload an image smaller than 4MB.',
        });
        return;
      }
      setFile(selectedFile);
      setAdvisory(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleGetAdvisory = async () => {
    if (!preview) {
      toast({
        variant: 'destructive',
        title: 'No image selected',
        description: 'Please upload an image of your crop.',
      });
      return;
    }

    setIsLoading(true);
    setAdvisory(null);

    try {
      const result = await getCropAdvisoryAction(preview);
      if (result.error) {
        throw new Error(result.error);
      }
      const newAdvisoryText = result.advisory || 'Could not generate advisory.';
      setAdvisory(newAdvisoryText);
      saveToHistory(newAdvisoryText, preview);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const viewHistoryItem = (item: AdvisoryHistoryItem) => {
      setPreview(item.image);
      setAdvisory(item.advisory);
  }

  const cropImage = PlaceHolderImages.find(p => p.id === 'crop-1');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Crop Doctor</h1>
        <p className="text-muted-foreground">
          Get instant analysis and advice for your crops.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Upload Crop Photo</CardTitle>
            <CardDescription>
              Select a clear photo of the affected crop area.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className="relative aspect-video w-full border-2 border-dashed border-muted-foreground/50 rounded-lg flex items-center justify-center cursor-pointer hover:bg-accent/10 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                <Image
                  src={preview}
                  alt="Crop preview"
                  layout="fill"
                  objectFit="contain"
                  className="rounded-lg"
                />
              ) : (
                <div className="text-center text-muted-foreground">
                  <Upload className="mx-auto h-12 w-12" />
                  <p>Click to upload or drag & drop</p>
                  <p className="text-xs">Max file size: 4MB</p>
                </div>
              )}
            </div>
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept="image/png, image/jpeg, image/webp"
            />
            <Button
              onClick={handleGetAdvisory}
              disabled={isLoading || !preview}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Leaf className="mr-2 h-4 w-4" />
              )}
              Analyze Crop
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>AI Advisory</CardTitle>
            <CardDescription>
              Analysis and recommendations from our AI.
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[300px]">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Analyzing your crop...</p>
              </div>
            )}
            {advisory && (
              <div className="space-y-4">
                 <div className="prose prose-sm max-w-none">
                  <p>{advisory}</p>
                </div>
              </div>
            )}
            {!isLoading && !advisory && (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <p>Your crop analysis will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-8 md:grid-cols-2">
         <Card>
            <CardHeader>
              <CardTitle>Recent Advisories</CardTitle>
              <CardDescription>Your last 5 crop analyses.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {history.length > 0 ? (
                history.map(item => (
                  <button key={item.id} onClick={() => viewHistoryItem(item)} className="w-full text-left p-2 rounded-lg hover:bg-accent/20 transition-colors">
                    <div className="flex items-center gap-4">
                      <Image src={item.image} alt="history item" width={64} height={64} objectFit="cover" className="rounded-md" />
                      <div className="flex-1">
                        <p className="text-sm font-medium truncate">{item.advisory}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(item.date, { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8">No history yet.</p>
              )}
            </CardContent>
         </Card>

         <Card>
          <CardHeader>
            <CardTitle>Example Analysis</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 items-start">
              {cropImage && 
                <Image
                  src={cropImage.imageUrl}
                  alt="Example crop"
                  width={600}
                  height={400}
                  className="rounded-lg w-full aspect-video object-cover"
                  data-ai-hint={cropImage.imageHint}
                />
              }
              <div className="space-y-2 text-sm text-muted-foreground">
                <h3 className="font-semibold text-lg text-foreground">Tomato Plant - Early Blight</h3>
                <p><strong className="text-foreground">Symptoms:</strong> The image shows dark, concentric lesions on the lower leaves, a classic sign of Early Blight (Alternaria solani).</p>
                <p><strong className="text-foreground">Recommendation:</strong> Immediately remove and destroy affected leaves. Ensure good air circulation around plants. Apply a copper-based or chlorothalonil fungicide, following label instructions. Consider crop rotation for next season.</p>
              </div>
          </CardContent>
         </Card>
       </div>
    </div>
  );
}
