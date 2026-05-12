import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import socketService from '../services/socketService';
import webrtcService from '../services/webrtcService';

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [users, setUsers] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [speakingUsers, setSpeakingUsers] = useState(new Set());
  const [error, setError] = useState(null);
  const hasJoined = useRef(false);

  // Setup socket event listeners
  const setupSocketListeners = useCallback(() => {
    socketService.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
      setError(null);
    });

    socketService.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    socketService.on('connect_error', (err) => {
      console.error('Connection error:', err);
      setError('Failed to connect to server');
    });

    socketService.on('room-state', ({ users, room }) => {
      console.log('Room state received:', users.length, 'users');
      setUsers(users.filter(u => u.id !== socketService.socket?.id));
      setCurrentRoom(room);
    });

    socketService.on('user-joined', ({ user, users }) => {
      console.log('User joined:', user.username);
      if (user.id !== socketService.socket?.id) {
        setUsers(prev => {
          const exists = prev.find(u => u.id === user.id);
          if (!exists) {
            return [...prev, user];
          }
          return prev;
        });
      }
    });

    socketService.on('user-left', ({ userId }) => {
      console.log('User left:', userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      webrtcService.closePeerConnection(userId);
    });

    socketService.on('user-speaking', ({ userId, isSpeaking }) => {
      setSpeakingUsers(prev => {
        const newSet = new Set(prev);
        if (isSpeaking) {
          newSet.add(userId);
        } else {
          newSet.delete(userId);
        }
        return newSet;
      });
    });

    // WebRTC signaling handlers
    socketService.on('offer', async ({ fromId, offer }) => {
      const answer = await webrtcService.handleOffer(fromId, offer);
      if (answer) {
        socketService.sendAnswer(fromId, answer);
      }
    });

    socketService.on('answer', ({ fromId, answer }) => {
      webrtcService.handleAnswer(fromId, answer);
    });

    socketService.on('ice-candidate', ({ fromId, candidate }) => {
      webrtcService.addIceCandidate(fromId, candidate);
    });

  }, []);

  // Initialize connection
  const connect = useCallback(async (url, username, roomId) => {
    try {
      console.log('Connecting to server:', url);
      
      // Initialize local audio stream
      await webrtcService.initializeLocalStream();
      webrtcService.localStream.getAudioTracks().forEach(track => {
        track.enabled = false; // Start with mic muted
      });

      // Connect to signaling server
      socketService.connect(url);
      
      // Wait for connection before joining
      socketService.on('connect', () => {
        if (!hasJoined.current) {
          hasJoined.current = true;
          setupSocketListeners();
          socketService.joinRoom(username, roomId);
        }
      });

    } catch (err) {
      console.error('Connection error:', err);
      setError(err.message);
    }
  }, [setupSocketListeners]);

  // Handle new users joining - create peer connection
  useEffect(() => {
    users.forEach(async (user) => {
      if (!webrtcService.peerConnections.has(user.id) && socketService.isConnected()) {
        webrtcService.createPeerConnection(user.id, (peerId, stream) => {
          // Handle remote stream
          const audioContext = new (window.AudioContext || window.webkitAudioContext)();
          const source = audioContext.createMediaStreamSource(stream);
          source.connect(audioContext.destination);
        });

        // Create and send offer
        const offer = await webrtcService.createOffer(user.id);
        if (offer) {
          socketService.sendOffer(user.id, offer);
        }
      }
    });
  }, [users]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      hasJoined.current = false;
      webrtcService.cleanup();
      socketService.disconnect();
    };
  }, []);

  const value = {
    isConnected,
    users,
    currentRoom,
    speakingUsers,
    error,
    connect,
    localStream: webrtcService.localStream,
    toggleMic: (enabled) => {
      if (socketService.isConnected()) {
        webrtcService.toggleLocalAudio(enabled);
      }
    },
    setSpeaking: (isSpeaking) => {
      if (socketService.isConnected()) {
        socketService.setSpeakingStatus(isSpeaking);
      }
    }
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};