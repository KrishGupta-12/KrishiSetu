'use client'

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThumbsUp, MessageSquare, Send } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth';

const initialPosts = [
    {
        id: 'post-1',
        author: 'Sita Devi',
        authorRole: 'farmer',
        avatarId: 'avatar-farmer',
        content: "My corn crop is showing yellow leaves. I've tried nitrogen supplements but it's not helping. Any advice?",
        likes: 5,
        comments: [
            { id: 'comment-1', author: 'Expert Agri', authorRole: 'expert', avatarId: 'avatar-admin', content: 'This could be a magnesium deficiency. Have you tested your soil pH?' },
            { id: 'comment-2', author: 'Ramesh Kumar', authorRole: 'farmer', avatarId: 'avatar-farmer', content: 'I had a similar issue. A good dose of Epsom salt worked for me.' },
        ]
    },
    {
        id: 'post-2',
        author: 'Admin',
        authorRole: 'admin',
        avatarId: 'avatar-admin',
        content: "New government subsidy announced for drip irrigation systems. Check the portal for details and apply before the deadline!",
        likes: 12,
        comments: []
    }
]

export default function CommunityPage() {
    const { user } = useAuth();
    const [posts, setPosts] = useState(initialPosts);
    const [newPostContent, setNewPostContent] = useState('');

    const handlePostSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPostContent.trim() || !user) return;

        const newPost = {
            id: `post-${Date.now()}`,
            author: user.name || 'Anonymous Farmer',
            authorRole: 'farmer',
            avatarId: 'avatar-farmer',
            content: newPostContent,
            likes: 0,
            comments: []
        };

        setPosts([newPost, ...posts]);
        setNewPostContent('');
    }

    const getAvatar = (avatarId: string) => PlaceHolderImages.find(p => p.id === avatarId)?.imageUrl || '';

    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-3xl font-bold tracking-tight">Farmer Community</h1>
                <p className="text-muted-foreground">
                    Ask questions, share knowledge, and connect with fellow farmers and experts.
                </p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Create a New Post</CardTitle>
                </CardHeader>
                <form onSubmit={handlePostSubmit}>
                    <CardContent>
                        <Textarea 
                            placeholder="What's on your mind? Ask a question or share an update..."
                            value={newPostContent}
                            onChange={(e) => setNewPostContent(e.target.value)}
                            className="min-h-[100px]"
                        />
                    </CardContent>
                    <CardFooter>
                         <Button type="submit" disabled={!newPostContent.trim()}>
                            <Send className="mr-2 h-4 w-4" /> Post to Community
                        </Button>
                    </CardFooter>
                </form>
            </Card>

            <div className="space-y-6">
                {posts.map(post => (
                    <Card key={post.id}>
                        <CardHeader>
                            <div className="flex items-start gap-4">
                                <Avatar>
                                    <AvatarImage src={getAvatar(post.avatarId)} />
                                    <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{post.author}</p>
                                    <p className="text-sm text-muted-foreground capitalize">{post.authorRole}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{post.content}</p>
                        </CardContent>
                        <CardFooter className="flex justify-between">
                            <Button variant="ghost" size="sm">
                                <ThumbsUp className="mr-2 h-4 w-4" /> {post.likes} Likes
                            </Button>
                            <Button variant="ghost" size="sm">
                                <MessageSquare className="mr-2 h-4 w-4" /> {post.comments.length} Comments
                            </Button>
                        </CardFooter>
                         {post.comments.length > 0 && (
                            <div className="border-t pt-4 px-6 pb-6 space-y-4">
                                {post.comments.map(comment => (
                                    <div key={comment.id} className="flex items-start gap-3">
                                         <Avatar className="h-8 w-8">
                                            <AvatarImage src={getAvatar(comment.avatarId)} />
                                            <AvatarFallback>{comment.author.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                         <div className="bg-secondary/50 rounded-lg p-3 flex-1">
                                            <p className="font-semibold text-sm">{comment.author}
                                                <span className="text-xs text-muted-foreground ml-2 capitalize">({comment.authorRole})</span>
                                            </p>
                                            <p className="text-sm text-muted-foreground">{comment.content}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                ))}
            </div>
        </div>
    )
}
