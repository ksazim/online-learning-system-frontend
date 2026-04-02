import { Outlet } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import ScrollToTopButton from './component/ScrollToTopButton'

const PublicLayout = () => {
  return (
    <>
      <Header />
      <main className="content">
        <Outlet />
      </main>
      <Footer />
      <ScrollToTopButton />
    </>
  )
}

export default PublicLayout
