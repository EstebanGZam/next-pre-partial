"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Container,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Avatar,
  CircularProgress,
  Typography,
} from "@mui/material";
import { getPosts, createPost, getUserById } from "@/services/posts";
import { useStore } from "@/store/useStore";
import UserInfo from "@/components/UserInfo";
import PostList from "@/components/PostList";

export default function FeedPage() {
  const router = useRouter();

  // Estado global de Zustand
  const { user, posts, setPosts, setUser, addPost, initialize } = useStore();

  // Estado local solo para el formulario
  const [newPostContent, setNewPostContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Inicializa el store y carga datos
  useEffect(() => {
    const loadData = async () => {
      // Inicializa el store (recupera token de localStorage)
      initialize();

      // Verifica si hay token después de inicializar
      const currentToken = useStore.getState().token;

      if (!currentToken) {
        router.push("/login");
        return;
      }

      try {
        // Carga posts
        const postsData = await getPosts();
        setPosts(postsData);

        // Carga usuario actual solo si no está en el store
        if (!user) {
          const userData = await getUserById(1);
          setUser(userData);
        }
      } catch (error) {
        console.error("Error cargando datos:", error);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router, initialize, setPosts, setUser, user]);

  // Maneja la creación de un nuevo post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPostContent.trim() || !user) return;

    setSubmitting(true);
    try {
      const newPost = await createPost(newPostContent, user.id);
      // Agrega el nuevo post al store global
      addPost(newPost);
      setNewPostContent("");
    } catch (error) {
      console.error("Error creando post:", error);
      alert("Error al crear el post");
    } finally {
      setSubmitting(false);
    }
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

  if (!user) {
    return null;
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Usuario autenticado */}
      <UserInfo user={user} />

      {/* Formulario para crear nuevo post */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <form onSubmit={handleCreatePost}>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Avatar sx={{ bgcolor: "primary.main" }}>
                {user.first_name[0]}
                {user.last_name[0]}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder={`¿Qué estás pensando, ${user.first_name}?`}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  variant="outlined"
                  sx={{ mb: 2 }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={!newPostContent.trim() || submitting}
                >
                  {submitting ? "Enviando..." : "Enviar"}
                </Button>
              </Box>
            </Box>
          </form>
        </CardContent>
      </Card>

      {/* Lista de posts */}
      <Typography variant="h5" gutterBottom>
        Publicaciones
      </Typography>
      <PostList posts={posts} />
    </Container>
  );
}
