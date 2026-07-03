import { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import { api } from '../utils/api';

const AppContext = createContext(null);

const initialState = {
  cart: [],
  user: null,
  wishlist: [],
  isAuthLoading: true
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER': return { ...state, user: action.payload, isAuthLoading: false };
    case 'LOGOUT': return { ...state, user: null, wishlist: [], isAuthLoading: false };
    case 'SET_WISHLIST': return { ...state, wishlist: action.payload };
    case 'AUTH_DONE': return { ...state, isAuthLoading: false };

    case 'CART_ADD': {
      const existing = state.cart.find(i => i.id === action.payload.id);
      if (existing) {
        return { ...state, cart: state.cart.map(i => i.id === action.payload.id ? { ...i, qty: i.qty + (action.payload.qty || 1) } : i) };
      }
      return { ...state, cart: [...state.cart, { ...action.payload, qty: action.payload.qty || 1 }] };
    }
    case 'CART_REMOVE': return { ...state, cart: state.cart.filter(i => i.id !== action.payload) };
    case 'CART_UPDATE_QTY': return {
      ...state, cart: state.cart.map(i => i.id === action.payload.id ? { ...i, qty: action.payload.qty } : i)
    };
    case 'CART_CLEAR': return { ...state, cart: [] };
    default: return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [toasts, setToasts] = useState([]);

  // Restore auth on mount
  useEffect(() => {
    const token = localStorage.getItem('mwajo_token');
    if (!token) { dispatch({ type: 'AUTH_DONE' }); return; }
    api.getMe()
      .then(user => {
        dispatch({ type: 'SET_USER', payload: user });
        return api.getWishlist();
      })
      .then(wl => dispatch({ type: 'SET_WISHLIST', payload: wl.map(p => p.id) }))
      .catch(() => { localStorage.removeItem('mwajo_token'); dispatch({ type: 'AUTH_DONE' }); });
  }, []);

  // Persist cart
  useEffect(() => {
    const saved = localStorage.getItem('mwajo_cart');
    if (saved) {
      try {
        const cart = JSON.parse(saved);
        cart.forEach(item => dispatch({ type: 'CART_ADD', payload: item }));
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('mwajo_cart', JSON.stringify(state.cart));
  }, [state.cart]);

  const toast = useCallback((message, type = 'default') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  const login = useCallback(async (email, password) => {
    const { user, token } = await api.login({ email, password });
    localStorage.setItem('mwajo_token', token);
    dispatch({ type: 'SET_USER', payload: user });
    const wl = await api.getWishlist();
    dispatch({ type: 'SET_WISHLIST', payload: wl.map(p => p.id) });
    return user;
  }, []);

  const register = useCallback(async (data) => {
    const { user, token } = await api.register(data);
    localStorage.setItem('mwajo_token', token);
    dispatch({ type: 'SET_USER', payload: user });
    return user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('mwajo_token');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const addToCart = useCallback((product, qty = 1) => {
    dispatch({ type: 'CART_ADD', payload: { ...product, qty } });
    toast(`${product.name.slice(0, 30)}... added to cart`, 'success');
  }, [toast]);

  const removeFromCart = useCallback((id) => {
    dispatch({ type: 'CART_REMOVE', payload: id });
  }, []);

  const updateQty = useCallback((id, qty) => {
    if (qty < 1) dispatch({ type: 'CART_REMOVE', payload: id });
    else dispatch({ type: 'CART_UPDATE_QTY', payload: { id, qty } });
  }, []);

  const clearCart = useCallback(() => dispatch({ type: 'CART_CLEAR' }), []);

  const toggleWishlist = useCallback(async (productId) => {
    if (!state.user) { toast('Please sign in to save items', 'error'); return; }
    const { action } = await api.toggleWishlist(productId);
    if (action === 'added') {
      dispatch({ type: 'SET_WISHLIST', payload: [...state.wishlist, productId] });
      toast('Saved to wishlist');
    } else {
      dispatch({ type: 'SET_WISHLIST', payload: state.wishlist.filter(id => id !== productId) });
      toast('Removed from wishlist');
    }
  }, [state.user, state.wishlist, toast]);

  const cartCount = state.cart.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <AppContext.Provider value={{
      ...state, cartCount, cartTotal,
      login, register, logout, toast,
      addToCart, removeFromCart, updateQty, clearCart,
      toggleWishlist
    }}>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span>{t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'}</span>
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
