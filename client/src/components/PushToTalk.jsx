import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';

const PushToTalk = () => {
  const [isPressed, setIsPressed] = useState(false);
  const [isTransmitting, setIsTransmitting] = useState(false);
  const { toggleMic, setSpeaking, isConnected } = useSocket();
  const buttonRef = useRef(null);

  // Handle button press
  const handlePressStart = useCallback(() => {
    if (!isConnected) {
      console.warn('Cannot transmit - not connected');
      return;
    }
    setIsPressed(true);
    setIsTransmitting(true);
    toggleMic(true);
    setSpeaking(true);

    // Add haptic feedback if available
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }
  }, [toggleMic, setSpeaking, isConnected]);

  // Handle button release
  const handlePressEnd = useCallback(() => {
    setIsPressed(false);
    setIsTransmitting(false);
    toggleMic(false);
    setSpeaking(false);
  }, [toggleMic, setSpeaking]);

  // Handle touch events for mobile
  useEffect(() => {
    const button = buttonRef.current;
    if (button) {
      button.addEventListener('touchstart', handlePressStart, { passive: true });
      button.addEventListener('touchend', handlePressEnd);
      button.addEventListener('touchcancel', handlePressEnd);

      return () => {
        button.removeEventListener('touchstart', handlePressStart);
        button.removeEventListener('touchend', handlePressEnd);
        button.removeEventListener('touchcancel', handlePressEnd);
      };
    }
  }, [handlePressStart, handlePressEnd]);

  return (
    <div className="relative flex flex-col items-center space-y-4">
      {/* Status indicator */}
      <div className="text-center">
        {!isConnected ? (
          <div className="text-yellow-400 text-lg font-medium flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            <span>Connecting...</span>
          </div>
        ) : (
          <span className={`text-lg font-medium ${
            isTransmitting ? 'text-red-400' : 'text-gray-300'
          }`}>
            {isTransmitting ? '🎤 Transmitting...' : 'Ready'}
          </span>
        )}
      </div>

      {/* Push to talk button */}
      <button
        ref={buttonRef}
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        disabled={!isConnected}
        className={`
          relative w-40 h-40 md:w-48 md:h-48
          rounded-full 
          transition-all duration-150 ease-in-out
          focus:outline-none select-none
          ${!isConnected 
            ? 'bg-gray-600 cursor-not-allowed opacity-50' 
            : isPressed 
              ? 'bg-gradient-to-br from-red-500 to-red-700 shadow-lg scale-95' 
              : 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-xl hover:shadow-2xl hover:scale-105'
          }
          active:scale-95
        `}
      >
        {/* Ripple effect */}
        {isPressed && isConnected && (
          <>
            <span className="absolute inset-0 rounded-full animate-ping bg-red-400 opacity-25"></span>
            <span className="absolute -inset-4 rounded-full animate-ping bg-red-400 opacity-10 animation-delay-200"></span>
          </>
        )}

        {/* Button content */}
        <div className="relative flex flex-col items-center justify-center space-y-2">
          <svg 
            className={`w-12 h-12 md:w-16 md:h-16 transition-transform duration-200 ${
              isPressed && isConnected ? 'text-white' : 'text-white/60'
            }`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" 
            />
          </svg>
          <span className="text-sm md:text-base font-semibold text-white/80">
            {!isConnected ? 'CONNECTING...' : isPressed ? 'RELEASE' : 'HOLD TO TALK'}
          </span>
        </div>
      </button>
    </div>
  );
};

export default PushToTalk;