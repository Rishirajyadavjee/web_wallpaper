import React from 'react';
import { Home } from './pages/Home';
import { SettingsProvider } from './store/settingsStore';

export const App: React.FC = () => {
  return (
    <SettingsProvider>
      <Home />
    </SettingsProvider>
  );
};

export default App;
