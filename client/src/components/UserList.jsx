import React from 'react';
import UserCard from './UserCard';
import { useSocket } from '../context/SocketContext';

const UserList = () => {
  const { users, speakingUsers } = useSocket();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">
          Connected Users
        </h3>
        <span className="px-2 py-1 text-sm bg-blue-500/20 text-blue-300 rounded-full">
          {users.length} online
        </span>
      </div>
      
      <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
        {users.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p>No other users connected</p>
          </div>
        ) : (
          users.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              isSpeaking={speakingUsers.has(user.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default UserList;