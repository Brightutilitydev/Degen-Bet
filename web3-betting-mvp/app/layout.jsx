import './globals.css';
import { Providers } from './providers';

export const metadata = {
  title: 'DegenBet MVP',
  description: 'Web3 Betting Terminal',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
