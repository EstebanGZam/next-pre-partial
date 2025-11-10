"use client";

import { useEffect, useState } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { Post, getUserById, User } from "@/services/posts";
import PostCard from "./PostCard";

interface PostListProps {
  posts: Post[];
}

export default function PostList({ posts }: PostListProps) {
  const [users, setUsers] = useState<{ [key: number]: User }>({});
  const [loading, setLoading] = useState(true);

  // Carga información de usuarios
  useEffect(() => {
    const loadUsers = async () => {
      try {
        // Obtiene IDs únicos de usuarios
        const userIds = [...new Set(posts.map((post) => post.user_id))];

        // Carga cada usuario
        const usersData: { [key: number]: User } = {};
        for (const userId of userIds) {
          const user = await getUserById(userId);
          usersData[userId] = user;
        }

        setUsers(usersData);
      } catch (error) {
        console.error("Error cargando usuarios:", error);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [posts]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (posts.length === 0) {
    return (
      <Typography
        variant="body1"
        color="text.secondary"
        align="center"
        sx={{ py: 4 }}
      >
        No hay posts aún. ¡Sé el primero en publicar!
      </Typography>
    );
  }

  return (
    <Box>
      {posts.map((post) => {
        const user = users[post.user_id];
        if (!user) return null;

        return (
          <PostCard
            key={post.id}
            post={post}
            userName={`${user.first_name} ${user.last_name}`}
            userUsername={user.username}
          />
        );
      })}
    </Box>
  );
}
