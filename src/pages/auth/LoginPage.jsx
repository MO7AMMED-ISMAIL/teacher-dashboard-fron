// src/pages/auth/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Box, Button, Card, CardContent, CircularProgress,
    IconButton, InputAdornment, TextField, Typography, Alert,
} from '@mui/material';
import { Visibility, VisibilityOff, School } from '@mui/icons-material';
import { loginSchema } from '../../validation/authSchema';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../store';
import authApi from '../../api/services/authApi';

const LoginPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({ resolver: zodResolver(loginSchema) });

    const onSubmit = async (data) => {
        setLoading(true);
        setServerError('');
        try {
            const response = await authApi.dashboardLogin(data);
            const responseData = response.data;

            // Handle both wrapped { data: { user, session } } and flat { user, session } responses
            const payload = responseData?.data || responseData;
            const { user, session } = payload || {};

            const role = user?.user_metadata?.role || user?.role;
            const userData = {
                name: user?.user_metadata?.full_name || user?.full_name || user?.name || user?.email,
                email: user?.email,
                role: role,
                full_name: user?.user_metadata?.full_name || user?.full_name
            };

            // Use access_token (common in Supabase/OAuth) or accessToken (camelCase)
            const token = session?.access_token || session?.accessToken || payload?.token;

            dispatch(setCredentials({ user: userData, token }));

            if (role === 'admin') navigate('/admin', { replace: true });
            else if (role === 'teacher') navigate('/teacher', { replace: true });
            else navigate('/', { replace: true });

        } catch (err) {
            setServerError(
                err.response?.data?.message || 'فشل تسجيل الدخول. يرجى التحقق من بياناتك.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={(theme) => ({
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.secondary.dark} 100%)`,
                p: 2,
            })}
        >
            <Card sx={{ width: '100%', maxWidth: 440, overflow: 'visible' }}>
                {/* Logo badge */}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        mt: -4,
                        mb: 1,
                    }}
                >
                    <Box
                        sx={(theme) => ({
                            bgcolor: 'primary.main',
                            borderRadius: '50%',
                            width: 72,
                            height: 72,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: `0 4px 20px ${theme.palette.primary.main}66`,
                        })}
                    >
                        <School sx={{ color: 'primary.contrastText', fontSize: 38 }} />
                    </Box>
                </Box>

                <CardContent sx={{ px: 4, pb: 4 }}>
                    <Typography variant="h5" align="center" gutterBottom>
                        مرحباً بك مجدداً
                    </Typography>
                    <Typography variant="body2" align="center" color="text.secondary" mb={3}>
                        سجل الدخول إلى حسابك
                    </Typography>

                    {serverError && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {serverError}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                        <TextField
                            label="البريد الإلكتروني"
                            type="email"
                            {...register('email')}
                            error={Boolean(errors.email)}
                            helperText={errors.email?.message}
                            sx={{ mb: 2 }}
                            autoComplete="email"
                            autoFocus
                        />

                        <TextField
                            label="كلمة المرور"
                            type={showPassword ? 'text' : 'password'}
                            {...register('password')}
                            error={Boolean(errors.password)}
                            helperText={errors.password?.message}
                            sx={{ mb: 3 }}
                            autoComplete="current-password"
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => setShowPassword((v) => !v)}
                                            edge="end"
                                        >
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            size="large"
                            disabled={loading}
                            sx={{ py: 1.5 }}
                        >
                            {loading ? <CircularProgress size={24} color="inherit" /> : 'تسجيل الدخول'}
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default LoginPage;