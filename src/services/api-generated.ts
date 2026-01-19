import type {
  AggregateRequest,
  AggregateResponse,
  CreateDatabaseRequest,
  CreateDatabaseResponse,
  CreateUserRequest,
  CreateUserResponse,
  DeleteRequest,
  DeleteResponse,
  DropCollectionRequest,
  DropCollectionResponse,
  ErrorResponse,
  FindRequest,
  FindResponse,
  InsertRequest,
  InsertResponse,
  LoginRequest,
  LoginResponse,
  RenameCollectionRequest,
  RenameCollectionResponse,
  SchemaResponse,
  UpdateRequest,
  UpdateResponse,
  WipeAllDataRequest,
  WipeAllDataResponse,
} from '../types/api-generated';
import { useAuthStore } from '../store/useAuthStore';

interface RefreshTokenResponse {
  access_token: string;
  refresh_token: string;
}

const API_BASE = 'http://127.0.0.1:3000';

function getAuthHeaders(): Record<string, string> {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) {
    return { 'Authorization': `Bearer ${accessToken}` };
  }
  return {};
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  retryOn401: boolean = true
): Promise<T> {
  const authHeaders = getAuthHeaders();
  let response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...options.headers,
    },
  });

  if (!response.ok && response.status === 401 && retryOn401) {
    const { refreshToken, setTokens } = useAuthStore.getState();
    if (refreshToken) {
      try {
        const refreshResponse = await requestUnauthenticated<RefreshTokenResponse>(
          '/refresh',
          {
            method: 'POST',
            body: JSON.stringify({ refresh_token: refreshToken }),
          }
        );
        setTokens(refreshResponse.access_token, refreshResponse.refresh_token);
        
        const newAuthHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}${endpoint}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...newAuthHeaders,
            ...options.headers,
          },
        });
      } catch (refreshError) {
        useAuthStore.getState().logout();
        throw new Error('Session expired. Please login again.');
      }
    }
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

async function requestUnauthenticated<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  createUser: async (
    req: CreateUserRequest
  ): Promise<CreateUserResponse> => {
    try {
      return await requestUnauthenticated<CreateUserResponse>(
        `/admin/users/create`,
        {
          method: 'POST',
          body: JSON.stringify(req),
        }
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
        const authHeaders = getAuthHeaders();
        if (Object.keys(authHeaders).length > 0) {
          return request<CreateUserResponse>(
            `/admin/users/create`,
            {
              method: 'POST',
              body: JSON.stringify(req),
            }
          );
        }
      }
      throw err;
    }
  },

  wipeAllData: async (
    req: WipeAllDataRequest
  ): Promise<WipeAllDataResponse> => {
    return request<WipeAllDataResponse>(
      `/admin/wipe-all-data`,
      {
        method: 'DELETE',
        body: JSON.stringify(req),
      }
    );
  },

  createDatabase: async (
    req: CreateDatabaseRequest
  ): Promise<CreateDatabaseResponse> => {
    return request<CreateDatabaseResponse>(
      `/db`,
      {
        method: 'POST',
        body: JSON.stringify(req),
      }
    );
  },

  renameCollection: async (
    db: string,
    collection: string,
    req: RenameCollectionRequest
  ): Promise<RenameCollectionResponse> => {
    return request<RenameCollectionResponse>(
      `/db/${db}/collection/${collection}`,
      {
        method: 'PUT',
        body: JSON.stringify(req),
      }
    );
  },

  dropCollection: async (
    db: string,
    collection: string
  ): Promise<DropCollectionResponse> => {
    return request<DropCollectionResponse>(
      `/db/${db}/collection/${collection}`,
      {
        method: 'DELETE',
      }
    );
  },

  aggregate: async (
    db: string,
    collection: string,
    req: AggregateRequest
  ): Promise<AggregateResponse> => {
    return request<AggregateResponse>(
      `/db/${db}/collection/${collection}/aggregate`,
      {
        method: 'POST',
        body: JSON.stringify(req),
      }
    );
  },

  delete: async (
    db: string,
    collection: string,
    req: DeleteRequest
  ): Promise<DeleteResponse> => {
    return request<DeleteResponse>(
      `/db/${db}/collection/${collection}/delete`,
      {
        method: 'POST',
        body: JSON.stringify(req),
      }
    );
  },

  find: async (
    db: string,
    collection: string,
    req: FindRequest
  ): Promise<FindResponse> => {
    return request<FindResponse>(
      `/db/${db}/collection/${collection}/find`,
      {
        method: 'POST',
        body: JSON.stringify(req),
      }
    );
  },

  insert: async (
    db: string,
    collection: string,
    req: InsertRequest
  ): Promise<InsertResponse> => {
    return request<InsertResponse>(
      `/db/${db}/collection/${collection}/insert`,
      {
        method: 'POST',
        body: JSON.stringify(req),
      }
    );
  },

  schema: async (
    db: string,
    collection: string
  ): Promise<SchemaResponse> => {
    return request<SchemaResponse>(
      `/db/${db}/collection/${collection}/schema`,
      {
        method: 'GET',
      }
    );
  },

  update: async (
    db: string,
    collection: string,
    req: UpdateRequest
  ): Promise<UpdateResponse> => {
    return request<UpdateResponse>(
      `/db/${db}/collection/${collection}/update`,
      {
        method: 'POST',
        body: JSON.stringify(req),
      }
    );
  },

  login: async (
    req: LoginRequest
  ): Promise<LoginResponse> => {
    return requestUnauthenticated<LoginResponse>(
      `/login`,
      {
        method: 'POST',
        body: JSON.stringify(req),
      }
    );
  },

};