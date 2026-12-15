import { Outlet } from 'react-router-dom';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import ToastStack from './ToastStack.jsx';
import ScrollTopButton from './ScrollTopButton.jsx';
import ChatWidget from './ChatWidget.jsx';

export default function Layout() {
  return (
    <>
      <Header />
      <main className="flex-grow-1" id="main-content">
        <Outlet />
      </main>
      <Footer />
      <ScrollTopButton />
      <ChatWidget />
      <ToastStack />
    </>
  );
}
