import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Initial state
const initialState = {
  fruits: [],
  loading: false,
  error: null,
  totalFruits: 0,
  cache: new Map(),
  isSubmitting: false
};

// Action types
const actionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_FRUITS: 'SET_FRUITS',
  SET_ERROR: 'SET_ERROR',
  ADD_FRUIT_SUCCESS: 'ADD_FRUIT_SUCCESS',
  SET_SUBMITTING: 'SET_SUBMITTING',
  CLEAR_CACHE: 'CLEAR_CACHE'
};

// Reducer
function fruitReducer(state, action) {
  switch (action.type) {
    case actionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case actionTypes.SET_FRUITS:
      return { 
        ...state, 
        fruits: action.payload, 
        totalFruits: action.payload.length,
        loading: false,
        error: null
      };
    
    case actionTypes.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case actionTypes.ADD_FRUIT_SUCCESS:
      return { 
        ...state, 
        fruits: [...state.fruits, action.payload],
        totalFruits: state.totalFruits + 1,
        isSubmitting: false
      };
    
    case actionTypes.SET_SUBMITTING:
      return { ...state, isSubmitting: action.payload };
    
    case actionTypes.CLEAR_CACHE:
      return { ...state, cache: new Map() };
    
    default:
      return state;
  }
}

// Create context
const FruitContext = createContext();

// Custom hook to use context
export const useFruit = () => {
  const context = useContext(FruitContext);
  if (!context) {
    throw new Error('useFruit must be used within a FruitProvider');
  }
  return context;
};

// Provider component
export const FruitProvider = ({ children }) => {
  const [state, dispatch] = useReducer(fruitReducer, initialState);
  const API_BASE_URL = 'http://localhost:8080';

  // Load fruits from API
  const loadFruits = async () => {
    // Check cache first (but not if we're already loading)
    const cacheKey = 'fruits_list';
    const cachedData = state.cache.get(cacheKey);
    
    if (cachedData && Date.now() - cachedData.timestamp < 30000 && !state.loading) {
      dispatch({ type: actionTypes.SET_FRUITS, payload: cachedData.data });
      return;
    }

    // Don't start new request if already loading
    if (state.loading) return;

    dispatch({ type: actionTypes.SET_LOADING, payload: true });

    try {
      const response = await fetch(`${API_BASE_URL}/get-fruit`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Cache-Control': 'no-cache'
        }
      });

      if (response.ok) {
        const fruits = await response.json();
        
        // Cache the result
        const newCache = new Map(state.cache);
        newCache.set(cacheKey, {
          data: fruits,
          timestamp: Date.now()
        });
        
        // Update cache in state and set fruits
        dispatch({ type: actionTypes.SET_FRUITS, payload: fruits });
        
        // Update cache separately
        state.cache = newCache;
      } else {
        throw new Error(`Server error: ${response.status}`);
      }
    } catch (error) {
      console.error('Error loading fruits:', error);
      dispatch({ type: actionTypes.SET_ERROR, payload: 'Failed to load fruits. Please try again.' });
    }
  };

  // Add fruit to API
  const addFruit = async (fruitName) => {
    if (state.isSubmitting) return { success: false, message: 'Already submitting...' };

    if (!validateInput(fruitName)) {
      return { success: false, message: 'Please enter a valid fruit name (2-50 characters)' };
    }

    dispatch({ type: actionTypes.SET_SUBMITTING, payload: true });

    try {
      const formData = new FormData();
      formData.append('fruit', fruitName);

      const response = await fetch(`${API_BASE_URL}/add-fruit`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'text/plain'
        }
      });

      if (response.ok) {
        const result = await response.text();
        
        // Clear cache and reload fruits
        dispatch({ type: actionTypes.CLEAR_CACHE });
        
        // Reset submitting state first
        dispatch({ type: actionTypes.SET_SUBMITTING, payload: false });
        
        // Then reload fruits
        await loadFruits();
        
        return { success: true, message: result };
      } else {
        throw new Error(`Server error: ${response.status}`);
      }
    } catch (error) {
      console.error('Error adding fruit:', error);
      dispatch({ type: actionTypes.SET_SUBMITTING, payload: false });
      return { success: false, message: 'Failed to add fruit. Please try again.' };
    }
  };

  // Validate input
  const validateInput = (value) => {
    if (!value || typeof value !== 'string') return false;
    const trimmed = value.trim();
    return trimmed.length >= 2 && trimmed.length <= 50;
  };

  // Refresh fruits (clear cache and reload)
  const refreshFruits = async () => {
    dispatch({ type: actionTypes.CLEAR_CACHE });
    await loadFruits();
  };

  // Load fruits on mount
  useEffect(() => {
    loadFruits();
  }, []);

  const value = {
    ...state,
    loadFruits,
    addFruit,
    refreshFruits,
    validateInput
  };

  return (
    <FruitContext.Provider value={value}>
      {children}
    </FruitContext.Provider>
  );
};