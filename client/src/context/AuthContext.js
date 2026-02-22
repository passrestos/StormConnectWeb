import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AuthContext = createContext();

/** Décode le payload du JWT (sans vérification) pour lire exp. Retourne null si invalide. */
function getTokenExpiration(token) {
  try {
    const payload = token.split('.')[1];
    if (!payload) {
      console.warn('[Session] Token invalide: pas de payload');
      return null;
    }
    // Base64URL decode
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));
    if (!decoded.exp) {
      console.warn('[Session] Token sans expiration');
      return null;
    }
    const expMs = decoded.exp * 1000; // exp en secondes -> ms
    console.log('[Session] Token expire à:', new Date(expMs).toLocaleString(), 'dans', Math.round((expMs - Date.now()) / 1000 / 60), 'minutes');
    return expMs;
  } catch (error) {
    console.error('[Session] Erreur décodage token:', error);
    return null;
  }
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [likesReceivedCount, setLikesReceivedCount] = useState(0);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  // Fonction pour rafraîchir le compteur de messages non lus
  const refreshUnreadCount = useCallback(async () => {
    if (!token || !user || user.role === 'admin' || user.role === 'guardian') {
      return;
    }
    try {
      const response = await axios.get('/api/matching/unread-count');
      setUnreadMessagesCount(response.data.count || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  }, [token, user]);

  // Fonction pour rafraîchir le compteur de likes reçus
  const refreshLikesCount = useCallback(async () => {
    if (!token || !user || user.role === 'admin' || user.role === 'guardian') {
      return;
    }
    try {
      const response = await axios.get('/api/matching/likes-received-count');
      setLikesReceivedCount(response.data.count || 0);
    } catch (error) {
      console.error('Error fetching likes count:', error);
    }
  }, [token, user]);

  // Fonction pour rafraîchir le compteur de notifications non lues
  const refreshNotificationsCount = useCallback(async () => {
    if (!token || !user || user.role === 'admin' || user.role === 'guardian') {
      return;
    }
    try {
      const response = await axios.get('/api/notifications/unread-count');
      setUnreadNotificationsCount(response.data.count || 0);
    } catch (error) {
      console.error('Error fetching notifications count:', error);
    }
  }, [token, user]);

  // Fonction pour rafraîchir tous les compteurs
  const refreshAllCounts = useCallback(async () => {
    await Promise.all([refreshUnreadCount(), refreshLikesCount(), refreshNotificationsCount()]);
  }, [refreshUnreadCount, refreshLikesCount, refreshNotificationsCount]);

  // Fonction centralisée pour gérer la déconnexion automatique
  const handleSessionExpired = useCallback(() => {
    console.log('[Session] 🔴 Déconnexion automatique - session expirée');
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setUnreadMessagesCount(0);
    setLikesReceivedCount(0);
    setUnreadNotificationsCount(0);
    delete axios.defaults.headers.common['Authorization'];
    toast.warning('Votre session a expiré. Veuillez vous reconnecter.');
  }, []);

  // Fonction pour récupérer les informations utilisateur
  const fetchUser = useCallback(async () => {
    try {
      const response = await axios.get('/api/auth/me');
      setUser(response.data.user);
    } catch (error) {
      console.error('Error fetching user:', error);
      // Si erreur 401 ou session expirée, utiliser la fonction centralisée
      if (error.response?.status === 401 || error.response?.data?.expired) {
        handleSessionExpired();
      } else {
        // Autre erreur, nettoyer quand même
        localStorage.removeItem('token');
        setToken(null);
        delete axios.defaults.headers.common['Authorization'];
      }
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpired]);

  // Vérifier la session au démarrage avec la route check-session (plus légère)
  useEffect(() => {
    const checkSession = async () => {
      if (token) {
        // Vérifier d'abord côté client si le token est déjà expiré
        const expMs = getTokenExpiration(token);
        if (expMs && expMs <= Date.now()) {
          console.log('[Session] ⚠️ Token déjà expiré au démarrage');
          handleSessionExpired();
          return;
        }

        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        try {
          console.log('[Session] Vérification de la session au démarrage...');
          // Utiliser check-session pour une vérification rapide
          const response = await axios.get('/api/auth/check-session');
          if (response.data.valid) {
            console.log('[Session] ✅ Session valide, récupération des infos utilisateur');
            // Si la session est valide, récupérer les infos complètes de l'utilisateur
            await fetchUser();
          } else {
            console.log('[Session] ❌ Session invalide');
            handleSessionExpired();
          }
        } catch (error) {
          console.log('[Session] Erreur vérification:', error.response?.status, error.response?.data);
          // Si erreur 401 ou session expirée, déconnecter
          if (error.response?.status === 401 || error.response?.data?.expired) {
            console.log('[Session] ❌ Session expirée détectée');
            handleSessionExpired();
          } else {
            // Autre erreur, essayer quand même fetchUser
            console.log('[Session] Autre erreur, tentative fetchUser...');
            await fetchUser();
          }
        }
      } else {
        console.log('[Session] Pas de token au démarrage');
        setLoading(false);
      }
    };

    checkSession();
  }, [token, handleSessionExpired, fetchUser]);

  // Écouter l'événement de session expirée déclenché par l'intercepteur axios
  useEffect(() => {
    const handleSessionExpiredEvent = () => {
      handleSessionExpired();
    };

    window.addEventListener('session-expired', handleSessionExpiredEvent);
    return () => {
      window.removeEventListener('session-expired', handleSessionExpiredEvent);
    };
  }, [handleSessionExpired]);

  // Timer côté client : déconnecter automatiquement à l'heure d'expiration du token
  useEffect(() => {
    if (!token) {
      console.log('[Session] Pas de token, timer annulé');
      return;
    }

    const expMs = getTokenExpiration(token);
    if (!expMs) {
      console.warn('[Session] Impossible de déterminer l\'expiration du token');
      return;
    }

    const delay = expMs - Date.now();
    console.log('[Session] Timer configuré pour', Math.round(delay / 1000), 'secondes (', Math.round(delay / 1000 / 60), 'minutes)');
    
    if (delay <= 0) {
      console.log('[Session] Token déjà expiré, déconnexion immédiate');
      handleSessionExpired();
      return;
    }

    const timeoutId = setTimeout(() => {
      console.log('[Session] ⏰ Timer déclenché - déconnexion automatique');
      handleSessionExpired();
    }, delay);
    
    return () => {
      console.log('[Session] Timer annulé');
      clearTimeout(timeoutId);
    };
  }, [token, handleSessionExpired]);

  // Vérification périodique de la session (toutes les 2 min) au cas où l'heure du client dérive
  useEffect(() => {
    if (!token || !user) return;

    console.log('[Session] Vérification périodique activée (toutes les 2 minutes)');
    
    const intervalId = setInterval(async () => {
      try {
        console.log('[Session] Vérification périodique de la session...');
        await axios.get('/api/auth/check-session');
        console.log('[Session] ✅ Session toujours valide');
      } catch (err) {
        if (err.response?.status === 401) {
          console.log('[Session] ❌ Session expirée détectée par vérification périodique');
          handleSessionExpired();
        }
      }
    }, 2 * 60 * 1000); // 2 minutes (plus fréquent pour tester)

    return () => {
      console.log('[Session] Vérification périodique annulée');
      clearInterval(intervalId);
    };
  }, [token, user, handleSessionExpired]);

  // Rafraîchir les compteurs quand l'utilisateur est connecté
  useEffect(() => {
    if (user && user.role === 'user') {
      refreshAllCounts();
      // Rafraîchir toutes les 30 secondes
      const interval = setInterval(refreshAllCounts, 30000);
      return () => clearInterval(interval);
    }
  }, [user, refreshAllCounts]);

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token: newToken, user: userData } = response.data;
      
      console.log('[Session] ✅ Nouveau token reçu lors de la connexion');
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      // Vérifier l'expiration du nouveau token
      const expMs = getTokenExpiration(newToken);
      if (expMs) {
        const minutesUntilExpiry = Math.round((expMs - Date.now()) / 1000 / 60);
        console.log(`[Session] Token valide pour ${minutesUntilExpiry} minutes`);
      }
      
      toast.success('Connexion réussie');
      return { success: true, user: userData };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la connexion';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData);
      const { token: newToken, user: userDataResponse, invitation_link: invitationLink, invitation_email_sent: invitationEmailSent } = response.data;
      
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userDataResponse);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      toast.success('Inscription réussie');
      return { success: true, invitation_link: invitationLink, invitation_email_sent: invitationEmailSent };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de l\'inscription';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setUnreadMessagesCount(0);
    setLikesReceivedCount(0);
    delete axios.defaults.headers.common['Authorization'];
    toast.info('Déconnexion réussie');
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isGuardian: user?.role === 'guardian',
    unreadMessagesCount,
    likesReceivedCount,
    unreadNotificationsCount,
    refreshUnreadCount,
    refreshLikesCount,
    refreshNotificationsCount,
    refreshAllCounts
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
