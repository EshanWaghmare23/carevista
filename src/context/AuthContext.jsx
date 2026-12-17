import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isConfigured, initializeDemoData, dataService } from '../lib/supabaseClient';
import i18n from '../i18n';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize demo data in local storage
  useEffect(() => {
    initializeDemoData('demo-patient-1');
  }, []);

  // Listen to Supabase Auth state or restore saved session
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      try {
        if (isConfigured) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user && mounted) {
            setUser(session.user);
            const prof = await dataService.getProfile(session.user.id);
            setProfile(prof || {
              id: session.user.id,
              email: session.user.email,
              full_name: session.user.user_metadata?.full_name || 'Patient',
              preferred_language: session.user.user_metadata?.preferred_language || 'en'
            });
            if (prof?.preferred_language) {
              i18n.changeLanguage(prof.preferred_language);
            }
          } else {
            // Check if local demo user is logged in
            const localUser = localStorage.getItem('carevista_current_user');
            if (localUser && mounted) {
              const parsed = JSON.parse(localUser);
              setUser(parsed);
              const prof = await dataService.getProfile(parsed.id);
              setProfile(prof);
            }
          }
        } else {
          // In offline / local mode
          const localUser = localStorage.getItem('carevista_current_user');
          if (localUser && mounted) {
            const parsed = JSON.parse(localUser);
            setUser(parsed);
            const prof = await dataService.getProfile(parsed.id);
            setProfile(prof);
            if (prof?.preferred_language) {
              i18n.changeLanguage(prof.preferred_language);
            }
          } else {
            // Default to demo patient on first arrival so user isn't locked out
            const defaultDemo = {
              id: 'demo-patient-1',
              email: 'patient.care@example.com',
              user_metadata: { full_name: 'Aditi Sharma' }
            };
            setUser(defaultDemo);
            localStorage.setItem('carevista_current_user', JSON.stringify(defaultDemo));
            const prof = await dataService.getProfile('demo-patient-1');
            setProfile(prof);
          }
        }
      } catch (err) {
        console.error('Auth init error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    checkSession();

    let authListener = null;
    if (isConfigured) {
      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user && mounted) {
          setUser(session.user);
          const prof = await dataService.getProfile(session.user.id);
          setProfile(prof);
        } else if (event === 'SIGNED_OUT' && mounted) {
          setUser(null);
          setProfile(null);
          localStorage.removeItem('carevista_current_user');
        }
      });
      authListener = data.subscription;
    }

    return () => {
      mounted = false;
      if (authListener) authListener.unsubscribe();
    };
  }, []);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    try {
      if (isConfigured) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setUser(data.user);
        const prof = await dataService.getProfile(data.user.id);
        setProfile(prof);
        return { success: true, user: data.user };
      } else {
        // Local simulation
        const fakeUser = {
          id: 'demo-patient-1',
          email,
          user_metadata: { full_name: email.split('@')[0] || 'Patient' }
        };
        setUser(fakeUser);
        localStorage.setItem('carevista_current_user', JSON.stringify(fakeUser));
        const prof = await dataService.getProfile('demo-patient-1');
        setProfile(prof);
        return { success: true, user: fakeUser };
      }
    } catch (err) {
      return { success: false, error: err.message || 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async ({ email, password, fullName, preferredLanguage = 'en', age, contactNumber }) => {
    setLoading(true);
    try {
      if (isConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              preferred_language: preferredLanguage
            }
          }
        });
        if (error) throw error;
        
        if (data.user) {
          setUser(data.user);
          const newProfile = {
            id: data.user.id,
            email,
            full_name: fullName,
            preferred_language: preferredLanguage,
            age: age ? parseInt(age) : null,
            contact_number: contactNumber || null
          };
          await dataService.updateProfile(data.user.id, newProfile);
          setProfile(newProfile);
          i18n.changeLanguage(preferredLanguage);
        }
        return { success: true, user: data.user };
      } else {
        // Local simulation
        const newId = 'usr-' + Date.now();
        const fakeUser = {
          id: newId,
          email,
          user_metadata: { full_name: fullName }
        };
        const newProfile = {
          id: newId,
          email,
          full_name: fullName,
          preferred_language: preferredLanguage,
          age: age ? parseInt(age) : null,
          contact_number: contactNumber || null,
          created_at: new Date().toISOString()
        };
        setUser(fakeUser);
        localStorage.setItem('carevista_current_user', JSON.stringify(fakeUser));
        await dataService.updateProfile(newId, newProfile);
        setProfile(newProfile);
        i18n.changeLanguage(preferredLanguage);
        return { success: true, user: fakeUser };
      }
    } catch (err) {
      return { success: false, error: err.message || 'Registration failed' };
    } finally {
      setLoading(false);
    }
  };

  // Quick switch to Demo Patient
  const loginAsDemo = async () => {
    const demo = {
      id: 'demo-patient-1',
      email: 'aditi.sharma@carevista.health',
      user_metadata: { full_name: 'Aditi Sharma' }
    };
    setUser(demo);
    localStorage.setItem('carevista_current_user', JSON.stringify(demo));
    const prof = await dataService.getProfile('demo-patient-1');
    setProfile(prof);
    return demo;
  };

  // Logout
  const logout = async () => {
    if (isConfigured) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    localStorage.removeItem('carevista_current_user');
  };

  // Update Profile
  const updateProfile = async (updates) => {
    if (!user) return null;
    const updated = await dataService.updateProfile(user.id, updates);
    setProfile(updated);
    if (updates.preferred_language) {
      i18n.changeLanguage(updates.preferred_language);
      localStorage.setItem('carevista_lang', updates.preferred_language);
    }
    return updated;
  };

  // Password reset
  const resetPassword = async (email) => {
    if (isConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/reset-password'
      });
      if (error) throw error;
      return true;
    }
    return true; // Local simulation succeeds
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      login,
      register,
      logout,
      loginAsDemo,
      updateProfile,
      resetPassword,
      isAuthenticated: Boolean(user)
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
