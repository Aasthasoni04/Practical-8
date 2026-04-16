import React, { createContext, useContext, useReducer, useEffect } from 'react';

// ─── Initial State ───────────────────────────────────────────────────────────
const initialState = {
  items: JSON.parse(localStorage.getItem('cart') || '[]'),
  isOpen: false,
};

// ─── Reducer ─────────────────────────────────────────────────────────────────
function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const exists = state.items.find(i => i.id === action.payload.id);
      const items = exists
        ? state.items.map(i =>
            i.id === action.payload.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          )
        : [...state.items, { ...action.payload, quantity: 1 }];
      return { ...state, items };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => i.id !== action.payload) };
    case 'UPDATE_QTY': {
      const items =
        action.payload.qty <= 0
          ? state.items.filter(i => i.id !== action.payload.id)
          : state.items.map(i =>
              i.id === action.payload.id ? { ...i, quantity: action.payload.qty } : i
            );
      return { ...state, items };
    }
    case 'CLEAR_CART':
      return { ...state, items: [] };
    case 'TOGGLE_CART':
      return { ...state, isOpen: !state.isOpen };
    case 'CLOSE_CART':
      return { ...state, isOpen: false };
    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state.items));
  }, [state.items]);

  const addItem    = (product)      => dispatch({ type: 'ADD_ITEM',    payload: product });
  const removeItem = (id)           => dispatch({ type: 'REMOVE_ITEM', payload: id });
  const updateQty  = (id, qty)      => dispatch({ type: 'UPDATE_QTY',  payload: { id, qty } });
  const clearCart  = ()             => dispatch({ type: 'CLEAR_CART' });
  const toggleCart = ()             => dispatch({ type: 'TOGGLE_CART' });
  const closeCart  = ()             => dispatch({ type: 'CLOSE_CART' });

  const totalItems  = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice  = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        isOpen: state.isOpen,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        toggleCart,
        closeCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
