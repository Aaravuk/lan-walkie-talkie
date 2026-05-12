const os = require('os');
const QRCode = require('qrcode');

class NetworkUtils {
  /**
   * Get local network IP address
   * @returns {string} Local IP address
   */
  static getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]) {
        // Skip internal and non-IPv4 addresses
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
    return '127.0.0.1';
  }

  /**
   * Generate QR code for server URL
   * @param {string} url - Server URL to encode
   * @returns {Promise<string>} QR code data URL
   */
  static async generateQRCode(url) {
    try {
      const qrDataUrl = await QRCode.toDataURL(url, {
        width: 256,
        margin: 2,
        color: {
          dark: '#1a1a2e',
          light: '#ffffff'
        }
      });
      return qrDataUrl;
    } catch (error) {
      console.error('QR Code generation failed:', error);
      return null;
    }
  }

  /**
   * Get network information
   * @returns {Object} Network details
   */
  static getNetworkInfo() {
    const ip = this.getLocalIP();
    const port = require('../config').PORT;
    return {
      ip,
      url: `http://${ip}:${port}`,
      network: os.hostname()
    };
  }
}

module.exports = NetworkUtils;