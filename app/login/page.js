import LoginClient from '@/components/LoginClient';

export const metadata = {
  title: 'Staff Login',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Staff login page (noindex).
 */
export default function LoginPage() {
  return <LoginClient />;
}
