export interface Document {
  [key: string]: any;
}

export interface AggregateRequest {
  pipeline: Document[];
}

export interface AggregateResponse {
  documents: Document[];
}

export interface CreateDatabaseRequest {
  name: string;
}

export interface CreateDatabaseResponse {
  database_name: string;
  message: string;
  success: boolean;
}

export interface CreateUserRequest {
  database: string;
  password: string;
  roles: string[];
  username: string;
}

export interface CreateUserResponse {
  user_id: string;
  username: string;
}

export interface DeleteRequest {
  filter: Document;
}

export interface DeleteResponse {
  deleted_count: number;
}

export interface DropCollectionRequest Record<string, any>

export interface DropCollectionResponse {
  message: string;
  success: boolean;
}

export interface ErrorResponse {
  code: number;
  error: string;
}

export interface FindRequest {
  filter?: Document;
  limit?: number;
  projection?: Document;
  skip?: number;
  sort?: Document;
}

export interface FindResponse {
  count: number;
  documents: Document[];
}

export interface InsertRequest {
  documents: Document[];
}

export interface InsertResponse {
  inserted_count: number;
  inserted_ids: string[];
}

export interface LoginRequest {
  database: string;
  password: string;
  username: string;
}

export interface LoginResponse {
  access_token: string;
  connection_string: string;
  message: string;
  refresh_token: string;
  success: boolean;
  username: string;
}

export interface RenameCollectionRequest {
  new_name: string;
}

export interface RenameCollectionResponse {
  message: string;
  new_name: string;
  old_name: string;
  success: boolean;
}

export interface SchemaResponse {
  document_count: number;
  schema: Document;
}

export interface UpdateRequest {
  filter: Document;
  update: Document;
  upsert?: boolean;
}

export interface UpdateResponse {
  matched_count: number;
  modified_count: number;
}

export interface WipeAllDataRequest Record<string, any>

export interface WipeAllDataResponse {
  databases_deleted: number;
  message: string;
  success: boolean;
}
