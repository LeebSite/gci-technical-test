export interface User {
  id: number;
  name: string;
  email: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  data: {
    user: User;
  };
}

export interface LoginResponse {
  message: string;
  data: {
    user: User;
    access_token: string;
    token_type: string;
  };
}

export interface MeResponse {
  data: User;
}
