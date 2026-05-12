import React from 'react';

const ConnectionStatus = ({ isConnected, error }) => {
  return (
    <div className="flex items-center space-x-2">
      <div className={`w-3 h-3 rounded-full ${
        isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'
      }`}></div>
      <span className={`text-sm font-medium ${
        isConnected ? 'text-green-400' : 'text-red-400'
      }`}>
        {isConnected ? 'Connected' : 'Disconnected'}
      </span>
      {error && (
        <span className="text-sm text-red-400 ml-2">{error}</span>
      )}
    </div>
  );
};

export default ConnectionStatus;