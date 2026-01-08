import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'

const activeStyle = ({ isActive }) => ({
  padding: '0.5rem 1rem',
  textDecoration: 'none',
  color: isActive ? '#fff' : '#333',
  backgroundColor: isActive ? '#0070f3' : 'transparent',
  borderRadius: '6px'
})

export default function Navbar() {
  const { user, getCartCount, logout } = useCart();
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav className="navbar">
      <div className="nav-inner container">
        <div className="logo">MyApp</div>
        <button className="hamburger" onClick={toggleMenu}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
        <div className={`links ${isOpen ? 'open' : ''}`}>
          <NavLink to="/" style={activeStyle} end onClick={() => setIsOpen(false)}>
             Home
          </NavLink>

           <NavLink to="/Blog" style={activeStyle} end onClick={() => setIsOpen(false)}>
              Blog
           </NavLink>
 
            <NavLink to="/about" style={activeStyle} onClick={() => setIsOpen(false)}>
              About
           </NavLink>
           {user && user.is_admin && (
             <NavLink to="/admin" style={activeStyle} onClick={() => setIsOpen(false)}>
               Admin
             </NavLink>
           )}
          <NavLink to="/contact" style={activeStyle} onClick={() => setIsOpen(false)}>
             Contact
          </NavLink>
          {user ? (
            <>
              <NavLink to="/profile" style={activeStyle} className="user-profile" onClick={() => setIsOpen(false)}>
                {user.name}
              </NavLink>
              <div className="cart-icon">
                <NavLink to="/cart" style={activeStyle} onClick={() => setIsOpen(false)}>
                  🛒 Cart ({getCartCount()})
                </NavLink>
              </div>
              <button onClick={() => { logout(); setIsOpen(false); }} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" style={activeStyle} onClick={() => setIsOpen(false)}>
              Login
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  )
}
 