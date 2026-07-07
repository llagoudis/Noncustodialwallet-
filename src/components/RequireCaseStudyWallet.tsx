import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCaseStudyWallet } from '../utils/caseStudyWallet';

interface RequireCaseStudyWalletProps {
  children: React.ReactNode;
}

const RequireCaseStudyWallet: React.FC<RequireCaseStudyWalletProps> = ({ children }) => {
  const wallet = getCaseStudyWallet();

  if (!wallet) {
    return <Navigate to="/create-wallet" replace />;
  }

  return <>{children}</>;
};

export default RequireCaseStudyWallet;
