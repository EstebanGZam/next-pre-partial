import { create } from 'zustand'
import { User, Post } from '@/services/posts'

interface AppState {
  // Estado
  user: User | null
  posts: Post[]
  token: string | null
  loading: boolean

  // Acciones
  setUser: (user: User | null) => void
  setPosts: (posts: Post[]) => void
  addPost: (post: Post) => void
  setToken: (token: string | null) => void
  setLoading: (loading: boolean) => void
  logout: () => void

  // Inicialización (recupera token de localStorage)
  initialize: () => void
}

export const useStore = create<AppState>((set) => ({
  // Estado inicial
  user: null,
  posts: [],
  token: null,
  loading: false,

  // Acciones
  setUser: (user) => set({ user }),

  setPosts: (posts) => set({ posts }),

  addPost: (post) => set((state) => ({ posts: [post, ...state.posts] })),

  setToken: (token) => {
    set({ token })
    // Sincroniza con localStorage
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  },

  setLoading: (loading) => set({ loading }),

  logout: () => {
    set({ user: null, posts: [], token: null })
    localStorage.removeItem('token')
  },

  // Recupera el token del localStorage al iniciar
  initialize: () => {
    const token = localStorage.getItem('token')
    if (token) {
      set({ token })
    }
  },
}))
