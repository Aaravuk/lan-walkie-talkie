import React, { useState, useEffect } from 'react';
import { SocketProvider } from './context/SocketContext';
import JoinScreen from './components/JoinScreen';
import MainScreen from './components/MainScreen';

const App = () => {
  const [joined, setJoined] = useState(false);
  const [connectionInfo, setConnectionInfo] = useState(null);

  const handleJoin = (username, roomId) => {
    // Get server URL (same as current window location)
    const serverUrl = window.location.origin;
    setConnectionInfo({ serverUrl, username, roomId });
    setJoined(true);
  };

  return (
    <SocketProvider>
      {!joined ? (
        <JoinScreen onJoin={handleJoin} />
      ) : (
        <MainScreen connectionInfo={connectionInfo} />
      )}
    </SocketProvider>
  );
};

export default App;