import api from "./api";

interface LoginCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  token: string;
}

// Función que hace login (el componente se encarga de guardar el token en el store)
export const login = async (
  credentials: LoginCredentials
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/login", credentials);
  return response.data;
};
