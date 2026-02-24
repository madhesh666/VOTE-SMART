/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { AppRoutes } from './routes/AppRoutes';
import { Navbar } from './components/Navbar';
import { FloatingAI } from './components/FloatingAI';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-950 font-sans selection:bg-blue-500/30">
          <Navbar />
          <AppRoutes />
          <FloatingAI />
        </div>
      </Router>
    </AuthProvider>
  );
}

