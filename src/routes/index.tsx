import { createFileRoute } from '@tanstack/react-router'
import Navbar from '../components/Navbar'
import Manager from '../components/Manager'
import Footer from '../components/Footer'

export const Route = createFileRoute('/')({ component: PassOPPage })

function PassOPPage() {
  return (
    <>
      <Navbar />
      <Manager />
      <Footer />
    </>
  )
}
