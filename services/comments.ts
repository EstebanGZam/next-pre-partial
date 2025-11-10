import api from "./api";
import { Comment } from "./posts";

// Crea un nuevo comentario en un post
export const createComment = async (
  postId: number,
  content: string,
  userId: number
): Promise<Comment> => {
  // Primero obtiene el post completo
  const postResponse = await api.get(`/posts/${postId}`);
  const post = postResponse.data;

  // Crea el nuevo comentario
  const newComment: Comment = {
    id: Date.now().toString(), // ID temporal (json-server lo reemplazará)
    content,
    user_id: userId,
    created_at: new Date().toISOString(),
  };

  // Agrega el comentario al array de comentarios del post
  const updatedComments = [...(post.comments || []), newComment];

  // Actualiza el post con los nuevos comentarios
  await api.patch(`/posts/${postId}`, {
    comments: updatedComments,
  });

  // Retorna el comentario que acabamos de crear
  return newComment;
};
