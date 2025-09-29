
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThumbsUp, MessageSquare, Send } from 'lucide-react';
import { useAuth, User } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, query, onSnapshot, orderBy, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

interface Comment {
    id: string;
    authorName: string;
    authorRole: User['role'];
    authorId: string;
    content: string;
    createdAt: any;
}

interface Post {
    id: string;
    authorName: string;
    authorRole: User['role'];
    authorId: string;
    content: string;
    likes: string[]; // Array of user IDs
    comments: Comment[];
    createdAt: any;
}


export default function CommunityPage() {
    const { user } = useAuth() as {user: User};
    const [posts, setPosts] = useState<Post[]>([]);
    const [newPostContent, setNewPostContent] = useState('');
    const [newComment, setNewComment] = useState('');

    useEffect(() => {
        const q = query(collection(db, 'communityPosts'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
            setPosts(postsData);
        });
        return () => unsubscribe();
    }, []);

    const handlePostSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPostContent.trim() || !user) return;

        await addDoc(collection(db, 'communityPosts'), {
            authorName: user.name,
            authorRole: user.role,
            authorId: user.digitalId,
            content: newPostContent,
            likes: [],
            comments: [],
            createdAt: serverTimestamp()
        });

        setNewPostContent('');
    }
    
    const handleLike = async (postId: string, currentLikes: string[]) => {
        if (!user) return;
        const postRef = doc(db, 'communityPosts', postId);
        if (currentLikes.includes(user.id)) {
            await updateDoc(postRef, { likes: arrayRemove(user.id) });
        } else {
            await updateDoc(postRef, { likes: arrayUnion(user.id) });
        }
    }
    
    const handleCommentSubmit = async (postId: string) => {
         if (!newComment.trim() || !user) return;
         
         const comment: Omit<Comment, 'id' | 'createdAt'> = {
            authorName: user.name,
            authorRole: user.role,
            authorId: user.digitalId,
            content: newComment,
         };

         // Firestore doesn't support adding to nested arrays directly in a scalable way.
         // In a real large-scale app, comments would be a subcollection.
         // For this app's scale, we'll fetch, update, and write back.
         const post = posts.find(p => p.id === postId);
         if (post) {
            const postRef = doc(db, 'communityPosts', postId);
            const newCommentWithTimestamp = {...comment, createdAt: new Date(), id: `comment-${Date.now()}`};
            const updatedComments = [...post.comments, newCommentWithTimestamp];
            await updateDoc(postRef, { comments: updatedComments });
            setNewComment('');
         }
    }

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
                                    <AvatarFallback>{post.authorName.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{post.authorName}</p>
                                    <p className="text-sm text-muted-foreground capitalize">{post.authorRole}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground whitespace-pre-wrap">{post.content}</p>
                        </CardContent>
                        <CardFooter className="flex justify-between border-t pt-4">
                            <Button variant="ghost" size="sm" onClick={() => handleLike(post.id, post.likes)}>
                                <ThumbsUp className={`mr-2 h-4 w-4 ${post.likes.includes(user.id) ? 'text-blue-500 fill-blue-500' : ''}`} /> {post.likes.length} Likes
                            </Button>
                            <Button variant="ghost" size="sm">
                                <MessageSquare className="mr-2 h-4 w-4" /> {post.comments.length} Comments
                            </Button>
                        </CardFooter>
                         <div className="border-t pt-4 px-6 pb-6 space-y-4">
                             {post.comments.length > 0 && post.comments.map(comment => (
                                <div key={comment.id} className="flex items-start gap-3">
                                     <Avatar className="h-8 w-8">
                                        <AvatarFallback>{comment.authorName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                     <div className="bg-secondary/50 rounded-lg p-3 flex-1">
                                        <p className="font-semibold text-sm">{comment.authorName}
                                            <span className="text-xs text-muted-foreground ml-2 capitalize">({comment.authorRole})</span>
                                        </p>
                                        <p className="text-sm text-muted-foreground">{comment.content}</p>
                                    </div>
                                </div>
                            ))}
                            <div className="flex gap-2">
                                <Textarea
                                  placeholder="Write a comment..."
                                  value={newComment}
                                  onChange={(e) => setNewComment(e.target.value)}
                                  className="h-10"
                                />
                                <Button onClick={() => handleCommentSubmit(post.id)} disabled={!newComment.trim()}>
                                    <Send className="h-4 w-4"/>
                                </Button>
                            </div>
                         </div>
                    </Card>
                ))}
            </div>
        </div>
    )
}
