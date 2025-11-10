"use client";

import { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Avatar,
  Card,
  CardContent,
} from "@mui/material";
import { createComment } from "@/services/comments";
import { getPostById, Post } from "@/services/posts";
import { useStore } from "@/store/useStore";

interface NewCommentProps {
  postId: number;
  userId: number;
  onCommentAdded: (updatedPost: Post) => void;
}

export default function NewComment({
  postId,
  userId,
  onCommentAdded,
}: NewCommentProps) {
  const user = useStore((state) => state.user);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) return;

    setSubmitting(true);
    try {
      // Crea el comentario
      await createComment(postId, content, userId);

      // Recarga el post actualizado con el nuevo comentario
      const updatedPost = await getPostById(postId.toString());
      onCommentAdded(updatedPost);

      // Limpia el input
      setContent("");
    } catch (error) {
      console.error("Error creando comentario:", error);
      alert("Error al crear el comentario");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Avatar sx={{ bgcolor: "primary.main" }}>
              {user.first_name[0]}
              {user.last_name[0]}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                placeholder={`¿Qué estás pensando, ${user.first_name}?`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                variant="outlined"
                sx={{ mb: 2 }}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={!content.trim() || submitting}
                size="small"
              >
                {submitting ? "Enviando..." : "Comentar"}
              </Button>
            </Box>
          </Box>
        </form>
      </CardContent>
    </Card>
  );
}
