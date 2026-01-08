import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import toast from 'react-hot-toast';
import '../styles/Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useCart();
  const [isLogin, setIsLogin] = useState(true);
  const [showOtp, setShowOtp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    otp: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (showOtp) {
      if (!formData.otp) {
        newErrors.otp = 'OTP is required';
      } else if (formData.otp.length !== 6) {
        newErrors.otp = 'OTP must be 6 digits';
      }
    } else {
      if (!formData.email) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Email is invalid';
      }
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
      if (!isLogin) {
        if (!formData.name) {
          newErrors.name = 'Name is required';
        }
        if (!formData.confirmPassword) {
          newErrors.confirmPassword = 'Confirm password is required';
        } else if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      try {
        if (showOtp) {
          // Verify OTP
          const payload = {
            email: formData.email,
            otp: formData.otp,
            name: formData.name,
            password: formData.password
          };

          const response = await fetch('/api/verify-otp', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          });

          const data = await response.json();

          if (response.ok) {
            toast.success('Account created successfully! You can now login.');
            setShowOtp(false);
            setIsLogin(true);
            setFormData({
              email: '',
              password: '',
              confirmPassword: '',
              name: '',
              otp: ''
            });
          } else {
            toast.error(data.error || 'OTP verification failed');
          }
        } else if (isLogin) {
          // Login
          const payload = { email: formData.email, password: formData.password };

          const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          });

          const data = await response.json();

          if (response.ok) {
            login(data.user);
            toast.success('Login successful!');
            navigate('/');
          } else {
            toast.error(data.error || 'Login failed');
          }
        } else {
          // Register - send OTP
          const payload = { name: formData.name, email: formData.email, password: formData.password };

          const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          });

          const data = await response.json();

          if (response.ok) {
            toast.success('OTP sent to your email!');
            setShowOtp(true);
          } else {
            toast.error(data.error || 'Registration failed');
          }
        }
      } catch (error) {
        console.error('Error:', error);
        toast.error('Network error. Please try again.');
      }
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setShowOtp(false);
    setErrors({});
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      name: '',
      otp: ''
    });
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h2>{showOtp ? 'Verify OTP' : isLogin ? 'Sign in' : 'Create your account'}</h2>
          <p>{showOtp ? 'Enter the OTP sent to your email' : 'Use your account'}</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          {showOtp ? (
            <div className="form-group">
              <label htmlFor="otp">OTP</label>
              <input
                type="text"
                id="otp"
                name="otp"
                value={formData.otp}
                onChange={handleChange}
                className={errors.otp ? 'error' : ''}
                placeholder="Enter 6-digit OTP"
                maxLength="6"
              />
              {errors.otp && <span className="error-message">{errors.otp}</span>}
            </div>
          ) : (
            <>
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="name">First and last name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={errors.name ? 'error' : ''}
                    placeholder=""
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>
              )}
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? 'error' : ''}
                  placeholder=""
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={errors.password ? 'error' : ''}
                  placeholder=""
                />
                {errors.password && <span className="error-message">{errors.password}</span>}
              </div>
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={errors.confirmPassword ? 'error' : ''}
                    placeholder=""
                  />
                  {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                </div>
              )}
            </>
          )}
          <button type="submit" className="login-btn">
            {showOtp ? 'Verify OTP' : isLogin ? 'Next' : 'Send OTP'}
          </button>
        </form>
        {isLogin && (
          <div className="forgot-password">
            <a href="#">Forgot password?</a>
          </div>
        )}
        {!showOtp && (
          <div className="login-footer">
            <p>
              {isLogin ? "No account?" : 'Have an account?'}
              <button type="button" onClick={toggleMode} className="toggle-btn">
                {isLogin ? 'Create one' : 'Sign in'}
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;