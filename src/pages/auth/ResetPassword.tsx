import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Input from '../../components/common/form/Input';
import Button from '../../components/common/form/Button';
import { apiClient } from '../../api/apiClient';
import './styles/ForgotPassword.css';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get('token');

  const [form, setForm] = useState({
    password: '',
    password_confirmation: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({});
    setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.password) {
      newErrors.password = 'Password is required';
    } else if (form.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!form.password_confirmation) {
      newErrors.password_confirmation = 'Confirm password is required';
    } else if (form.password !== form.password_confirmation) {
      newErrors.password_confirmation = 'Passwords do not match';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient.post(
        import.meta.env.VITE_API_BASE_URL+'/account-recovery',
        {
          token,
          password: form.password,
          password_confirmation: form.password_confirmation
        }
      );

      if (response.status === 200) {
        setSuccess(true);

        // ✅ Redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      if (error.response?.status === 400 && error.response.data.errors) {
        const backendErrors = {};
        Object.keys(error.response.data.errors).forEach(key => {
          backendErrors[key] = error.response.data.errors[key][0];
        });
        setErrors(backendErrors);
      } else {
        setApiError('Invalid or expired reset link.');
      }
    } finally {
      setLoading(false);
    }
  };

  // ✅ Success View (same design style)
  if (success) {
    return (
      <div className="forgot-password-page">
        <div className="forgot-password-container">
          <div className="forgot-password-card">
            <div className="success-content">
              <h1 className="success-title">Password Updated 🎉</h1>
              <p className="success-message">
                Your password has been reset successfully.
              </p>
              <p className="success-submessage">
                Redirecting you to login...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ❌ No token case
  if (!token) {
    return (
      <div className="forgot-password-page">
        <div className="forgot-password-container">
          <div className="forgot-password-card">
            <div className="alert alert-error">
              Invalid or missing reset token.
            </div>
            <Link to="/login">Back to Login</Link>
          </div>
        </div>
      </div>
    );
  }

  // 🔐 Reset Form View
  return (
    <div className="forgot-password-page">
      <div className="forgot-password-container">
        <div className="forgot-password-card">
          <div className="forgot-password-header">
            <h1 className="forgot-password-title">Reset Password</h1>
            <p className="forgot-password-subtitle">
              Enter your new password below
            </p>
          </div>

          {apiError && (
            <div className="alert alert-error">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="forgot-password-form" noValidate>
            <Input
              label="New Password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              required
            />

            <Input
              label="Confirm Password"
              type="password"
              name="password_confirmation"
              value={form.password_confirmation}
              onChange={handleChange}
              error={errors.password_confirmation}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="large"
              fullWidth
              loading={loading}
            >
              Reset Password
            </Button>
          </form>

          <div className="forgot-password-footer">
            <Link to="/login" className="back-link">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
