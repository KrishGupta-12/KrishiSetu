import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const teamMembers = [
  {
    name: "Arjun Verma",
    role: "Founder & CEO",
    bio: "Arjun is a passionate technologist with roots in farming. He founded KrishiSetu with the vision of bridging the technology gap for farmers in India and creating a sustainable agricultural ecosystem.",
    avatarId: "avatar-admin"
  },
];

export default function TeamPage() {
    const ceoImage = PlaceHolderImages.find(p => p.id === 'avatar-admin');
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Our Team</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          The minds behind KrishiSetu, dedicated to revolutionizing agriculture.
        </p>
      </div>

      <div className="flex justify-center">
        {teamMembers.map((member) => (
          <Card key={member.name} className="max-w-md">
            <CardHeader className="items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                {ceoImage && <AvatarImage src={ceoImage.imageUrl} alt={member.name} />}
                <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-2xl">{member.name}</CardTitle>
              <p className="text-base text-primary font-semibold">{member.role}</p>
            </CardHeader>
            <CardContent>
              <p className="text-center text-muted-foreground">{member.bio}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
