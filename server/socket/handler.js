const roomManager = require('./rooms');

class SocketHandler {
  constructor(io) {
    this.io = io;
    this.socketToUser = new Map();
    this.setupHandlers();
  }

  /**
   * Setup all socket event handlers
   */
  setupHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);
      
      this.handleJoin(socket);
      this.handleWebRTCSignaling(socket);
      this.handleRoomOperations(socket);
      this.handleSpeakingStatus(socket);
      this.handleDisconnect(socket);
    });
  }

  /**
   * Handle user joining
   * @param {Socket} socket - Socket.io socket
   */
  handleJoin(socket) {
    socket.on('join', (data) => {
      const { username, roomId = 'general' } = data;
      
      // Create user object
      const user = {
        id: socket.id,
        username,
        roomId,
        joinedAt: Date.now()
      };

      // Join socket.io room
      socket.join(roomId);
      
      // Add to room manager
      roomManager.addUserToRoom(roomId, user);
      this.socketToUser.set(socket.id, user);

      // Notify room about new user
      socket.to(roomId).emit('user-joined', {
        user,
        users: roomManager.getRoomUsers(roomId)
      });

      // Send current room state to the new user
      socket.emit('room-state', {
        users: roomManager.getRoomUsers(roomId),
        room: { id: roomId, name: roomId }
      });

      console.log(`${username} joined room ${roomId}`);
    });
  }

  /**
   * Handle WebRTC signaling
   * @param {Socket} socket - Socket.io socket
   */
  handleWebRTCSignaling(socket) {
    socket.on('offer', (data) => {
      const { targetId, offer } = data;
      this.io.to(targetId).emit('offer', {
        offer,
        fromId: socket.id
      });
    });

    socket.on('answer', (data) => {
      const { targetId, answer } = data;
      this.io.to(targetId).emit('answer', {
        answer,
        fromId: socket.id
      });
    });

    socket.on('ice-candidate', (data) => {
      const { targetId, candidate } = data;
      this.io.to(targetId).emit('ice-candidate', {
        candidate,
        fromId: socket.id
      });
    });
  }

  /**
   * Handle room operations
   * @param {Socket} socket - Socket.io socket
   */
  handleRoomOperations(socket) {
    socket.on('create-room', (roomName) => {
      const roomId = roomName.toLowerCase().replace(/\s+/g, '-');
      roomManager.createRoom(roomId, roomName);
      this.io.emit('room-list-update', roomManager.getAllRooms());
    });

    socket.on('switch-room', (roomId) => {
      const user = this.socketToUser.get(socket.id);
      if (user) {
        // Leave old room
        socket.leave(user.roomId);
        roomManager.removeUserFromRoom(user.roomId, socket.id);
        socket.to(user.roomId).emit('user-left', {
          userId: socket.id,
          users: roomManager.getRoomUsers(user.roomId)
        });

        // Join new room
        const newRoomId = roomId || 'general';
        socket.join(newRoomId);
        user.roomId = newRoomId;
        roomManager.addUserToRoom(newRoomId, user);

        socket.to(newRoomId).emit('user-joined', {
          user,
          users: roomManager.getRoomUsers(newRoomId)
        });

        socket.emit('room-state', {
          users: roomManager.getRoomUsers(newRoomId),
          room: { id: newRoomId, name: newRoomId }
        });
      }
    });
  }

  /**
   * Handle speaking status updates
   * @param {Socket} socket - Socket.io socket
   */
  handleSpeakingStatus(socket) {
    socket.on('speaking-start', () => {
      const user = this.socketToUser.get(socket.id);
      if (user) {
        socket.to(user.roomId).emit('user-speaking', {
          userId: socket.id,
          isSpeaking: true
        });
      }
    });

    socket.on('speaking-stop', () => {
      const user = this.socketToUser.get(socket.id);
      if (user) {
        socket.to(user.roomId).emit('user-speaking', {
          userId: socket.id,
          isSpeaking: false
        });
      }
    });
  }

  /**
   * Handle disconnection
   * @param {Socket} socket - Socket.io socket
   */
  handleDisconnect(socket) {
    socket.on('disconnect', () => {
      const user = this.socketToUser.get(socket.id);
      if (user) {
        roomManager.removeUserFromRoom(user.roomId, socket.id);
        socket.to(user.roomId).emit('user-left', {
          userId: socket.id,
          users: roomManager.getRoomUsers(user.roomId)
        });
        this.socketToUser.delete(socket.id);
        console.log(`${user.username} disconnected`);
      }
    });
  }
}

module.exports = SocketHandler;