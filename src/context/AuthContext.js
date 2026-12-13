import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getDb,
  getUserById,
  loginUser,
  registerUser,
  updateUser,
} from '../db/database';

const SESSION_KEY = 'campuscare.session.userId';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        await getDb();
        const savedId = await AsyncStorage.getItem(SESSION_KEY);
        if (savedId) {
          const savedUser = await getUserById(savedId);
          if (savedUser) setUser(savedUser);
          else await AsyncStorage.removeItem(SESSION_KEY);
        }
      } catch (e) {
        // Session could not be restored; continue as signed out.
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email, password, role) => {
    const result = await loginUser(email, password, role);
    if (result.success) {
      setUser(result.user);
      await AsyncStorage.setItem(SESSION_KEY, result.user.id);
    }
    return result;
  }, []);

  const register = useCallback(async (payload) => registerUser(payload), []);

  const updateProfile = useCallback(
    async (fields) => {
      if (!user) return null;
      const updated = await updateUser(user.id, fields);
      setUser(updated);
      return updated;
    },
    [user]
  );

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem(SESSION_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, updateProfile, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
