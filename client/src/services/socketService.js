import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  /**
   * Connect to signaling server
   * @param {string} url - Server URL
   */
  connect(url) {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(url, {
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.setupDefaultListeners();
    return this.socket;
  }

  /**
   * Setup default event listeners
   */
  setupDefaultListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to server:', this.socket.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });
  }

  /**
   * Check if socket is connected
   * @returns {boolean}
   */
  isConnected() {
    return this.socket?.connected || false;
  }

  /**
   * Join a room
   * @param {string} username
   * @param {string} roomId
   */
  joinRoom(username, roomId = 'general') {
    if (!this.isConnected()) {
      console.warn('Cannot join room - not connected');
      return;
    }
    this.socket.emit('join', { username, roomId });
  }

  /**
   * Send WebRTC offer
   * @param {string} targetId
   * @param {RTCSessionDescriptionInit} offer
   */
  sendOffer(targetId, offer) {
    if (!this.isConnected()) return;
    this.socket.emit('offer', { targetId, offer });
  }

  /**
   * Send WebRTC answer
   * @param {string} targetId
   * @param {RTCSessionDescriptionInit} answer
   */
  sendAnswer(targetId, answer) {
    if (!this.isConnected()) return;
    this.socket.emit('answer', { targetId, answer });
  }

  /**
   * Send ICE candidate
   * @param {string} targetId
   * @param {RTCIceCandidate} candidate
   */
  sendIceCandidate(targetId, candidate) {
    if (!this.isConnected()) return;
    this.socket.emit('ice-candidate', { targetId, candidate });
  }

  /**
   * Toggle speaking status
   * @param {boolean} isSpeaking
   */
  setSpeakingStatus(isSpeaking) {
    if (!this.isConnected()) {
      console.warn('Cannot set speaking status - not connected');
      return;
    }
    if (isSpeaking) {
      this.socket.emit('speaking-start');
    } else {
      this.socket.emit('speaking-stop');
    }
  }

  /**
   * Add event listener
   * @param {string} event
   * @param {Function} callback
   */
  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  /**
   * Remove event listener
   * @param {string} event
   * @param {Function} callback
   */
  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  /**
   * Disconnect socket
   */
  disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export default new SocketService();