import type { AppProps } from 'next/app'
import Head from 'next/head';
//import Image from 'next/image';
import { Toaster } from 'react-hot-toast';
import { SessionProvider } from 'next-auth/react';

import Layout from '@/components/Layout'
import LoginModal from '@/components/modals/LoginModal'
import RegisterModal from '@/components/modals/RegisterModal'
import '@/styles/globals.css'
import EditModal from '@/components/modals/EditModal';
import PushNotifications from '@/components/PushNotifications';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <SessionProvider session={pageProps.session}>
      <Head>
        <title>🏝️🧠 www.islandsofgeni.us</title>
        <meta
          name="description"
          content="An independent and private savant syndrome social media platform."
        />
      </Head>
      <Toaster />
      <RegisterModal />
      <LoginModal />
      <EditModal />
      <PushNotifications />

      <div className="min-h-screen flex flex-col">
        <div className="flex-1">
          <Layout>
            <Component {...pageProps} />
          </Layout>
        </div>

        <footer className="py-4 text-center text-sm text-black bg-white">

          {/*
          <div className="flex justify-center" data-nosnippet>
            <Image 
              src="/images/app.png"
              alt="Coming soon - App Store and Google Play"
              width={450}
              height={300}
            />
          </div>
          */}

          {/*<p className="mt-1">
             © 2026. All Rights Reserved.
          </p>*/}
        </footer>
      </div>
    </SessionProvider>
  )
}

/*import type { AppProps } from 'next/app'
import { Toaster } from 'react-hot-toast';
import { SessionProvider } from 'next-auth/react';

import Layout from '@/components/Layout'
import LoginModal from '@/components/modals/LoginModal'
import RegisterModal from '@/components/modals/RegisterModal'
import '@/styles/globals.css'
import EditModal from '@/components/modals/EditModal';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <SessionProvider session={pageProps.session}>
      <Toaster />
      <RegisterModal />
      <LoginModal />
      <EditModal />
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </SessionProvider>
  )
}*/
