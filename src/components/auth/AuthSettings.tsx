import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';

export const AuthSettings = () => {
  const { method, username, password, connectionString, setMethod, setCredentials, setConnectionString } = useAuthStore();
  const [localUsername, setLocalUsername] = useState(username);
  const [localPassword, setLocalPassword] = useState(password);
  const [localConnectionString, setLocalConnectionString] = useState(connectionString);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setLocalUsername(username);
    setLocalPassword(password);
    setLocalConnectionString(connectionString);
  }, [username, password, connectionString]);

  const handleSaveBasic = () => {
    setCredentials(localUsername, localPassword);
    setMethod('basic');
  };

  const handleSaveConnectionString = () => {
    setConnectionString(localConnectionString);
    setMethod('connectionString');
  };

  const handleDisable = () => {
    setMethod('none');
  };

  return (
    <div className="mt-8 border-t border-[#2a2d35] pt-6">
      <div className="flex justify-between items-center cursor-pointer mb-2" onClick={() => setIsExpanded(!isExpanded)}>
        <h3 className="text-[11px] uppercase text-gray-400 m-0 p-0 font-semibold tracking-wide">Authentication</h3>
        <span className="text-gray-400 text-lg font-light select-none">{isExpanded ? '−' : '+'}</span>
      </div>
      {isExpanded && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-1">
            <button
              className={`flex-1 py-2 px-3 bg-[#25282f] border border-[#2a2d35] text-gray-300 cursor-pointer rounded-md text-xs font-medium transition-all ${
                method === 'none' ? 'bg-[#0066ff] border-[#0066ff] text-white' : 'hover:bg-[#2d3139] hover:border-[#0066ff]'
              }`}
              onClick={() => setMethod('none')}
            >
              None
            </button>
            <button
              className={`flex-1 py-2 px-3 bg-[#25282f] border border-[#2a2d35] text-gray-300 cursor-pointer rounded-md text-xs font-medium transition-all ${
                method === 'basic' ? 'bg-[#0066ff] border-[#0066ff] text-white' : 'hover:bg-[#2d3139] hover:border-[#0066ff]'
              }`}
              onClick={() => setMethod('basic')}
            >
              Basic
            </button>
            <button
              className={`flex-1 py-2 px-3 bg-[#25282f] border border-[#2a2d35] text-gray-300 cursor-pointer rounded-md text-xs font-medium transition-all ${
                method === 'connectionString' ? 'bg-[#0066ff] border-[#0066ff] text-white' : 'hover:bg-[#2d3139] hover:border-[#0066ff]'
              }`}
              onClick={() => setMethod('connectionString')}
            >
              Connection String
            </button>
          </div>
          {method === 'basic' && (
            <div className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="Username"
                value={localUsername}
                onChange={(e) => setLocalUsername(e.target.value)}
                className="w-full py-2 px-3 border border-[#2a2d35] bg-[#25282f] text-gray-300 rounded-md text-xs transition-all font-mono focus:outline-none focus:border-[#0066ff] focus:bg-[#2d3139] focus:shadow-[0_0_0_3px_rgba(0,102,255,0.1)] placeholder:text-gray-500"
              />
              <input
                type="password"
                placeholder="Password"
                value={localPassword}
                onChange={(e) => setLocalPassword(e.target.value)}
                className="w-full py-2 px-3 border border-[#2a2d35] bg-[#25282f] text-gray-300 rounded-md text-xs transition-all font-mono focus:outline-none focus:border-[#0066ff] focus:bg-[#2d3139] focus:shadow-[0_0_0_3px_rgba(0,102,255,0.1)] placeholder:text-gray-500"
              />
              <button 
                onClick={handleSaveBasic} 
                className="py-2 px-3 bg-[#0066ff] border border-[#0066ff] text-white cursor-pointer rounded-md text-xs font-medium transition-all hover:bg-[#0052cc] hover:border-[#0052cc]"
              >
                Save
              </button>
            </div>
          )}
          {method === 'connectionString' && (
            <div className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="mongodb://username:password@host:port/database?authSource=admin"
                value={localConnectionString}
                onChange={(e) => setLocalConnectionString(e.target.value)}
                className="w-full py-2 px-3 border border-[#2a2d35] bg-[#25282f] text-gray-300 rounded-md text-xs transition-all font-mono focus:outline-none focus:border-[#0066ff] focus:bg-[#2d3139] focus:shadow-[0_0_0_3px_rgba(0,102,255,0.1)] placeholder:text-gray-500"
              />
              <button 
                onClick={handleSaveConnectionString} 
                className="py-2 px-3 bg-[#0066ff] border border-[#0066ff] text-white cursor-pointer rounded-md text-xs font-medium transition-all hover:bg-[#0052cc] hover:border-[#0052cc]"
              >
                Save
              </button>
            </div>
          )}
          {method !== 'none' && (
            <button 
              onClick={handleDisable} 
              className="py-2 px-3 bg-transparent border border-[#2a2d35] text-gray-300 cursor-pointer rounded-md text-xs font-medium transition-all hover:bg-[#25282f] hover:border-[#3a3d45]"
            >
              Disable Auth
            </button>
          )}
        </div>
      )}
    </div>
  );
};
