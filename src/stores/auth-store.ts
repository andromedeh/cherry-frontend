import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/boot/axios';
import { STORAGE_USER_KEY, STORAGE_TOKEN_KEY } from '@/utils/constants';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null | undefined;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

interface AuthResponse {
  token?: string;
  user?: User;
  message?: string;
}

export const useAuthStore = defineStore('auth', () => {
  const savedUser = localStorage.getItem(STORAGE_USER_KEY);
  const user = ref<User | null>(savedUser ? (JSON.parse(savedUser) as User) : null);
  const token = ref<string | null>(localStorage.getItem(STORAGE_TOKEN_KEY));
  const loading = ref(false);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  function setSession(userData: User, accessToken: string) {
    user.value = userData;
    token.value = accessToken;
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userData));
    localStorage.setItem(STORAGE_TOKEN_KEY, accessToken);
  }

  async function fetchCurrentUser(accessToken?: string): Promise<User> {
    const { data } = await api.get<User>(
      '/users/me',
      accessToken
        ? {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        : undefined,
    );
    return data;
  }

  async function fetchProfile(): Promise<void> {
    if (!token.value) return;
    const data = await fetchCurrentUser();
    user.value = data;
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data));
  }

  async function login(payload: LoginPayload): Promise<void> {
    loading.value = true;
    try {
      const { data } = await api.post<AuthResponse>('/auth/login', payload);

      if (!data.token) {
        throw new Error('Token de acesso não retornado pelo servidor.');
      }

      const userData = data.user ?? (await fetchCurrentUser(data.token));
      setSession(userData, data.token);
    } finally {
      loading.value = false;
    }
  }

  async function register(payload: RegisterPayload): Promise<void> {
    loading.value = true;
    try {
      const { data } = await api.post<AuthResponse>('/auth/signup', payload);
      if (data.token) {
        const userData = data.user ?? (await fetchCurrentUser(data.token));
        setSession(userData, data.token);
      }
    } finally {
      loading.value = false;
    }
  }

  async function updateProfile(updatedData: UpdateProfilePayload): Promise<void> {
    if (!user.value) return;
    loading.value = true;
    try {
      const { data } = await api.patch<User>('/users/me', updatedData);
      user.value = { ...user.value, ...data };
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user.value));
    } finally {
      loading.value = false;
    }
  }

  async function changePassword(payload: ChangePasswordPayload): Promise<void> {
    loading.value = true;
    try {
      await api.put('/auth/change-password', payload);
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    user.value = null;
    token.value = null;
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
  }

  return {
    user,
    token,
    loading,
    isAuthenticated,
    fetchProfile,
    login,
    register,
    updateProfile,
    changePassword,
    logout,
  };
});
