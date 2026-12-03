import './globals.css'; import {Navbar} from '@/components/layout/Navbar';
export const metadata={title:'EscrowMarket — Buy with Confidence',description:'Blockchain-ready e-commerce marketplace frontend'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><Navbar/>{children}</body></html>}
