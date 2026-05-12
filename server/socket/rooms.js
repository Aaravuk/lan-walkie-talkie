class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  /**
   * Create a new room
   * @param {string} roomId - Room identifier
   * @param {string} roomName - Display name
   * @returns {Object} Room object
   */
  createRoom(roomId, roomName) {
    if (this.rooms.has(roomId)) {
      return this.rooms.get(roomId);
    }

    const room = {
      id: roomId,
      name: roomName,
      users: new Map(),
      created: Date.now()
    };

    this.rooms.set(roomId, room);
    return room;
  }

  /**
   * Get or create a room
   * @param {string} roomId - Room identifier
   * @returns {Object} Room object
   */
  getOrCreateRoom(roomId) {
    return this.createRoom(roomId, roomId);
  }

  /**
   * Add user to room
   * @param {string} roomId - Room identifier
   * @param {Object} user - User object
   */
  addUserToRoom(roomId, user) {
    const room = this.getOrCreateRoom(roomId);
    room.users.set(user.id, user);
    return room;
  }

  /**
   * Remove user from room
   * @param {string} roomId - Room identifier
   * @param {string} userId - User identifier
   */
  removeUserFromRoom(roomId, userId) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.users.delete(userId);
      // Clean up empty rooms
      if (room.users.size === 0) {
        this.rooms.delete(roomId);
      }
    }
  }

  /**
   * Get all users in a room
   * @param {string} roomId - Room identifier
   * @returns {Array} Array of users
   */
  getRoomUsers(roomId) {
    const room = this.rooms.get(roomId);
    return room ? Array.from(room.users.values()) : [];
  }

  /**
   * Get all rooms
   * @returns {Array} Array of rooms
   */
  getAllRooms() {
    return Array.from(this.rooms.values()).map(room => ({
      id: room.id,
      name: room.name,
      userCount: room.users.size,
      created: room.created
    }));
  }
}

module.exports = new RoomManager();