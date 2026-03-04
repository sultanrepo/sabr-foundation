import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

export const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

export function AppProvider({ children }) {
  const [selectedYear, setSelectedYear] = useState(2026);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  return (
    <AppContext.Provider value={{ selectedYear, setSelectedYear, selectedMonth, setSelectedMonth, MONTHS }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
