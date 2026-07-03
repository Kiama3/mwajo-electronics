import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faCheckCircle, faArrowLeft, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [tokenValid, setTokenValid] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Verify token on load
  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setError('No reset token provided.');
      return;
    }

    const verifyToken = async () => {
      try {
        const response = await fetch(`/api/password/verify/${token}`);
        const data = await response.json();
        setTokenValid(data.valid);
        if (!data.valid) {
          setError(data.message || 'Invalid or expired token');
        }
      } catch (err) {
        setTokenValid(false);
        setError('Failed to verify token. Please try again.');
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/password/reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Invalid token state
  if (tokenValid === false) {
    return (
      <main className="container fade-up" style={{ 
        paddingTop: 60, 
        paddingBottom: 80, 
        display: 'flex', 
        justifyContent: 'center',
        minHeight: '80vh',
        alignItems: 'flex-start'
      }}>
        <div style={{ width: '100%', maxWidth: 460, marginTop: 20 }}>
          <div style={{ 
            background: '#fff', 
            border: '1px solid var(--border)', 
            borderRadius: 16, 
            padding: 40,
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: 'var(--danger)' }}>
              Invalid Reset Link
            </h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>
              {error || 'The password reset link is invalid or has expired.'}
            </p>
            <Link 
              to="/forgot-password" 
              className="btn btn-primary"
              style={{ display: 'inline-block' }}
            >
              Request New Link
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Loading token verification
  if (tokenValid === null) {
    return (
      <main className="container fade-up" style={{ 
        paddingTop: 60, 
        paddingBottom: 80, 
        display: 'flex', 
        justifyContent: 'center',
        minHeight: '80vh',
        alignItems: 'flex-start'
      }}>
        <div style={{ width: '100%', maxWidth: 460, marginTop: 20, textAlign: 'center' }}>
          <div style={{ 
            background: '#fff', 
            border: '1px solid var(--border)', 
            borderRadius: 16, 
            padding: 40
          }}>
            <div className="skeleton" style={{ height: 48, width: 48, margin: '0 auto 16px', borderRadius: '50%' }} />
            <div className="skeleton" style={{ height: 24, width: '60%', margin: '0 auto 12px' }} />
            <div className="skeleton" style={{ height: 16, width: '40%', margin: '0 auto' }} />
          </div>
        </div>
      </main>
    );
  }

  // Success state
  if (success) {
    return (
      <main className="container fade-up" style={{ 
        paddingTop: 60, 
        paddingBottom: 80, 
        display: 'flex', 
        justifyContent: 'center',
        minHeight: '80vh',
        alignItems: 'flex-start'
      }}>
        <div style={{ width: '100%', maxWidth: 460, marginTop: 20 }}>
          <div style={{ 
            background: '#fff', 
            border: '1px solid var(--border)', 
            borderRadius: 16, 
            padding: 40,
            textAlign: 'center'
          }}>
            <FontAwesomeIcon 
              icon={faCheckCircle} 
              style={{ fontSize: 48, color: '#18A558', marginBottom: 16 }} 
            />
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: 'var(--navy)' }}>
              Password Reset Successful!
            </h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>
              Your password has been reset. Redirecting to login...
            </p>
            <Link 
              to="/login" 
              className="btn btn-primary"
              style={{ display: 'inline-block' }}
            >
              Login Now
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Reset password form
  return (
    <main className="container fade-up" style={{ 
      paddingTop: 60, 
      paddingBottom: 80, 
      display: 'flex', 
      justifyContent: 'center',
      minHeight: '80vh',
      alignItems: 'flex-start'
    }}>
      <div style={{ width: '100%', maxWidth: 460, marginTop: 20 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: 28, 
            fontWeight: 800, 
            color: 'var(--navy)' 
          }}>
            Create <span style={{ color: 'var(--orange)' }}>New Password</span>
          </div>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 14 }}>
            Enter your new password below
          </p>
        </div>

        <div style={{ 
          background: '#fff', 
          border: '1px solid var(--border)', 
          borderRadius: 16, 
          padding: 32 
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <div style={{ position: 'relative' }}>
                <FontAwesomeIcon 
                  icon={faLock} 
                  style={{ 
                    position: 'absolute', 
                    left: 14, 
                    top: '50%', 
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    fontSize: 14
                  }} 
                />
                <input 
                  className="form-input" 
                  style={{ 
                    width: '100%', 
                    paddingLeft: 40,
                    paddingRight: 40,
                    border: error ? '2px solid var(--danger)' : '1.5px solid var(--border)'
                  }} 
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword} 
                  onChange={e => setNewPassword(e.target.value)} 
                  placeholder="At least 6 characters" 
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: 14
                  }}
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <FontAwesomeIcon 
                  icon={faLock} 
                  style={{ 
                    position: 'absolute', 
                    left: 14, 
                    top: '50%', 
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    fontSize: 14
                  }} 
                />
                <input 
                  className="form-input" 
                  style={{ 
                    width: '100%', 
                    paddingLeft: 40,
                    paddingRight: 40,
                    border: error ? '2px solid var(--danger)' : '1.5px solid var(--border)'
                  }} 
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)} 
                  placeholder="Confirm your new password" 
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: 14
                  }}
                >
                  <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                </button>
              </div>
            </div>

            {error && (
              <div style={{ 
                background: '#FFF5F5', 
                border: '1px solid #FEB2B2', 
                borderRadius: 6, 
                padding: '10px 14px', 
                fontSize: 13,
                color: 'var(--danger)'
              }}>
                {error}
              </div>
            )}

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ 
                width: '100%', 
                fontSize: 15, 
                padding: 14
              }} 
              disabled={loading}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>

            <Link 
              to="/login" 
              style={{ 
                textAlign: 'center', 
                fontSize: 14, 
                color: 'var(--text-muted)',
                textDecoration: 'none'
              }}
            >
              <FontAwesomeIcon icon={faArrowLeft} style={{ marginRight: 8 }} />
              Back to Login
            </Link>
          </form>
        </div>
      </div>
    </main>
  );
}