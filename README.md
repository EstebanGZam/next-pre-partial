# Guía Completa de Desarrollo con Next.js

Esta guía te ayudará a construir un proyecto Next.js desde cero con todas las características modernas.

---

## 1. INICIO DE PROYECTO

### Crear un nuevo proyecto Next.js
```bash
npx create-next-app@latest nombre-proyecto
```

**Opciones recomendadas durante la instalación:**
- TypeScript: Yes
- ESLint: Yes
- Tailwind CSS: Yes
- `src/` directory: No (usar `app/` directamente)
- App Router: Yes
- Import alias: Yes (@/*)

### Comandos esenciales
```bash
npm run dev          # Inicia el servidor de desarrollo (localhost:3000)
npm run build        # Construye la aplicación para producción
npm run start        # Inicia el servidor de producción
npm run lint         # Ejecuta el linter
```

---

## 2. ESTRUCTURA DE CARPETAS

```
proyecto/
├── app/                    # App Router (Next.js 13+)
│   ├── layout.tsx         # Layout raíz (obligatorio)
│   ├── page.tsx           # Página principal (/)
│   ├── globals.css        # Estilos globales
│   ├── login/
│   │   └── page.tsx       # Ruta: /login
│   ├── feed/
│   │   └── page.tsx       # Ruta: /feed
│   └── posts/
│       └── [id]/
│           └── page.tsx   # Ruta dinámica: /posts/123
├── components/            # Componentes reutilizables
├── services/              # Lógica de servicios/API
├── store/                 # State management (Zustand)
├── lib/                   # Utilidades y funciones helper
├── public/                # Archivos estáticos
└── .env.local            # Variables de entorno
```

---

## 3. CONCEPTOS CLAVE DE NEXT.JS

### 3.1 Server Components vs Client Components

**Server Components (por defecto):**
```tsx
// app/page.tsx
// NO necesita "use client"
export default function Page() {
  // Puede hacer fetch de datos directamente
  // Se renderiza en el servidor
  return <div>Server Component</div>
}
```

**Client Components:**
```tsx
// components/LoginForm.tsx
"use client"  // ← OBLIGATORIO al inicio del archivo

import { useState } from "react"

export default function LoginForm() {
  const [email, setEmail] = useState("")
  // Puede usar hooks, eventos, localStorage, etc.
  return <form>...</form>
}
```

**¿Cuándo usar "use client"?**
- Cuando uses hooks de React (useState, useEffect, useContext, etc.)
- Cuando uses event listeners (onClick, onChange, etc.)
- Cuando uses browser APIs (localStorage, window, etc.)
- Cuando uses librerías que requieren browser (Zustand hooks, MUI, etc.)

### 3.2 Rutas y Navegación

**Estructura de rutas:**
```
app/
├── page.tsx              → /
├── about/
│   └── page.tsx          → /about
├── blog/
│   ├── page.tsx          → /blog
│   └── [slug]/
│       └── page.tsx      → /blog/mi-post
└── dashboard/
    ├── layout.tsx        → Layout compartido
    ├── page.tsx          → /dashboard
    └── settings/
        └── page.tsx      → /dashboard/settings
```

**Rutas dinámicas:**
```tsx
// app/posts/[id]/page.tsx
"use client"
import { useParams } from "next/navigation"

export default function PostDetail() {
  const params = useParams()
  const postId = params.id  // Obtiene el ID de la URL

  return <div>Post ID: {postId}</div>
}
```

**Navegación programática:**
```tsx
"use client"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter()

  const handleLogin = () => {
    // Navegar a otra ruta
    router.push('/feed')

    // Otras opciones:
    // router.back()     - Volver atrás
    // router.refresh()  - Recargar página
    // router.replace('/feed') - Navegar sin agregar al historial
  }

  return <button onClick={handleLogin}>Login</button>
}
```

**Links:**
```tsx
import Link from "next/link"

export default function Nav() {
  return (
    <nav>
      <Link href="/">Inicio</Link>
      <Link href="/about">Acerca</Link>
      <Link href={`/posts/${postId}`}>Ver Post</Link>
    </nav>
  )
}
```

### 3.3 Layouts

**Layout raíz (obligatorio):**
```tsx
// app/layout.tsx
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Mi App",
  description: "Descripción de mi app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
```

**Layout anidado:**
```tsx
// app/dashboard/layout.tsx
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div>
      <nav>Barra de navegación del dashboard</nav>
      <main>{children}</main>
    </div>
  )
}
```

### 3.4 Optimización de Imágenes

```tsx
import Image from "next/image"

export default function Profile() {
  return (
    <div>
      {/* Imagen local */}
      <Image
        src="/logo.png"
        alt="Logo"
        width={200}
        height={100}
        priority  // Carga con prioridad
      />

      {/* Imagen externa */}
      <Image
        src="https://example.com/photo.jpg"
        alt="Foto"
        width={400}
        height={300}
        loading="lazy"  // Carga diferida
      />
    </div>
  )
}
```

---

## 4. GESTIÓN DE ESTADO CON ZUSTAND

### Instalación
```bash
npm install zustand
```

### Crear un Store
```tsx
// store/useStore.ts
import { create } from 'zustand'

interface User {
  id: number
  name: string
  email: string
}

interface AppState {
  // Estado
  user: User | null
  token: string | null

  // Acciones
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  logout: () => void
  initialize: () => void
}

export const useStore = create<AppState>((set) => ({
  // Estado inicial
  user: null,
  token: null,

  // Acciones
  setUser: (user) => set({ user }),

  setToken: (token) => {
    set({ token })
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  },

  logout: () => {
    set({ user: null, token: null })
    localStorage.removeItem('token')
  },

  // Recupera token de localStorage
  initialize: () => {
    const token = localStorage.getItem('token')
    if (token) {
      set({ token })
    }
  },
}))
```

### Usar el Store
```tsx
"use client"
import { useStore } from "@/store/useStore"

export default function Profile() {
  // Obtener estado y acciones
  const { user, setUser, logout } = useStore()

  // O seleccionar solo lo que necesitas (optimización)
  const user = useStore((state) => state.user)
  const setToken = useStore((state) => state.setToken)

  return (
    <div>
      <p>Usuario: {user?.name}</p>
      <button onClick={logout}>Cerrar sesión</button>
    </div>
  )
}
```

### Acceder al estado fuera de componentes
```tsx
// Útil para verificar el estado en useEffect
const currentToken = useStore.getState().token
const setUser = useStore.getState().setUser
```

---

## 5. PETICIONES HTTP CON AXIOS

### Instalación
```bash
npm install axios
```

### Configuración de Axios
```tsx
// services/api.ts
import axios from "axios"

// Instancia base
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,  // http://localhost:8000
})

// Interceptor: agrega token automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
```

### Servicios de API
```tsx
// services/posts.ts
import api from "./api"

export interface Post {
  id: number
  title: string
  content: string
  user_id: number
}

// GET
export const getPosts = async (): Promise<Post[]> => {
  const response = await api.get<Post[]>("/posts")
  return response.data
}

// GET por ID
export const getPostById = async (id: string): Promise<Post> => {
  const response = await api.get<Post>(`/posts/${id}`)
  return response.data
}

// POST
export const createPost = async (
  title: string,
  content: string
): Promise<Post> => {
  const response = await api.post<Post>("/posts", {
    title,
    content,
  })
  return response.data
}

// PUT
export const updatePost = async (
  id: number,
  data: Partial<Post>
): Promise<Post> => {
  const response = await api.put<Post>(`/posts/${id}`, data)
  return response.data
}

// DELETE
export const deletePost = async (id: number): Promise<void> => {
  await api.delete(`/posts/${id}`)
}
```

### Uso en Componentes
```tsx
"use client"
import { useEffect, useState } from "react"
import { getPosts, Post } from "@/services/posts"

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await getPosts()
        setPosts(data)
      } catch (error) {
        console.error("Error:", error)
      } finally {
        setLoading(false)
      }
    }

    loadPosts()
  }, [])

  if (loading) return <div>Cargando...</div>

  return (
    <div>
      {posts.map(post => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  )
}
```

---

## 6. VARIABLES DE ENTORNO

### Crear archivo de variables
```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=Mi Aplicación

# Variables sin NEXT_PUBLIC_ solo están disponibles en el servidor
DATABASE_URL=postgresql://localhost:5432/db
SECRET_KEY=mi-secreto-super-secreto
```

**IMPORTANTE:**
- Variables con `NEXT_PUBLIC_` están disponibles en el navegador
- Variables sin `NEXT_PUBLIC_` solo están en el servidor
- Nunca expongas secrets con `NEXT_PUBLIC_`

### Usar variables
```tsx
// En cualquier lugar
const apiUrl = process.env.NEXT_PUBLIC_API_URL

// Solo en Server Components
const dbUrl = process.env.DATABASE_URL
```

---

## 7. MATERIAL UI

### Instalación
```bash
npm install @mui/material @emotion/react @emotion/styled
```

### Componentes comunes
```tsx
"use client"
import {
  Button,
  TextField,
  Card,
  CardContent,
  Typography,
  Box,
  Container,
  Avatar,
  Alert,
  CircularProgress,
  Divider,
} from "@mui/material"

export default function Example() {
  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h4" gutterBottom>
              Título
            </Typography>

            <TextField
              label="Email"
              fullWidth
              margin="normal"
            />

            <Button variant="contained" color="primary">
              Enviar
            </Button>

            <Alert severity="success">
              Operación exitosa
            </Alert>

            <CircularProgress />

            <Avatar>AB</Avatar>

            <Divider sx={{ my: 2 }} />
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}
```

### Sistema de estilos con `sx`
```tsx
<Box
  sx={{
    display: "flex",
    flexDirection: "column",
    gap: 2,               // theme.spacing(2)
    p: 3,                 // padding
    m: 2,                 // margin
    bgcolor: "primary.main",
    color: "white",
    borderRadius: 1,
    "&:hover": {
      bgcolor: "primary.dark",
    },
  }}
>
  Contenido
</Box>
```

---

## 8. FORMULARIOS Y VALIDACIÓN

### Formulario básico
```tsx
"use client"
import { useState } from "react"
import { TextField, Button } from "@mui/material"

export default function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()  // ← IMPORTANTE: previene recarga

    setError("")

    try {
      // Llamada a API
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) throw new Error("Error en login")

      const data = await response.json()
      console.log("Success:", data)
    } catch (err) {
      setError("Usuario o contraseña incorrectos")
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <TextField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      {error && <div>{error}</div>}

      <Button type="submit" variant="contained">
        Login
      </Button>
    </form>
  )
}
```

---

## 9. MANEJO DE ERRORES

### Con Axios
```tsx
import { isAxiosError } from "axios"

try {
  await api.post("/login", data)
} catch (err) {
  if (isAxiosError(err) && err.response?.data?.message) {
    setError(err.response.data.message)
  } else if (err instanceof Error) {
    setError(err.message)
  } else {
    setError("Error desconocido")
  }
}
```

### Con Fetch
```tsx
try {
  const response = await fetch("/api/data")

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
} catch (error) {
  console.error("Error fetching data:", error)
}
```

---

## 10. PATRONES COMUNES

### Proteger rutas (autenticación)
```tsx
"use client"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useStore } from "@/store/useStore"

export default function ProtectedPage() {
  const router = useRouter()
  const { token, initialize } = useStore()

  useEffect(() => {
    initialize()  // Recupera token de localStorage

    const currentToken = useStore.getState().token

    if (!currentToken) {
      router.push("/login")
    }
  }, [router, initialize])

  if (!token) return null

  return <div>Contenido protegido</div>
}
```

### Loading state
```tsx
"use client"
import { useState, useEffect } from "react"
import { CircularProgress, Box } from "@mui/material"

export default function DataPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch("/api/data")
        const result = await response.json()
        setData(result)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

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
    )
  }

  return <div>{/* Mostrar datos */}</div>
}
```

### Formateo de fechas
```tsx
// Fecha relativa
const formatRelativeDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()

  const diffMinutes = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMinutes < 1) return "justo ahora"
  if (diffMinutes < 60) return `hace ${diffMinutes} minutos`
  if (diffHours < 24) return `hace ${diffHours} horas`
  return `hace ${diffDays} días`
}

// Fecha formateada
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}
```

### Actualización optimista (UI)
```tsx
"use client"
import { useState } from "react"
import { useStore } from "@/store/useStore"
import { createPost } from "@/services/posts"

export default function NewPostForm() {
  const [content, setContent] = useState("")
  const { addPost, user } = useStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      // Crear post en backend
      const newPost = await createPost(content, user.id)

      // Actualizar estado global inmediatamente
      addPost(newPost)

      // Limpiar formulario
      setContent("")
    } catch (error) {
      console.error("Error:", error)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <button type="submit">Publicar</button>
    </form>
  )
}
```

---

## 11. TYPESCRIPT - TIPOS ESENCIALES

### Interfaces para datos
```tsx
export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
}

export interface Post {
  id: number
  content: string
  created_at: string
  user_id: number
  comments: Comment[]
}

export interface Comment {
  id: string
  content: string
  created_at: string
  user_id: number
}
```

### Props de componentes
```tsx
interface UserCardProps {
  user: User
  onEdit?: (user: User) => void  // Opcional
  isActive: boolean
}

export default function UserCard({
  user,
  onEdit,
  isActive
}: UserCardProps) {
  return <div>{user.username}</div>
}
```

### Tipos para eventos
```tsx
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setEmail(e.target.value)
}

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault()
}

const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  console.log("Clicked")
}
```

---

## 12. CONSIDERACIONES IMPORTANTES

### ❌ Errores comunes a evitar

1. **Olvidar "use client"**
   ```tsx
   // ❌ ERROR - useState sin "use client"
   import { useState } from "react"
   export default function Page() {
     const [count, setCount] = useState(0)  // Error
   }

   // ✅ CORRECTO
   "use client"
   import { useState } from "react"
   export default function Page() {
     const [count, setCount] = useState(0)
   }
   ```

2. **Usar localStorage en Server Components**
   ```tsx
   // ❌ ERROR
   export default function Page() {
     const token = localStorage.getItem("token")  // Error
   }

   // ✅ CORRECTO
   "use client"
   export default function Page() {
     const token = localStorage.getItem("token")
   }
   ```

3. **No prevenir recarga del formulario**
   ```tsx
   // ❌ ERROR
   const handleSubmit = () => {
     // La página se recarga
   }

   // ✅ CORRECTO
   const handleSubmit = (e: React.FormEvent) => {
     e.preventDefault()  // ← IMPORTANTE
   }
   ```

4. **Importar hooks incorrectos**
   ```tsx
   // ❌ ERROR - Next.js 13+ usa next/navigation
   import { useRouter } from "next/router"

   // ✅ CORRECTO
   import { useRouter } from "next/navigation"
   import { useParams } from "next/navigation"
   ```

5. **No manejar estados de carga**
   ```tsx
   // ❌ ERROR
   const [data, setData] = useState(null)
   return <div>{data.name}</div>  // data puede ser null

   // ✅ CORRECTO
   const [data, setData] = useState(null)
   if (!data) return <div>Cargando...</div>
   return <div>{data.name}</div>
   ```

6. **Variables de entorno mal configuradas**
   ```bash
   # ❌ ERROR - no disponible en browser
   API_URL=http://localhost:8000

   # ✅ CORRECTO - disponible en browser
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

7. **No especificar dependencias en useEffect**
   ```tsx
   // ❌ ERROR
   useEffect(() => {
     loadData()
   })  // Se ejecuta en cada render

   // ✅ CORRECTO
   useEffect(() => {
     loadData()
   }, [])  // Solo al montar
   ```

### ✅ Mejores prácticas

1. **Separar lógica en servicios**
   - No hagas fetch directamente en componentes
   - Crea funciones reutilizables en `/services`

2. **Tipado estricto con TypeScript**
   - Define interfaces para todos tus datos
   - Usa tipos para props de componentes

3. **Manejo de errores**
   - Siempre usa try/catch en operaciones async
   - Muestra mensajes de error al usuario

4. **Optimización**
   - Usa `loading.tsx` y `error.tsx` especiales de Next.js
   - Implementa Suspense para carga diferida

5. **Seguridad**
   - Nunca expongas tokens o secrets en el cliente
   - Usa variables de entorno apropiadamente

---

## 13. CHEATSHEET RÁPIDO

### Comandos esenciales
```bash
npx create-next-app@latest my-app    # Crear proyecto
npm run dev                           # Desarrollo
npm install <paquete>                 # Instalar dependencia
```

### Imports comunes
```tsx
// Next.js
import Link from "next/link"
import Image from "next/image"
import { useRouter, useParams } from "next/navigation"

// React
import { useState, useEffect } from "react"

// Zustand
import { useStore } from "@/store/useStore"

// Material UI
import { Button, TextField, Box } from "@mui/material"
```

### Estructura mínima de página
```tsx
"use client"
import { useEffect, useState } from "react"

export default function Page() {
  const [data, setData] = useState(null)

  useEffect(() => {
    // Cargar datos
  }, [])

  return <div>Contenido</div>
}
```

---

## 14. RECURSOS ÚTILES

- [Documentación oficial de Next.js](https://nextjs.org/docs)
- [App Router](https://nextjs.org/docs/app)
- [Material UI](https://mui.com/)
- [Zustand](https://github.com/pmndrs/zustand)
- [TypeScript](https://www.typescriptlang.org/docs/)

---

## Notas finales para el parcial

1. **Lee bien los requisitos** - Identifica si necesitas Client o Server Components
2. **Estructura primero** - Planea tus rutas y componentes antes de codificar
3. **Maneja estados** - Loading, error y success states
4. **Tipos correctos** - Define interfaces para tus datos
5. **Prueba constantemente** - Usa `npm run dev` y verifica en el navegador
6. **Revisa console** - Los errores aparecen en la consola del navegador y terminal
