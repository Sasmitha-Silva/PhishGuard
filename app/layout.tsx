import './globals.css'
import ClientLayout from '@/components/layout/ClientLayout'

export const metadata = {
  title: 'PhishGuard Intelligence Platform',
  description: 'Enterprise SOC platform for phishing detection',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}
