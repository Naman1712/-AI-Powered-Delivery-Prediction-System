import React, { createContext, useContext, useReducer } from 'react';

// Initial state
const initialState = {
  user: null,
  shipments: [],
  notifications: [],
  loading: false,
  error: null
};

// Action types
export const actionTypes = {
  SET_USER: 'SET_USER',
  SET_SHIPMENTS: 'SET_SHIPMENTS',
  ADD_SHIPMENT: 'ADD_SHIPMENT',
  UPDATE_SHIPMENT: 'UPDATE_SHIPMENT',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_USER:
      return {
        ...state,
        user: action.payload
      };
      
    case actionTypes.SET_SHIPMENTS:
      return {
        ...state,
        shipments: action.payload
      };
      
    case actionTypes.ADD_SHIPMENT:
      return {
        ...state,
        shipments: [action.payload, ...state.shipments]
      };
      
    case actionTypes.UPDATE_SHIPMENT:
      return {
        ...state,
        shipments: state.shipments.map(shipment =>
          shipment._id === action.payload._id ? action.payload : shipment
        )
      };
      
    case actionTypes.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [action.payload, ...state.notifications]
      };
      
    case actionTypes.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(
          notification => notification.id !== action.payload
        )
      };
      
    case actionTypes.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
      
    case actionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };
      
    case actionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
      
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Context provider component
export const AppContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Action creators
  const actions = {
    setUser: (user) => dispatch({ type: actionTypes.SET_USER, payload: user }),
    
    setShipments: (shipments) => dispatch({ type: actionTypes.SET_SHIPMENTS, payload: shipments }),
    
    addShipment: (shipment) => dispatch({ type: actionTypes.ADD_SHIPMENT, payload: shipment }),
    
    updateShipment: (shipment) => dispatch({ type: actionTypes.UPDATE_SHIPMENT, payload: shipment }),
    
    addNotification: (notification) => {
      const notificationWithId = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        ...notification
      };
      dispatch({ type: actionTypes.ADD_NOTIFICATION, payload: notificationWithId });
    },
    
    removeNotification: (id) => dispatch({ type: actionTypes.REMOVE_NOTIFICATION, payload: id }),
    
    setLoading: (loading) => dispatch({ type: actionTypes.SET_LOADING, payload: loading }),
    
    setError: (error) => dispatch({ type: actionTypes.SET_ERROR, payload: error }),
    
    clearError: () => dispatch({ type: actionTypes.CLEAR_ERROR })
  };

  const value = {
    ...state,
    ...actions
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom hook to use the context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};

export default AppContext;