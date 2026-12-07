import { Routes, Route } from 'react-router-dom'
import Login from './pages/login.jsx'
import Profile from './pages/profile.jsx'
import Register from './pages/register.jsx'
import RegisterSuccess from './pages/registerSuccess.jsx'

function App() {
  return (
    <Routes>
      {/* TODO: pagina principală */}
      <Route path="/" element={null} />
      <Route path="/login" element={<Login />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register/success" element={<RegisterSuccess />} />
    </Routes>
  )
}

export default App
