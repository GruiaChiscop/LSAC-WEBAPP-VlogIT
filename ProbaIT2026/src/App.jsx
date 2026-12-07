import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import AllVlogs from './pages/allVlogs.jsx'
import Home from './pages/home.jsx'
import Login from './pages/login.jsx'
import MyVlogs from './pages/myVlogs.jsx'
import Profile from './pages/profile.jsx'
import Register from './pages/register.jsx'
import RegisterSuccess from './pages/registerSuccess.jsx'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/my-vlogs" element={<MyVlogs />} />
        <Route path="/vlogs" element={<AllVlogs />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/success" element={<RegisterSuccess />} />
      </Route>
    </Routes>
  )
}

export default App
