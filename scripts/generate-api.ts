import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const API_BASE = 'http://127.0.0.1:3000';
const OPENAPI_URL = `${API_BASE}/api-docs/openapi.json`;

interface OpenAPISpec {
  openapi: string;
  info: any;
  paths: Record<string, any>;
  components: {
    schemas: Record<string, any>;
  };
}

function toPascalCase(str: string): string {
  return str
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

function toCamelCase(str: string): string {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function resolveRef(schema: any, components: any): any {
  if (schema?.$ref) {
    const refPath = schema.$ref.replace('#/components/schemas/', '');
    return components.schemas[refPath] || schema;
  }
  return schema;
}

function generateType(schema: any, components: any, name?: string): string {
  if (!schema) return 'any';
  
  if (schema.$ref) {
    const refPath = schema.$ref.replace('#/components/schemas/', '');
    if (refPath === 'Document') {
      return 'Document';
    }
    return toPascalCase(refPath);
  }
  
  schema = resolveRef(schema, components);
  
  if (schema.type === 'object') {
    if (!schema.properties) {
      if (name === 'Document') return 'Document';
      return 'Record<string, any>';
    }
    
    const props = Object.entries(schema.properties || {}).map(([key, value]: [string, any]) => {
      const propSchema = resolveRef(value, components);
      const isRequired = schema.required?.includes(key);
      const isNullable = propSchema.nullable === true;
      const optional = !isRequired ? '?' : '';
      let type = generateType(propSchema, components);
      if (isNullable && isRequired) {
        type = `${type} | null`;
      }
      return `  ${key}${optional}: ${type};`;
    }).join('\n');
    
    return `{\n${props}\n}`;
  }
  
  if (schema.type === 'array') {
    const itemType = generateType(schema.items, components);
    return `${itemType}[]`;
  }
  
  if (schema.type === 'string') return 'string';
  if (schema.type === 'number' || schema.type === 'integer') return 'number';
  if (schema.type === 'boolean') return 'boolean';
  if (schema.type === 'null') return 'null';
  
  if (schema.allOf) {
    const types = schema.allOf.map((s: any) => {
      const resolved = resolveRef(s, components);
      return generateType(resolved, components);
    });
    return types.join(' & ');
  }
  
  return 'any';
}

function generateTypes(spec: OpenAPISpec): string {
  const types: string[] = [];
  
  types.push('export interface Document {');
  types.push('  [key: string]: any;');
  types.push('}');
  types.push('');
  
  Object.entries(spec.components.schemas).forEach(([name, schema]) => {
    const typeName = toPascalCase(name);
    const typeDef = generateType(schema, spec.components, typeName);
    types.push(`export interface ${typeName} ${typeDef}`);
    types.push('');
  });
  
  return types.join('\n');
}

function generateApiFunctions(spec: OpenAPISpec): string {
  const functions: string[] = [];
  
  functions.push('import type {');
  Object.keys(spec.components.schemas).forEach(name => {
    functions.push(`  ${toPascalCase(name)},`);
  });
  functions.push('} from \'../types/api-generated\';');
  functions.push('import { useAuthStore } from \'../store/useAuthStore\';');
  functions.push('');
  functions.push('interface RefreshTokenResponse {');
  functions.push('  access_token: string;');
  functions.push('  refresh_token: string;');
  functions.push('}');
  functions.push('');
  functions.push('const API_BASE = \'http://127.0.0.1:3000\';');
  functions.push('');
  functions.push('function getAuthHeaders(): Record<string, string> {');
  functions.push('  const { accessToken } = useAuthStore.getState();');
  functions.push('  if (accessToken) {');
  functions.push('    return { \'Authorization\': `Bearer ${accessToken}` };');
  functions.push('  }');
  functions.push('  return {};');
  functions.push('}');
  functions.push('');
  functions.push('async function request<T>(');
  functions.push('  endpoint: string,');
  functions.push('  options: RequestInit = {},');
  functions.push('  retryOn401: boolean = true');
  functions.push('): Promise<T> {');
  functions.push('  const authHeaders = getAuthHeaders();');
  functions.push('  let response = await fetch(`${API_BASE}${endpoint}`, {');
  functions.push('    ...options,');
  functions.push('    headers: {');
  functions.push('      \'Content-Type\': \'application/json\',');
  functions.push('      ...authHeaders,');
  functions.push('      ...options.headers,');
  functions.push('    },');
  functions.push('  });');
  functions.push('');
  functions.push('  if (!response.ok && response.status === 401 && retryOn401) {');
  functions.push('    const { refreshToken, setTokens } = useAuthStore.getState();');
  functions.push('    if (refreshToken) {');
  functions.push('      try {');
  functions.push('        const refreshResponse = await requestUnauthenticated<RefreshTokenResponse>(');
  functions.push('          \'/refresh\',');
  functions.push('          {');
  functions.push('            method: \'POST\',');
  functions.push('            body: JSON.stringify({ refresh_token: refreshToken }),');
  functions.push('          }');
  functions.push('        );');
  functions.push('        setTokens(refreshResponse.access_token, refreshResponse.refresh_token);');
  functions.push('        ');
  functions.push('        const newAuthHeaders = getAuthHeaders();');
  functions.push('        response = await fetch(`${API_BASE}${endpoint}`, {');
  functions.push('          ...options,');
  functions.push('          headers: {');
  functions.push('            \'Content-Type\': \'application/json\',');
  functions.push('            ...newAuthHeaders,');
  functions.push('            ...options.headers,');
  functions.push('          },');
  functions.push('        });');
  functions.push('      } catch (refreshError) {');
  functions.push('        useAuthStore.getState().logout();');
  functions.push('        throw new Error(\'Session expired. Please login again.\');');
  functions.push('      }');
  functions.push('    }');
  functions.push('  }');
  functions.push('');
  functions.push('  if (!response.ok) {');
  functions.push('    const error = await response.json();');
  functions.push('    throw new Error(error.error || `HTTP error! status: ${response.status}`);');
  functions.push('  }');
  functions.push('');
  functions.push('  return response.json();');
  functions.push('}');
  functions.push('');
  functions.push('async function requestUnauthenticated<T>(');
  functions.push('  endpoint: string,');
  functions.push('  options: RequestInit = {}');
  functions.push('): Promise<T> {');
  functions.push('  const response = await fetch(`${API_BASE}${endpoint}`, {');
  functions.push('    ...options,');
  functions.push('    headers: {');
  functions.push('      \'Content-Type\': \'application/json\',');
  functions.push('      ...options.headers,');
  functions.push('    },');
  functions.push('  });');
  functions.push('');
  functions.push('  if (!response.ok) {');
  functions.push('    const error = await response.json();');
  functions.push('    throw new Error(error.error || `HTTP error! status: ${response.status}`);');
  functions.push('  }');
  functions.push('');
  functions.push('  return response.json();');
  functions.push('}');
  functions.push('');
  functions.push('export const api = {');
  
  const unauthenticatedPaths = ['/login', '/refresh'];
  
  Object.entries(spec.paths).forEach(([path, methods]) => {
    Object.entries(methods).forEach(([method, operation]: [string, any]) => {
      if (method === 'parameters') return;
      
      const operationId = operation.operationId || `${method}_${path.replace(/[^a-zA-Z0-9]/g, '_')}`;
      const functionName = toCamelCase(operationId.replace('_handler', ''));
      
      const pathParams = operation.parameters?.filter((p: any) => p.in === 'path') || [];
      const originalParamNames = pathParams.map((p: any) => p.name);
      const pathParamNames = originalParamNames.map((name: string) => {
        if (name === 'col') return 'collection';
        return name;
      });
      
      const requestBody = operation.requestBody;
      const requestSchema = requestBody?.content?.['application/json']?.schema;
      const requestType = requestSchema ? generateType(requestSchema, spec.components) : 'never';
      
      const response200 = operation.responses?.['200'];
      const responseSchema = response200?.content?.['application/json']?.schema;
      const responseType = responseSchema ? generateType(responseSchema, spec.components) : 'any';
      
      const needsAuth = !unauthenticatedPaths.includes(path);
      const requestFn = needsAuth ? 'request' : 'requestUnauthenticated';
      
      const params: string[] = [];
      if (pathParamNames.length > 0) {
        pathParamNames.forEach((name: string) => {
          params.push(`${name}: string`);
        });
      }
      if (requestType !== 'never') {
        params.push(`req: ${requestType}`);
      }
      
      let endpointPath = path;
      originalParamNames.forEach((originalName: string, index: number) => {
        const paramName = pathParamNames[index];
        endpointPath = endpointPath.replace(`{${originalName}}`, `\${${paramName}}`);
      });
      
      if (endpointPath.includes('{col}')) {
        endpointPath = endpointPath.replace('{col}', '${collection}');
      }
      
      functions.push(`  ${functionName}: async (`);
      if (params.length > 0) {
        functions.push(`    ${params.join(',\n    ')}`);
      }
      functions.push(`  ): Promise<${responseType}> => {`);
      
      if (functionName === 'createUser') {
        functions.push('    try {');
        functions.push(`      return await requestUnauthenticated<${responseType}>(`);
        functions.push(`        \`${endpointPath}\`,`);
        functions.push('        {');
        functions.push(`          method: '${method.toUpperCase()}',`);
        if (requestType !== 'never') {
          functions.push('          body: JSON.stringify(req),');
        }
        functions.push('        }');
        functions.push('      );');
        functions.push('    } catch (err) {');
        functions.push('      const errorMessage = err instanceof Error ? err.message : String(err);');
        functions.push('      if (errorMessage.includes(\'401\') || errorMessage.includes(\'Unauthorized\')) {');
        functions.push('        const authHeaders = getAuthHeaders();');
        functions.push('        if (Object.keys(authHeaders).length > 0) {');
        functions.push(`          return request<${responseType}>(`);
        functions.push(`            \`${endpointPath}\`,`);
        functions.push('            {');
        functions.push(`              method: '${method.toUpperCase()}',`);
        if (requestType !== 'never') {
          functions.push('              body: JSON.stringify(req),');
        }
        functions.push('            }');
        functions.push('          );');
        functions.push('        }');
        functions.push('      }');
        functions.push('      throw err;');
        functions.push('    }');
      } else {
        functions.push(`    return ${requestFn}<${responseType}>(`);
        functions.push(`      \`${endpointPath}\`,`);
        functions.push('      {');
        functions.push(`        method: '${method.toUpperCase()}',`);
        if (requestType !== 'never') {
          functions.push('        body: JSON.stringify(req),');
        }
        functions.push('      }');
        functions.push('    );');
      }
      functions.push('  },');
      functions.push('');
    });
  });
  
  functions.push('};');
  
  return functions.join('\n');
}

async function main() {
  try {
    console.log('Fetching OpenAPI spec...');
    const response = await fetch(OPENAPI_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch OpenAPI spec: ${response.statusText}`);
    }
    
    const spec: OpenAPISpec = await response.json();
    console.log('OpenAPI spec fetched successfully');
    
    const outputDir = join(process.cwd(), 'src');
    mkdirSync(outputDir, { recursive: true });
    
    const typesDir = join(outputDir, 'types');
    mkdirSync(typesDir, { recursive: true });
    
    const servicesDir = join(outputDir, 'services');
    mkdirSync(servicesDir, { recursive: true });
    
    console.log('Generating types...');
    const typesCode = generateTypes(spec);
    writeFileSync(join(typesDir, 'api-generated.ts'), typesCode);
    console.log('Types generated: src/types/api-generated.ts');
    
    console.log('Generating API functions...');
    const apiCode = generateApiFunctions(spec);
    writeFileSync(join(servicesDir, 'api-generated.ts'), apiCode);
    console.log('API functions generated: src/services/api-generated.ts');
    
    console.log('Generation complete!');
  } catch (error) {
    console.error('Error generating API:', error);
    process.exit(1);
  }
}

main();
