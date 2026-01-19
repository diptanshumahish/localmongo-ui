import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { api } from '../../services/api-generated';
import { useToastStore } from '../../store/useToastStore';

type Mode = 'login' | 'create';

export const LoginPage = () => {
  const login = useAuthStore((state) => state.login);
  const showToast = useToastStore((state) => state.showToast);
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [database, setDatabase] = useState('admin');
  const [error, setError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [createUsername, setCreateUsername] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createDatabase, setCreateDatabase] = useState('localmongo');
  const [createRoles, setCreateRoles] = useState<string[]>(['readWrite']);

  const handleLogin = async () => {
    setError('');
    
    if (!username || !password || !database) {
      setError('Please enter username, password, and database');
      return;
    }
    
    setLoginLoading(true);
    try {
      const response = await api.login({
        username,
        password,
        database,
      });
      if (response && response.success && response.access_token && response.refresh_token) {
        login(response.access_token, response.refresh_token, response.username, response.connection_string);
        showToast(response.message || 'Login successful', 'success');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Login failed';
      setError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleCreateUser = async () => {
    setError('');
    setLoading(true);
    
    if (!createUsername || !createPassword || !createDatabase) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const response = await api.createUser({
        username: createUsername,
        password: createPassword,
        database: createDatabase,
        roles: createRoles,
      });
      if (response && response.user_id) {
        showToast('User created successfully', 'success');
        setMode('login');
        setCreateUsername('');
        setCreatePassword('');
        setCreateDatabase('localmongo');
        setCreateRoles(['readWrite']);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      let errorMsg = err instanceof Error ? err.message : 'Failed to create user';
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        const isAuthenticated = useAuthStore.getState().isAuthenticated;
        if (!isAuthenticated) {
          errorMsg = 'Authentication required. Please login first to create users.';
        }
      }
      setError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (mode === 'login') {
        handleLogin();
      } else {
        handleCreateUser();
      }
    }
  };

  const toggleRole = (role: string) => {
    setCreateRoles(prev => 
      prev.includes(role) 
        ? prev.filter(r => r !== role)
        : [...prev, role]
    );
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      <div 
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-none shadow-[0_8px_32px_rgba(0,0,0,0.5)] w-full max-w-[480px] p-12 px-10 relative z-[1]">
        <div className="text-center mb-10 pb-8 border-b border-[#2a2a2a]">
          <div className="flex items-center justify-center gap-4 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-[#007acc] to-[#005a9e] border-2 border-[#007acc] relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-white" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
            </div>
            <h1 className="m-0 text-[32px] font-bold text-white tracking-tight font-sans">LocalMongo</h1>
          </div>
          <p className="m-0 text-[13px] text-gray-400 uppercase tracking-[2px] font-medium">Database Management System</p>
        </div>
        
        <div className="flex gap-0 mb-8 border border-[#2a2a2a] bg-[#151515]">
          <button
            className={`flex-1 py-3 px-6 bg-transparent border-none text-gray-400 cursor-pointer text-[13px] font-semibold uppercase tracking-[1px] transition-all border-r border-[#2a2a2a] relative ${
              mode === 'login' ? 'bg-[#007acc] text-white border-[#007acc]' : 'hover:bg-[#1f1f1f] hover:text-gray-300'
            }`}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            className={`flex-1 py-3 px-6 bg-transparent border-none text-gray-400 cursor-pointer text-[13px] font-semibold uppercase tracking-[1px] transition-all ${
              mode === 'create' ? 'bg-[#007acc] text-white border-[#007acc]' : 'hover:bg-[#1f1f1f] hover:text-gray-300'
            }`}
            onClick={() => setMode('create')}
          >
            Create User
          </button>
        </div>

        {mode === 'login' ? (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-gray-300 uppercase tracking-[1.5px] mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter username"
                className="w-full py-3.5 px-4 border border-[#2a2a2a] rounded-none bg-[#151515] text-sm text-white transition-all font-mono focus:outline-none focus:border-[#007acc] focus:bg-[#1a1a1a] focus:shadow-[0_0_0_2px_rgba(0,122,204,0.1)] placeholder:text-gray-600"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-gray-300 uppercase tracking-[1.5px] mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter password"
                className="w-full py-3.5 px-4 border border-[#2a2a2a] rounded-none bg-[#151515] text-sm text-white transition-all font-mono focus:outline-none focus:border-[#007acc] focus:bg-[#1a1a1a] focus:shadow-[0_0_0_2px_rgba(0,122,204,0.1)] placeholder:text-gray-600"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-gray-300 uppercase tracking-[1.5px] mb-1">Database</label>
              <input
                type="text"
                value={database}
                onChange={(e) => setDatabase(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Database name (e.g., admin)"
                className="w-full py-3.5 px-4 border border-[#2a2a2a] rounded-none bg-[#151515] text-sm text-white transition-all font-mono focus:outline-none focus:border-[#007acc] focus:bg-[#1a1a1a] focus:shadow-[0_0_0_2px_rgba(0,122,204,0.1)] placeholder:text-gray-600"
              />
            </div>
            {error && <div className="py-3 px-4 bg-[#2a1a1a] border border-[#5a2a2a] rounded-none text-[#ff6b6b] text-xs font-medium uppercase tracking-wide">{error}</div>}
            <button 
              onClick={handleLogin} 
              className="w-full py-4 px-6 bg-[#007acc] border border-[#007acc] rounded-none text-white text-[13px] font-bold uppercase tracking-[1.5px] cursor-pointer transition-all mt-2 hover:bg-[#005a9e] hover:border-[#005a9e] hover:-translate-y-px hover:shadow-[0_4px_16px_rgba(0,122,204,0.3)] active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loginLoading}
            >
              {loginLoading ? 'Authenticating...' : 'Authenticate'}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-gray-300 uppercase tracking-[1.5px] mb-1">Username</label>
              <input
                type="text"
                value={createUsername}
                onChange={(e) => setCreateUsername(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter username"
                className="w-full py-3.5 px-4 border border-[#2a2a2a] rounded-none bg-[#151515] text-sm text-white transition-all font-mono focus:outline-none focus:border-[#007acc] focus:bg-[#1a1a1a] focus:shadow-[0_0_0_2px_rgba(0,122,204,0.1)] placeholder:text-gray-600"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-gray-300 uppercase tracking-[1.5px] mb-1">Password</label>
              <input
                type="password"
                value={createPassword}
                onChange={(e) => setCreatePassword(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter password"
                className="w-full py-3.5 px-4 border border-[#2a2a2a] rounded-none bg-[#151515] text-sm text-white transition-all font-mono focus:outline-none focus:border-[#007acc] focus:bg-[#1a1a1a] focus:shadow-[0_0_0_2px_rgba(0,122,204,0.1)] placeholder:text-gray-600"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-gray-300 uppercase tracking-[1.5px] mb-1">Database</label>
              <input
                type="text"
                value={createDatabase}
                onChange={(e) => setCreateDatabase(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Database name"
                className="w-full py-3.5 px-4 border border-[#2a2a2a] rounded-none bg-[#151515] text-sm text-white transition-all font-mono focus:outline-none focus:border-[#007acc] focus:bg-[#1a1a1a] focus:shadow-[0_0_0_2px_rgba(0,122,204,0.1)] placeholder:text-gray-600"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-gray-300 uppercase tracking-[1.5px] mb-1">Roles</label>
              <div className="grid grid-cols-3 gap-2">
                {['read', 'readWrite', 'dbAdmin', 'userAdmin', 'root'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    className={`py-2.5 px-3 bg-[#151515] border border-[#2a2a2a] text-gray-400 cursor-pointer text-[11px] font-semibold uppercase tracking-wide transition-all font-mono ${
                      createRoles.includes(role) 
                        ? 'bg-[#007acc] border-[#007acc] text-white' 
                        : 'hover:bg-[#1f1f1f] hover:border-[#3a3a3a] hover:text-gray-300'
                    }`}
                    onClick={() => toggleRole(role)}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
            {error && <div className="py-3 px-4 bg-[#2a1a1a] border border-[#5a2a2a] rounded-none text-[#ff6b6b] text-xs font-medium uppercase tracking-wide">{error}</div>}
            <button 
              onClick={handleCreateUser} 
              className="w-full py-4 px-6 bg-[#007acc] border border-[#007acc] rounded-none text-white text-[13px] font-bold uppercase tracking-[1.5px] cursor-pointer transition-all mt-2 hover:bg-[#005a9e] hover:border-[#005a9e] hover:-translate-y-px hover:shadow-[0_4px_16px_rgba(0,122,204,0.3)] active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
