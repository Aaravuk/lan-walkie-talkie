import React from 'react';

const UserCard = ({ user, isSpeaking }) => {
  return (
    <div className={`
      relative flex items-center space-x-3 
      p-3 rounded-lg backdrop-blur-md
      transition-all duration-300
      ${isSpeaking 
        ? 'bg-blue-500/20 border border-blue-400/50 shadow-lg shadow-blue-500/20' 
        : 'bg-white/5 border border-white/10'
      }
    `}>
      {/* Avatar */}
      <div className="relative">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
          <span className="text-white font-bold text-lg">
            {user.username.charAt(0).toUpperCase()}
          </span>
        </div>
        
        {/* Speaking indicator */}
        {isSpeaking && (
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
        )}
      </div>

      {/* User info */}
      <div className="flex-1 min-w-0">
        <p className="text-white font-medium truncate">
          {user.username}
        </p>
        <p className="text-sm text-gray-400 truncate">
          {isSpeaking ? '🔊 Speaking' : '🟢 Online'}
        </p>
      </div>

      {/* Speaking wave animation */}
      {isSpeaking && (
        <div className="flex items-center space-x-1">
          {[1, 2, 3].map((bar) => (
            <div
              key={bar}
              className="w-1 bg-gradient-to-t from-green-400 to-blue-400 rounded-full animate-bounce"
              style={{
                height: `${12 + bar * 4}px`,
                animationDelay: `${bar * 0.1}s`,
                animationDuration: '0.8s'
              }}
            ></div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserCard;