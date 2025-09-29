import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Linkedin, Mail } from 'lucide-react';
import Link from 'next/link';

const teamMembers = [
  {
    name: "Arjun Verma",
    role: "Founder & CEO",
    department: "Leadership",
    bio: "Arjun leads the vision of KrishiSetu, combining his passion for technology with his agricultural roots to build smarter farming solutions for a sustainable future.",
    avatarId: "avatar-admin",
    initials: "AV",
    linkedin: "https://www.linkedin.com/in/example",
    email: "mailto:contact@krishisetu.com"
  },
];

export default function TeamPage() {
    
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Meet Our Team</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Passionate minds behind KrishiSetu – empowering farmers with AI and technology.
        </p>
      </div>

      <div className="space-y-12">
        <div>
            <h2 className="text-2xl font-bold text-center mb-8">Founders & Leadership</h2>
            <div className="flex justify-center">
                {teamMembers.filter(m => m.department === 'Leadership').map((member) => {
                 const memberImage = PlaceHolderImages.find(p => p.id === member.avatarId);
                 return (
                  <Card key={member.name} className="max-w-sm w-full hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="items-center text-center">
                      <Avatar className="h-28 w-28 mb-4">
                        {memberImage && <AvatarImage src={memberImage.imageUrl} alt={member.name} />}
                        <AvatarFallback>{member.initials}</AvatarFallback>
                      </Avatar>
                      <CardTitle className="text-2xl">{member.name}</CardTitle>
                      <p className="text-base text-primary font-semibold">{member.role}</p>
                    </CardHeader>
                    <CardContent>
                      <p className="text-center text-muted-foreground mb-4">{member.bio}</p>
                      <div className="flex justify-center gap-4">
                        <Link href={member.linkedin} target="_blank">
                            <Linkedin className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                        </Link>
                         <Link href={member.email}>
                            <Mail className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                 )
                })}
            </div>
        </div>

         {/* Placeholder for future team sections */}
         <div className="text-center text-muted-foreground italic">
            <p>More team members from Tech, Operations, and Advisory are coming soon...</p>
         </div>

      </div>
    </div>
  );
}
