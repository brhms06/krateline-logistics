import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import ClientLayout from '@/components/ClientLayout';
import { ToastProvider } from '@/components/Toast';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-main',
    weight: ['300', '400', '500', '600', '700', '800', '900'],
});

const outfit = Outfit({
    subsets: ['latin'],
    variable: '--font-heading',
    weight: ['300', '400', '500', '600', '700', '800'],
});

export const metadata = {
    title: {
        default: 'Krateline - Global Logistics & Freight Solutions',
        template: '%s | Krateline',
    },
    description: 'Premium global logistics, freight forwarding, and shipment tracking. Air, ocean, and land freight solutions across 190+ countries.',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={`${inter.variable} ${outfit.variable}`} suppressHydrationWarning>
            <head>
                <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js" defer></script>
            </head>
            <body>
                <ToastProvider>
                    <ClientLayout>
                        {children}
                    </ClientLayout>
                </ToastProvider>
            </body>
        </html>
    );
}
