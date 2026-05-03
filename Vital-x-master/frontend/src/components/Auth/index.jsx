import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

const Auth = ({ onLogin }) => {
    const [view, setView] = useState('login'); // login, signup
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleLogin = (e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const email = formData.get('email');
        const name = formData.get('name') || email.split('@')[0];
        
        setLoading(true);
        setError(null);
        // Simulate local login
        setTimeout(() => {
            onLogin({ email, name });
            setLoading(false);
        }, 1000);
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const decoded = jwtDecode(credentialResponse.credential);
            console.log('Google login success:', decoded);
            
            // Sync with backend
            try {
                await fetch('http://localhost:3001/api/auth/google', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-user-email': decoded.email
                    },
                    body: JSON.stringify({
                        name: decoded.name,
                        picture: decoded.picture
                    })
                });
            } catch (syncErr) {
                console.error('Failed to sync google profile', syncErr);
            }

            onLogin({
                email: decoded.email,
                name: decoded.name,
                picture: decoded.picture,
                googleId: decoded.sub
            });
        } catch (err) {
            console.error('Google decode error:', err);
            setError('Failed to process Google login.');
        }
    };

    const handleGoogleError = () => {
        console.error('Google login failed');
        setError('Google Login failed. Please try again.');
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-bg-blobs">
                <div className="blob blob-1"></div>
                <div className="blob blob-2"></div>
                <div className="blob blob-3"></div>
            </div>

            <AnimatePresence mode="wait">
                {view === 'login' && (
                    <motion.div 
                        key="login"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="auth-card"
                    >
                        <h1>Welcome Back</h1>
                        <p className="text-secondary">Please sign in to continue</p>
                        
                        {error && <div className="error-message" style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}

                        <form className="auth-form" onSubmit={handleLogin}>
                            <div className="form-group" style={{ textAlign: 'left', marginTop: '1.5rem' }}>
                                <input type="email" name="email" placeholder="Email Address" className="glass-input" required />
                            </div>
                            <div className="form-group" style={{ textAlign: 'left', marginTop: '1rem' }}>
                                <input type="password" name="password" placeholder="Password" className="glass-input" required />
                            </div>
                            <button type="submit" className="btn-primary glass-button glow-button" style={{ width: '100%', marginTop: '1.5rem' }}>
                                {loading ? 'Signing In...' : 'Sign In'}
                            </button>
                        </form>

                        <div className="auth-divider" style={{ margin: '1.5rem 0' }}>
                            <span>OR</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={handleGoogleError}
                                theme="filled_blue"
                                shape="pill"
                                text="signin_with"
                                width="100%"
                            />
                        </div>

                        <p style={{ marginTop: '1.5rem' }}>
                            Don't have an account? <button className="btn-text" onClick={() => setView('signup')}>Sign Up</button>
                        </p>
                    </motion.div>
                )}

                {view === 'signup' && (
                    <motion.div 
                        key="signup"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="auth-card"
                    >
                        <h1>Create Account</h1>
                        <p className="text-secondary">Join ProBudget today</p>
                        
                        <form className="auth-form" onSubmit={handleLogin}>
                             <div className="form-group" style={{ textAlign: 'left', marginTop: '1.5rem' }}>
                                <input type="text" name="name" placeholder="Full Name" className="glass-input" required />
                            </div>
                            <div className="form-group" style={{ textAlign: 'left', marginTop: '1rem' }}>
                                <input type="email" name="email" placeholder="Email Address" className="glass-input" required />
                            </div>
                            <div className="form-group" style={{ textAlign: 'left', marginTop: '1rem' }}>
                                <input type="password" name="password" placeholder="Password" className="glass-input" required />
                            </div>
                            <button type="submit" className="btn-primary glass-button glow-button" style={{ width: '100%', marginTop: '1.5rem' }}>
                                Create Account
                            </button>
                        </form>

                        <div className="auth-divider" style={{ margin: '1.5rem 0' }}>
                            <span>OR</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={handleGoogleError}
                                theme="filled_blue"
                                shape="pill"
                                text="signup_with"
                            />
                        </div>

                        <p style={{ marginTop: '1.5rem' }}>
                            Already have an account? <button className="btn-text" onClick={() => setView('login')}>Sign In</button>
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Auth;
