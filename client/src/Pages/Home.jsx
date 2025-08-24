import React from 'react'
 import { Link } from 'react-router-dom'
 import { useNavigate } from 'react-router-dom'

function Home() {
    const navigate = useNavigate();
  return (
    <div>
      <h1>Twillio Auth Home</h1>
      <button onClick={()=>navigate('/signup')}>signup</button>
      <button onClick={()=>navigate('/login')}>login</button>
    </div>
  )
}

export default Home
