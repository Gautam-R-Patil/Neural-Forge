import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { LandingPage } from './components/LandingPage';
import { ForgeDashboard } from './components/ForgeDashboard';
import { AppView } from './types';

function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.LANDING);

  // If on landing page, don't show the dashboard layout
  if (currentView === AppView.LANDING) {
    return <LandingPage onLaunch={() => setCurrentView(AppView.DASHBOARD)} />;
  }

  return (
    <Layout currentView={currentView} onChangeView={setCurrentView}>
      <ForgeDashboard />
    </Layout>
  );
}

export default App;