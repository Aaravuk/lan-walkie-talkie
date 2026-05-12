class WebRTCService {
  constructor() {
    this.peerConnections = new Map();
    this.localStream = null;
    this.audioContext = null;
    this.onRemoteStream = null;
    this.configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }
      ]
    };
  }

  /**
   * Initialize local audio stream with enhancements
   * @returns {Promise<MediaStream>}
   */
  async initializeLocalStream() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 48000,
        }
      });
      
      this.localStream = stream;
      return stream;
    } catch (error) {
      console.error('Failed to get local stream:', error);
      throw error;
    }
  }

  /**
   * Create peer connection for a user
   * @param {string} peerId
   * @param {Function} onRemoteStream
   * @returns {RTCPeerConnection}
   */
  createPeerConnection(peerId, onRemoteStream) {
    // Remove existing connection if any
    this.closePeerConnection(peerId);

    const peerConnection = new RTCPeerConnection(this.configuration);

    // Add local stream tracks to peer connection
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, this.localStream);
      });
    }

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.onIceCandidate?.(peerId, event.candidate);
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      if (peerConnection.connectionState === 'failed' || 
          peerConnection.connectionState === 'disconnected') {
        this.closePeerConnection(peerId);
      }
    };

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        onRemoteStream?.(peerId, event.streams[0]);
      }
    };

    this.peerConnections.set(peerId, peerConnection);
    return peerConnection;
  }

  /**
   * Create offer for peer connection
   * @param {string} peerId
   * @returns {Promise<RTCSessionDescriptionInit>}
   */
  async createOffer(peerId) {
    const pc = this.peerConnections.get(peerId);
    if (!pc) return null;

    const offer = await pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: false
    });
    await pc.setLocalDescription(offer);
    return offer;
  }

  /**
   * Handle received offer
   * @param {string} peerId
   * @param {RTCSessionDescriptionInit} offer
   * @returns {Promise<RTCSessionDescriptionInit>}
   */
  async handleOffer(peerId, offer) {
    const pc = this.createPeerConnection(peerId, this.onRemoteStream);
    if (!pc) return null;

    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: false
    });
    await pc.setLocalDescription(answer);
    return answer;
  }

  /**
   * Handle received answer
   * @param {string} peerId
   * @param {RTCSessionDescriptionInit} answer
   */
  async handleAnswer(peerId, answer) {
    const pc = this.peerConnections.get(peerId);
    if (pc && pc.signalingState === 'have-local-offer') {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    }
  }

  /**
   * Add ICE candidate
   * @param {string} peerId
   * @param {RTCIceCandidateInit} candidate
   */
  async addIceCandidate(peerId, candidate) {
    const pc = this.peerConnections.get(peerId);
    if (pc) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }

  /**
   * Toggle local audio tracks
   * @param {boolean} enabled
   */
  toggleLocalAudio(enabled) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = enabled;
      });
    }
  }

  /**
   * Close peer connection
   * @param {string} peerId
   */
  closePeerConnection(peerId) {
    const pc = this.peerConnections.get(peerId);
    if (pc) {
      pc.close();
      this.peerConnections.delete(peerId);
    }
  }

  /**
   * Clean up all peer connections
   */
  cleanup() {
    this.peerConnections.forEach((pc, peerId) => {
      pc.close();
    });
    this.peerConnections.clear();

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
  }
}

export default new WebRTCService();