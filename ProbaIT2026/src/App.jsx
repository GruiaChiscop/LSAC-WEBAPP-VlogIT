import { Routes, Route } from 'react-router-dom'
import Register from './pages/register.jsx'
import RegisterSuccess from './pages/registerSuccess.jsx'

function App() {
  return (
    <Routes>
      {/* TODO: pagina principală */}
      <Route path="/" element={null} />
      <Route path="/register" element={<Register />} />
      <Route path="/register/success" element={<RegisterSuccess />} />
    </Routes>
  )
}

export default App
