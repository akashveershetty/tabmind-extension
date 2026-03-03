import { useState, useEffect, useCallback } from 'react';
import StorageService from '../services/storageService';

export const useStorage = () => {
  const [storageService] = useState(() => new StorageService());
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize storage service
  useEffect(() => {
    const init = async () => {
      try {
        await storageService.initialize();
        setIsInitialized(true);
      } catch (error) {
        console.error('Error initializing storage:', error);
      }
    };
    init();
  }, [storageService]);

  // Load settings
  const loadSettings = useCallback(async (defaultSettings = {}) => {
    if (!isInitialized) return defaultSettings;

    try {
      const settings = await storageService.loadAllSettings();
      return { ...defaultSettings, ...settings };
    } catch (error) {
      console.error('Error loading settings:', error);
      return defaultSettings;
    }
  }, [storageService, isInitialized]);

  // Save settings
  const saveSettings = useCallback(async (settings) => {
    if (!isInitialized) return;

    try {
      for (const [key, value] of Object.entries(settings)) {
        await storageService.saveSetting(key, value);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }, [storageService, isInitialized]);

  // Load a specific setting
  const loadSetting = useCallback(async (key, defaultValue = null) => {
    if (!isInitialized) return defaultValue;

    try {
      return await storageService.loadSetting(key, defaultValue);
    } catch (error) {
      console.error('Error loading setting:', error);
      return defaultValue;
    }
  }, [storageService, isInitialized]);

  // Save a specific setting
  const saveSetting = useCallback(async (key, value) => {
    if (!isInitialized) return;

    try {
      await storageService.saveSetting(key, value);
    } catch (error) {
      console.error('Error saving setting:', error);
    }
  }, [storageService, isInitialized]);

  // Export data
  const exportData = useCallback(async () => {
    if (!isInitialized) return null;

    try {
      return await storageService.exportData();
    } catch (error) {
      console.error('Error exporting data:', error);
      return null;
    }
  }, [storageService, isInitialized]);

  // Import data
  const importData = useCallback(async (data) => {
    if (!isInitialized) return false;

    try {
      await storageService.importData(data);
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }, [storageService, isInitialized]);

  // Clear all data
  const clearAllData = useCallback(async () => {
    if (!isInitialized) return false;

    try {
      await storageService.clearAllData();
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }, [storageService, isInitialized]);

  return {
    isInitialized,
    loadSettings,
    saveSettings,
    loadSetting,
    saveSetting,
    exportData,
    importData,
    clearAllData,
    loadSessions: storageService.loadSessions.bind(storageService),
    saveSession: storageService.saveSession.bind(storageService),
    deleteSession: storageService.deleteSession.bind(storageService),
    loadLastSession: storageService.loadLastSession.bind(storageService)
  };
};

