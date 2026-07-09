'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

export default function PublicNav() {
  const router = useRouter();

  return (
    <nav className="public-nav">
      <div className="container public-nav-inner">
        <div className="public-nav-brand" onClick={() => router.push('/')}>
          Vemtap
        </div>
        <div className="public-nav-links">
          <Button variant="ghost" onClick={() => router.push('/login')}>
            Sign In
          </Button>
          <Button onClick={() => router.push('/onboarding')}>
            Get Started
          </Button>
        </div>
      </div>
    </nav>
  );
}
