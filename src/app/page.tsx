'use client';

import React from 'react';
import { StadiumProvider } from '../contexts/StadiumContext';
import AccessibleLayout from './components/AccessibleLayout';

export default function Home() {
  return (
    <StadiumProvider>
      <AccessibleLayout />
    </StadiumProvider>
  );
}
