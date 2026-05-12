import React, { useEffect } from 'react';
import PushToTalk from './PushToTalk';
import UserList from './UserList';
import ConnectionStatus from './ConnectionStatus';
import { useSocket } from '../context/SocketContext';

const MainScreen = ({ connectionInfo }) => {
  const { isConnected, error, connect } = useSocket();

  useEffect(() => {
    // Connect when component mounts
    connect(connectionInfo.serverUrl, connectionInfo.username, connectionInfo.roomId);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <header className="backdrop-blur-md bg-black/20 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">LAN Walkie-Talkie</h1>
                <p className="text-sm text-gray-400">
                  {connectionInfo.username} • #{connectionInfo.roomId}
                </p>
              </div>
            </div>
            <ConnectionStatus isConnected={isConnected} error={error} />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Push to talk button */}
          <PushToTalk />

          {/* User list */}
          <div className="backdrop-blur-md bg-white/5 rounded-2xl p-6 border border-white/10">
            <UserList />
          </div>
        </div>
      </main>
    </div>
  );
};

export default MainScreen;