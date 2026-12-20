import { redirect } from 'next/navigation';

/**
 * Redirects the root path to the public menu page.
 */
export default function Home() {
  redirect('/menu');
}
