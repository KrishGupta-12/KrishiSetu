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
  {
    name: "Priya Singh",
    role: "Lead AI Engineer",
    department: "Technology",
    bio: "Priya architects our advanced AI models, from crop diagnosis to market trend predictions, turning complex data into actionable insights for farmers.",
    avatarId: "avatar-buyer",
    initials: "PS",
    linkedin: "https://www.linkedin.com/in/example",
    email: "mailto:contact@krishisetu.com"
  },
  {
    name: "Rahul Desai",
    role: "Head of Operations",
    department: "Operations",
    bio: "Rahul ensures the seamless functioning of our marketplace and farmer outreach programs, connecting rural communities with our digital platform.",
    avatarId: "avatar-farmer-2",
    initials: "RD",
    linkedin: "https://www.linkedin.com/in/example",
    email: "mailto:contact@krishisetu.com"
  },
   {
    name: "Sunita Sharma",
    role: "Frontend Developer",
    department: "Technology",
    bio: "Sunita crafts the user-friendly interfaces that make KrishiSetu accessible and intuitive for every user, from farmers to institutional buyers.",
    avatarId: "avatar-farmer",
    initials: "SS",
    linkedin: "https://www.linkedin.com/in/example",
    email: "mailto:contact@krishisetu.com"
  },
];

export default function TeamPage() {
    
  const renderMemberCard = (member: typeof teamMembers[0]) => {
     const memberImage = PlaceHolderImages.find(p => p.id === member.avatarId);
     return (
        <Card key={member.name} className="max-w-sm w-full hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="items-center text-center">
                <Avatar className="h-28 w-28 mb-4">
                {memberImage ? <AvatarImage src={memberImage.imageUrl} alt={member.name} /> : null}
                <AvatarFallback>{member.initials}</AvatarFallback>
                </Avatar>
                <CardTitle className="text-2xl">{member.name}</CardTitle>
                <p className="text-base text-primary font-semibold">{member.role}</p>
            </CardHeader>
            <CardContent>
                <p className="text-center text-muted-foreground mb-4 h-24">{member.bio}</p>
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
  }
    
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Meet Our Team</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Passionate minds behind KrishiSetu – empowering farmers with AI and technology.
        </p>
      </div>

      <div className="space-y-16">
        <div>
            <h2 className="text-3xl font-bold text-center mb-8 border-b pb-4">Founders & Leadership</h2>
            <div className="flex justify-center">
                {teamMembers.filter(m => m.department === 'Leadership').map(renderMemberCard)}
            </div>
        </div>

        <div>
            <h2 className="text-3xl font-bold text-center mb-8 border-b pb-4">Technology & AI</h2>
            <div className="flex flex-wrap justify-center gap-8">
                {teamMembers.filter(m => m.department === 'Technology').map(renderMemberCard)}
            </div>
        </div>
        
        <div>
            <h2 className="text-3xl font-bold text-center mb-8 border-b pb-4">Operations & Outreach</h2>
            <div className="flex flex-wrap justify-center gap-8">
                {teamMembers.filter(m => m.department === 'Operations').map(renderMemberCard)}
            </div>
        </div>

         <div className="text-center text-muted-foreground italic">
            <p>Advisory & Partnership team members coming soon...</p>
         </div>

      </div>
    </div>
  );
}
