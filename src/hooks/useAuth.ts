import { useState, useEffect } from 'react';
import { encryptPassword, decryptPassword } from '../services/passwordService';

export interface User {
  uid: string;
  email: string;
  displayName: string;
}

const MOCK_API_URL = 'https://6a15eaa891ff9a63de08fab8.mockapi.io/trackify/auth/Users';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize and check for persistent user session
  useEffect(() => {
    const storedSession = localStorage.getItem('user_session');
    if (storedSession) {
      try {
        setUser(JSON.parse(storedSession));
      } catch (e) {
        console.error("Failed to parse stored session", e);
        localStorage.removeItem('user_session');
      }
    }
    setLoading(false);
  }, []);

  const register = async (email: string, password: string) => {
    setLoading(true);
    try {
      // 1. Fetch all users to verify if email already exists
      const checkRes = await fetch(MOCK_API_URL);
      if (!checkRes.ok) {
        throw new Error('Failed to fetch existing users database.');
      }
      const users = await checkRes.json();
      const existingUser = users.find((u: any) => u.Email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        throw new Error('Email address already registered.');
      }

      // 2. Encrypt the password before storing
      const encryptedPassword = encryptPassword(password);

      // 3. Post user data to MockAPI
      const res = await fetch(MOCK_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Email: email,
          Password: encryptedPassword
        })
      });

      if (!res.ok) {
        throw new Error('MockAPI Registration failed. Please check network connectivity.');
      }

      const createdUser = await res.json();

      // 4. Set persistent session
      const displayName = email.split('@')[0];
      const sessionUser: User = {
        uid: createdUser.id,
        email: createdUser.Email,
        displayName
      };

      localStorage.setItem('user_session', JSON.stringify(sessionUser));
      setUser(sessionUser);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      // 1. Fetch all users from database
      const checkRes = await fetch(MOCK_API_URL);
      if (!checkRes.ok) {
        throw new Error('Failed to access authentication database.');
      }
      const users = await checkRes.json();

      // 2. Find user matching email
      const foundUser = users.find((u: any) => u.Email.toLowerCase() === email.toLowerCase());
      if (!foundUser) {
        throw new Error('Invalid email or password.');
      }

      // 3. Decrypt the password and match
      let decryptedPassword = '';
      try {
        decryptedPassword = decryptPassword(foundUser.Password);
      } catch (err) {
        console.error("Decryption failed", err);
        throw new Error('Decryption error or corrupted credential stored in database.');
      }

      if (decryptedPassword !== password) {
        throw new Error('Invalid email or password.');
      }

      // 4. Set persistent session
      const displayName = foundUser.Email.split('@')[0];
      const sessionUser: User = {
        uid: foundUser.id,
        email: foundUser.Email,
        displayName
      };

      localStorage.setItem('user_session', JSON.stringify(sessionUser));
      setUser(sessionUser);
    } finally {
      setLoading(false);
    }
  };

  const loginGuest = (displayName: string, email: string) => {
    const sessionUser: User = {
      uid: 'guest_user_id',
      displayName: displayName || 'Guest User',
      email: email || 'guest@example.com'
    };
    localStorage.setItem('user_session', JSON.stringify(sessionUser));
    setUser(sessionUser);
  };

  const logout = async () => {
    localStorage.removeItem('user_session');
    setUser(null);
  };

  return {
    user,
    loading,
    register,
    login,
    loginGuest,
    logout
  };
}
