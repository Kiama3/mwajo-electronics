import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faArrowLeft, faCheckCircle } from '@fortawesome/free-solid-svg-icons';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setSuccess(false);

    try {
      const response = await fetch('/api/password/forgot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setMessage(data.message || 'Password reset link sent to your email!');
        setEmail('');
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container fade-up" style={{ 
      paddingTop: 60, 
      paddingBottom: 80, 
      display: 'flex', 
      justifyContent: 'center',
      minHeight: '80vh',
      alignItems: 'flex-start'
    }}>
      <div style={{ 
        width: '100%', 
        maxWidth: 460,
        marginTop: 20
      }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: 28, 
            fontWeight: 800, 
            color: 'var(--navy)' 
          }}>
            Forgot <span style={{ color: 'var(--orange)' }}>Password</span>
          </div>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 14 }}>
            Enter your email address and we'll send you a reset link
          </p>
        </div>

        <div style={{ 
          background: '#fff', 
          border: '1px solid var(--border)', 
          borderRadius: 16, 
          padding: 32 
        }}>
          {success ? (
            <div style={{ textAlign: 'center' }}>
              <FontAwesomeIcon 
                icon={faCheckCircle} 
                style={{ fontSize: 48, color: '#18A558', marginBottom: 16 }} 
              />
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: 'var(--navy)' }}>
                Check Your Email
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>
                {message}
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Didn't receive the email? Check your spam folder or 
                <button 
                  onClick={() => setSuccess(false)}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: 'var(--orange)', 
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '0 4px'
                  }}
                >
                  try again
                </button>
              </p>
              <Link 
                to="/login" 
                style={{ 
                  display: 'inline-block', 
                  marginTop: 20,
                  color: 'var(--orange)',
                  fontWeight: 600,
                  textDecoration: 'none'
                }}
              >
                <FontAwesomeIcon icon={faArrowLeft} style={{ marginRight: 8 }} />
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon 
                    icon={faEnvelope} 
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
                      border: error ? '2px solid var(--danger)' : '1.5px solid var(--border)'
                    }} 
                    type="email" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    placeholder="you@example.com" 
                    required 
                  />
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
                  padding: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8
                }} 
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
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
          )}
        </div>

        {/* Help Section */}
        <div style={{ 
          textAlign: 'center', 
          marginTop: 24,
          fontSize: 13,
          color: 'var(--text-muted)'
        }}>
          <p>
            Need help? Contact us at{' '}
            <a href="tel:0800724724" style={{ color: 'var(--orange)', textDecoration: 'none' }}>
              0800 724 724
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}