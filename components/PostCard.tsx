"use client";

import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Button,
} from "@mui/material";
import { Post } from "@/services/posts";
import { useRouter } from "next/navigation";

interface PostCardProps {
  post: Post;
  userName: string;
  userUsername: string;
}

export default function PostCard({
  post,
  userName,
  userUsername,
}: PostCardProps) {
  const router = useRouter();

  // Formatea la fecha de manera legible
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();

    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return 'justo ahora';
    if (diffMinutes < 60) return `hace ${diffMinutes} ${diffMinutes === 1 ? 'minuto' : 'minutos'}`;
    if (diffHours < 24) return `hace ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`;
    return `hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`;
  };

  // Genera iniciales para el avatar
  const getInitials = (name: string) => {
    const parts = name.split(" ");
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.substring(0, 2).toUpperCase();
  };

  const handleViewComments = () => {
    router.push(`/posts/${post.id}`);
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        {/* Header del post con usuario */}
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <Avatar sx={{ bgcolor: "primary.main", mr: 2 }}>
            {getInitials(userName)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" fontWeight="bold">
              {userName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              @{userUsername}
            </Typography>
          </Box>
        </Box>

        {/* Contenido del post */}
        <Typography variant="body1" sx={{ mb: 2 }}>
          {post.content}
        </Typography>

        {/* Footer con fecha y botón de comentarios */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {formatDate(post.created_at)}
          </Typography>

          <Button size="small" onClick={handleViewComments} variant="text">
            {post.comments?.length || 0} comentarios
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
