import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import LandingPage from './components/CaseStudyLanding';
import RegisterWalletPage from './components/RegisterWalletPage';
import ImportWalletPage from './components/ImportWalletPage';
import WalletPage from './components/WalletPage';
import BuyCryptoPage from './components/BuyCryptoPage';
import SendCryptoPage from './components/SendCryptoPage';
import ReceivePage from './components/ReceivePage';
import BuySuccessPage from './components/BuySuccessPage';
import LegalPage from './components/LegalPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/create-wallet" element={<RegisterWalletPage />} />
        <Route path="/import-wallet" element={<ImportWalletPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/buy" element={<BuyCryptoPage />} />
        <Route path="/send" element={<SendCryptoPage />} />
        <Route path="/receive" element={<ReceivePage />} />
        <Route path="/success" element={<BuySuccessPage />} />
        <Route path="/terms" element={<LegalPage />} />
        <Route path="/privacy" element={<LegalPage />} />
      </Routes>
    </Router>
  );
}

export default App;
