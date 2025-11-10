"use client";

import { useEffect, useState } from "react";
import { Box, Typography, Avatar, Card, CardContent } from "@mui/material";
import { Comment } from "@/services/posts";
import { getUserById, User } from "@/services/posts";

interface CommentListProps {
  comments: Comment[];
}

export default function CommentList({ comments }: CommentListProps) {
  const [users, setUsers] = useState<{ [key: number]: User }>({});

  useEffect(() => {
    const loadUsers = async () => {
      // Obtiene IDs únicos de usuarios
      const userIds = [...new Set(comments.map((comment) => comment.user_id))];

      // Carga cada usuario
      const usersData: { [key: number]: User } = {};
      for (const userId of userIds) {
        try {
          const user = await getUserById(userId);
          usersData[userId] = user;
        } catch (error) {
          console.error(`Error cargando usuario ${userId}:`, error);
        }
      }

      setUsers(usersData);
    };

    if (comments.length > 0) {
      loadUsers();
    }
  }, [comments]);

  if (comments.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
        No hay comentarios aún. ¡Sé el primero en comentar!
      </Typography>
    );
  }

  // Formatea la fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();

    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return "justo ahora";
    if (diffMinutes < 60)
      return `hace ${diffMinutes} ${diffMinutes === 1 ? "minuto" : "minutos"}`;
    if (diffHours < 24)
      return `hace ${diffHours} ${diffHours === 1 ? "hora" : "horas"}`;
    return `hace ${diffDays} ${diffDays === 1 ? "día" : "días"}`;
  };

  return (
    <Box>
      {comments.map((comment) => {
        const user = users[comment.user_id];
        if (!user) return null;

        return (
          <Card key={comment.id} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Avatar sx={{ bgcolor: "secondary.main" }}>
                  {user.first_name[0]}
                  {user.last_name[0]}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight="bold">
                      {user.first_name} {user.last_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      @{user.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      · {formatDate(comment.created_at)}
                    </Typography>
                  </Box>
                  <Typography variant="body2">{comment.content}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
}
