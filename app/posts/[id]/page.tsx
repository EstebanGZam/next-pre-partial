"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Container,
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  CircularProgress,
  Divider,
} from "@mui/material";
import { getPostById, getUserById, Post, User } from "@/services/posts";
import { useStore } from "@/store/useStore";
import UserInfo from "@/components/UserInfo";
import NewComment from "@/components/NewComment";
import CommentList from "@/components/CommentList";

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;

  const { user, initialize } = useStore();
  const [post, setPost] = useState<Post | null>(null);
  const [postAuthor, setPostAuthor] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      initialize();
      const currentToken = useStore.getState().token;

      if (!currentToken) {
        router.push("/login");
        return;
      }

      try {
        // Carga el post
        const postData = await getPostById(postId);
        setPost(postData);

        // Carga el autor del post
        const author = await getUserById(postData.user_id);
        setPostAuthor(author);

        // Carga usuario actual si no está en el store
        if (!user) {
          const userData = await getUserById(1);
          useStore.getState().setUser(userData);
        }
      } catch (error) {
        console.error("Error cargando post:", error);
        router.push("/feed");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [postId, router, initialize, user]);

  const handleCommentAdded = (updatedPost: Post) => {
    setPost(updatedPost);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!post || !postAuthor || !user) {
    return null;
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Usuario autenticado */}
      <UserInfo user={user} />

      {/* Post completo */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <Avatar sx={{ bgcolor: "primary.main", mr: 2 }}>
              {postAuthor.first_name[0]}
              {postAuthor.last_name[0]}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                {postAuthor.first_name} {postAuthor.last_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                @{postAuthor.username}
              </Typography>
            </Box>
          </Box>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {post.content}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {new Date(post.created_at).toLocaleDateString("es-ES", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Typography>
        </CardContent>
      </Card>

      <Divider sx={{ my: 3 }} />

      {/* Formulario para agregar comentario */}
      <Typography variant="h6" gutterBottom>
        Agregar comentario
      </Typography>
      <NewComment
        postId={Number(postId)}
        userId={user.id}
        onCommentAdded={handleCommentAdded}
      />

      {/* Lista de comentarios */}
      <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
        Comentarios ({post.comments?.length || 0})
      </Typography>
      <CommentList comments={post.comments || []} />
    </Container>
  );
}
