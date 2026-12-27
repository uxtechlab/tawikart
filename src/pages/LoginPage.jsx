import React from 'react';
import { useSearchParams } from 'react-router-dom';
import LoginPanel from '../components/LoginPanel';

export default function LoginPage() {
  const [params] = useSearchParams();
  const nextPath = params.get('next') || null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <LoginPanel nextPath={nextPath} />
    </main>
  );
}
