import api from "./api";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  address: string;
  is_active: boolean;
}

export interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: number;
}

export interface Post {
  id: number;
  content: string;
  created_at: string;
  user_id: number;
  comments: Comment[];
}

// Obtiene todos los posts
export const getPosts = async (): Promise<Post[]> => {
  const response = await api.get<Post[]>("/posts");
  return response.data;
};

// Crea un nuevo post
export const createPost = async (
  content: string,
  userId: number
): Promise<Post> => {
  const newPost = {
    content,
    user_id: userId,
    created_at: new Date().toISOString(),
    comments: [],
  };

  const response = await api.post<Post>("/posts", newPost);
  return response.data;
};

// Obtiene un post específico por ID
export const getPostById = async (id: string): Promise<Post> => {
  const response = await api.get<Post>(`/posts/${id}`);
  return response.data;
};

// Obtiene información del usuario
export const getUserById = async (id: number): Promise<User> => {
  const response = await api.get<User>(`/users/${id}`);
  return response.data;
};
