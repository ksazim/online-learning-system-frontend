import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

export default function EmailVerification() {
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const { token } = useParams();

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('error');
        setMessage('No verification token provided');
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/email-verification/${token}`,
          {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
          }
        );

        const data = await response.json();

        console.log(data.status)
        if (data.status === 200) {
          setStatus('success');
          setMessage(data.message || 'Verification Was Successful!');
        } else {
          setStatus('error');
          setMessage(data.message || 'Verification Was Unsuccessful!');
        }
      } catch (error) {
        setStatus('error');
        setMessage('An error occurred during verification. Please try again.');
      }
    };

    verifyEmail();
  }, [token]);

  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    },
    card: {
      width: '100%',
      maxWidth: '450px',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
      overflow: 'hidden'
    },
    header: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 30px',
      textAlign: 'center'
    },
    iconWrapper: {
      width: '64px',
      height: '64px',
      backgroundColor: '#ffffff',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px'
    },
    headerTitle: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#ffffff',
      margin: 0
    },
    content: {
      padding: '40px 30px',
      textAlign: 'center'
    },
    iconCircle: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 24px'
    },
    successCircle: {
      backgroundColor: '#d1fae5'
    },
    errorCircle: {
      backgroundColor: '#fee2e2'
    },
    title: {
      fontSize: '22px',
      fontWeight: '600',
      color: '#1f2937',
      margin: '0 0 12px 0'
    },
    description: {
      fontSize: '15px',
      color: '#6b7280',
      lineHeight: '1.6',
      margin: '0 0 30px 0'
    },
    button: {
      width: '100%',
      padding: '14px 24px',
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      textDecoration: 'none',
      display: 'inline-block',
      boxSizing: 'border-box',
      transition: 'all 0.2s ease'
    },
    primaryButton: {
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      marginBottom: '12px'
    },
    secondaryButton: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      marginBottom: '12px'
    },
    linkButton: {
      background: 'transparent',
      color: '#667eea',
      fontWeight: '500',
      padding: '10px'
    },
    spinner: {
      width: '48px',
      height: '48px',
      border: '4px solid #e5e7eb',
      borderTop: '4px solid #667eea',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      margin: '0 auto 24px'
    },
    checkIcon: {
      width: '48px',
      height: '48px',
      color: '#10b981'
    },
    errorIcon: {
      width: '48px',
      height: '48px',
      color: '#ef4444'
    },
    mailIcon: {
      width: '32px',
      height: '32px',
      color: '#667eea'
    }
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          .btn-hover:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
          }
          .link-hover:hover {
            opacity: 0.8;
          }
        `}
      </style>
      
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.iconWrapper}>
            <svg style={styles.mailIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 style={styles.headerTitle}>Email Verification</h1>
        </div>

        <div style={styles.content}>
          {status === 'loading' && (
            <div>
              <div style={styles.spinner}></div>
              <h2 style={styles.title}>Verifying Your Email</h2>
              <p style={styles.description}>
                Please wait while we verify your email address...
              </p>
            </div>
          )}

          {status === 'success' && (
            <div>
              <div style={{...styles.iconCircle, ...styles.successCircle}}>
                <svg style={styles.checkIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 style={styles.title}>Email Verified Successfully!</h2>
              <p style={styles.description}>{message}</p>
              <a 
                href="/login" 
                className="btn-hover"
                style={{...styles.button, ...styles.primaryButton}}
              >
                Continue to Login
              </a>
            </div>
          )}

          {status === 'error' && (
            <div>
              <div style={{...styles.iconCircle, ...styles.errorCircle}}>
                <svg style={styles.errorIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 style={styles.title}>Verification Failed</h2>
              <p style={styles.description}>
                {message === 'Verification Was Unsuccessful !' || message.includes('404')
                  ? 'This verification link is invalid or has expired.'
                  : message}
              </p>
              <a 
                href="/resend-verification" 
                className="btn-hover"
                style={{...styles.button, ...styles.secondaryButton}}
              >
                Resend Verification Email
              </a>
              <a 
                href="/support" 
                className="link-hover"
                style={{...styles.button, ...styles.linkButton}}
              >
                Contact Support
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}