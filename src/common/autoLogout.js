// Auto-logout utility for handling user inactivity
// Automatically logs out users after 4 hours of inactivity
import { useEffect, useRef, useCallback } from 'react';

// Custom hook for auto-logout functionality
export const useAutoLogout = () => {
  const timeoutRef = useRef(null);
  const warningTimeoutRef = useRef(null);
  const isActiveRef = useRef(false);
  const resetTimerRef = useRef(null);
  const inactivityTime = 4 * 60 * 60 * 1000; // 4 hours in milliseconds
  const warningTime = 5 * 60 * 1000; // 5 minutes warning before logout

  // Perform logout
  const logout = useCallback(() => {
    // Clear user data from localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    
    // Reload page to redirect to login
    setTimeout(() => {
      window.location.reload();
    }, 200);
  }, []);

  // Clear all timers
  const clearTimers = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
      warningTimeoutRef.current = null;
    }
  }, []);

  // Reset the inactivity timer
  const resetTimer = useCallback(() => {
    clearTimers();
    
    // Set warning timer (5 minutes before logout)
    warningTimeoutRef.current = setTimeout(() => {
      const continueSession = window.confirm(
        'Your session will expire in 5 minutes due to inactivity. Click OK to continue your session.'
      );
      
      if (continueSession && resetTimerRef.current) {
        // User wants to continue, reset the timer
        resetTimerRef.current();
      }
    }, inactivityTime - warningTime);
    
    // Set logout timer
    timeoutRef.current = setTimeout(() => {
      logout();
    }, inactivityTime);
  }, [clearTimers, logout, inactivityTime, warningTime]);

  // Update the ref whenever resetTimer changes
  resetTimerRef.current = resetTimer;

  // Handle user activity
  const handleActivity = useCallback(() => {
    if (isActiveRef.current) {
      resetTimer();
    }
  }, [resetTimer]);

  // Setup event listeners for user activity
  const setupEventListeners = useCallback(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });
  }, [handleActivity]);

  // Remove event listeners
  const removeEventListeners = useCallback(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.removeEventListener(event, handleActivity, true);
    });
  }, [handleActivity]);

  // Initialize auto-logout functionality
  const init = useCallback(() => {
    if (isActiveRef.current) return; // Already initialized
    
    isActiveRef.current = true;
    setupEventListeners();
    resetTimer();
  }, [setupEventListeners, resetTimer]);

  // Stop auto-logout functionality
  const stop = useCallback(() => {
    isActiveRef.current = false;
    removeEventListeners();
    clearTimers();
  }, [removeEventListeners, clearTimers]);

  return { init, stop };
};

// Legacy class-based implementation for backward compatibility
class AutoLogout {
  constructor() {
    this.timeout = null;
    this.warningTimeout = null;
    this.isActive = false;
    this.inactivityTime = 4 * 60 * 60 * 1000; // 4 hours in milliseconds
    this.warningTime = 5 * 60 * 1000; // 5 minutes warning before logout
    
    // Bind methods to maintain context
    this.resetTimer = this.resetTimer.bind(this);
    this.logout = this.logout.bind(this);
    this.showWarning = this.showWarning.bind(this);
    this.handleActivity = this.handleActivity.bind(this);
  }

  // Initialize auto-logout functionality
  init() {
    if (this.isActive) return; // Already initialized
    
    this.isActive = true;
    this.setupEventListeners();
    this.resetTimer();
  }

  // Stop auto-logout functionality
  stop() {
    this.isActive = false;
    this.removeEventListeners();
    this.clearTimers();
  }

  // Setup event listeners for user activity
  setupEventListeners() {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, this.handleActivity, true);
    });
  }

  // Remove event listeners
  removeEventListeners() {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.removeEventListener(event, this.handleActivity, true);
    });
  }

  // Handle user activity
  handleActivity() {
    if (this.isActive) {
      this.resetTimer();
    }
  }

  // Reset the inactivity timer
  resetTimer() {
    this.clearTimers();
    
    // Set warning timer (5 minutes before logout)
    this.warningTimeout = setTimeout(() => {
      this.showWarning();
    }, this.inactivityTime - this.warningTime);
    
    // Set logout timer
    this.timeout = setTimeout(() => {
      this.logout();
    }, this.inactivityTime);
  }

  // Clear all timers
  clearTimers() {
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
    if (this.warningTimeout) {
      clearTimeout(this.warningTimeout);
      this.warningTimeout = null;
    }
  }

  // Show warning before logout
  showWarning() {
    const continueSession = window.confirm(
      'Your session will expire in 5 minutes due to inactivity. Click OK to continue your session.'
    );
    
    if (continueSession) {
      // User wants to continue, reset the timer
      this.resetTimer();
    }
    // If user clicks Cancel or closes dialog, logout will happen automatically
  }

  // Perform logout
  logout() {
    // Clear user data from localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    
    // Stop auto-logout
    this.stop();
    
    // Reload page to redirect to login
    setTimeout(() => {
      window.location.reload();
    }, 200);
  }
}

// Create and export a singleton instance for backward compatibility
const autoLogout = new AutoLogout();
export default autoLogout;