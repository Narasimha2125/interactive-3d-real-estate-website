import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Aurelia Residences | A quieter kind of extraordinary', description: 'Discover considered living at Aurelia Residences.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
