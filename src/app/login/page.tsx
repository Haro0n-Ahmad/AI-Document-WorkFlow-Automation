'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/components/providers/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LoginFormData {
    name: string;
    email: string;
    age: number;
    password: string;
}

export default function LoginPage() {
    const [signUpError, setSignUpError] = useState('');
    const [signInError, setSignInError] = useState('');
    const [loading, setLoading] = useState(false);
    const { signUp, signIn } = useAuth();

    const {
        register: registerSignUp,
        handleSubmit: handleSubmitSignUp,
        formState: { errors: errorsSignUp },
    } = useForm<LoginFormData>();

    const {
        register: registerSignIn,
        handleSubmit: handleSubmitSignIn,
        formState: { errors: errorsSignIn },
    } = useForm<Omit<LoginFormData, 'name' | 'age'>>();

    const onSignUp = async (data: LoginFormData) => {
        setSignUpError('');
        setLoading(true);

        try {
            const { error: signUpErrorResponse } = await signUp(
                data.email,
                data.password,
                data.name,
                data.age
            );
            if (signUpErrorResponse) {
                setSignUpError(signUpErrorResponse.message || 'Failed to sign up');
            }
        } catch (err) {
            setSignUpError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    const onSignIn = async (data: Omit<LoginFormData, 'name' | 'age'>) => {
        setSignInError('');
        setLoading(true);

        try {
            const { error: signInErrorResponse } = await signIn(data.email, data.password);
            if (signInErrorResponse) {
                setSignInError(signInErrorResponse.message || 'Failed to sign in');
            }
        } catch (err) {
            setSignInError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 relative overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500 rounded-full filter blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl"></div>
                </div>

                {/* Content */}
                <div className="relative z-10 flex flex-col justify-between p-16 text-white w-full">
                    {/* Logo/Brand */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-wide">AI DOC FLOW.</h1>
                    </div>

                    {/* Main Message */}
                    <div className="space-y-6">
                        <h2 className="text-6xl font-bold italic leading-tight">
                            Login page
                        </h2>
                        <p className="text-2xl text-gray-300 font-light">
                            Start your document automation
                            <br />
                            journey now with us
                        </p>
                    </div>

                    {/* Footer */}
                    <div className="text-sm text-gray-400">
                        <p>© 2026 AI Document Workflow Automation</p>
                    </div>
                </div>
            </div>

            {/* Right Side - Forms */}
            <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 p-8">
                <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Sign Up Card */}
                    <Card className="bg-white shadow-lg border-0 rounded-2xl">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-xl font-semibold text-gray-800">
                                Create an account
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmitSignUp(onSignUp)} className="space-y-4">
                                {/* Name */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="signup-name" className="text-xs font-medium text-gray-600">
                                        Full Name
                                    </Label>
                                    <Input
                                        id="signup-name"
                                        type="text"
                                        placeholder="John Doe"
                                        className="h-10 text-sm border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                        {...registerSignUp('name', { required: 'Name is required' })}
                                    />
                                    {errorsSignUp.name && (
                                        <p className="text-xs text-red-600">{errorsSignUp.name.message}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="signup-email" className="text-xs font-medium text-gray-600">
                                        Email
                                    </Label>
                                    <Input
                                        id="signup-email"
                                        type="email"
                                        placeholder="loverman@gmail.com"
                                        className="h-10 text-sm border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                        {...registerSignUp('email', {
                                            required: 'Email is required',
                                            pattern: {
                                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                                message: 'Invalid email address',
                                            },
                                        })}
                                    />
                                    {errorsSignUp.email && (
                                        <p className="text-xs text-red-600">{errorsSignUp.email.message}</p>
                                    )}
                                </div>

                                {/* Age */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="signup-age" className="text-xs font-medium text-gray-600">
                                        Age
                                    </Label>
                                    <Input
                                        id="signup-age"
                                        type="number"
                                        placeholder="25"
                                        className="h-10 text-sm border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                        {...registerSignUp('age', {
                                            required: 'Age is required',
                                            min: { value: 1, message: 'Age must be at least 1' },
                                            max: { value: 150, message: 'Age must be less than 150' },
                                            valueAsNumber: true,
                                        })}
                                    />
                                    {errorsSignUp.age && (
                                        <p className="text-xs text-red-600">{errorsSignUp.age.message}</p>
                                    )}
                                </div>

                                {/* Password */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="signup-password" className="text-xs font-medium text-gray-600">
                                        Password
                                    </Label>
                                    <Input
                                        id="signup-password"
                                        type="password"
                                        placeholder="Enter your password"
                                        className="h-10 text-sm border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                        {...registerSignUp('password', {
                                            required: 'Password is required',
                                            minLength: {
                                                value: 6,
                                                message: 'Password must be at least 6 characters',
                                            },
                                        })}
                                    />
                                    {errorsSignUp.password && (
                                        <p className="text-xs text-red-600">{errorsSignUp.password.message}</p>
                                    )}
                                </div>

                                {/* Error Message */}
                                {signUpError && (
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <p className="text-xs text-red-700">{signUpError}</p>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors"
                                >
                                    {loading ? 'Creating...' : 'Create account'}
                                </Button>

                                {/* Google Sign In - Placeholder */}
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled
                                    className="w-full h-10 border-gray-300 text-gray-700 font-medium text-sm rounded-lg"
                                >
                                    <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    Continue with Google
                                </Button>

                                {/* Toggle */}
                                <p className="text-xs text-center text-gray-600">
                                    Already have an account?{' '}
                                    <button
                                        type="button"
                                        className="text-blue-600 hover:underline font-medium"
                                        onClick={() => document.getElementById('signin-email')?.focus()}
                                    >
                                        Log in
                                    </button>
                                </p>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Sign In Card */}
                    <Card className="bg-white shadow-lg border-0 rounded-2xl">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-xl font-semibold text-gray-800">
                                Login to your account
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmitSignIn(onSignIn)} className="space-y-4">
                                {/* Email */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="signin-email" className="text-xs font-medium text-gray-600">
                                        Email
                                    </Label>
                                    <Input
                                        id="signin-email"
                                        type="email"
                                        placeholder="loverman@gmail.com"
                                        className="h-10 text-sm border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                        {...registerSignIn('email', {
                                            required: 'Email is required',
                                            pattern: {
                                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                                message: 'Invalid email address',
                                            },
                                        })}
                                    />
                                    {errorsSignIn.email && (
                                        <p className="text-xs text-red-600">{errorsSignIn.email.message}</p>
                                    )}
                                </div>

                                {/* Password */}
                                <div className="space-y-1.5">
                                    <div className="flex justify-between items-center">
                                        <Label htmlFor="signin-password" className="text-xs font-medium text-gray-600">
                                            Password
                                        </Label>
                                        <button
                                            type="button"
                                            className="text-xs text-blue-600 hover:underline"
                                        >
                                            Forgot?
                                        </button>
                                    </div>
                                    <Input
                                        id="signin-password"
                                        type="password"
                                        placeholder="Enter your password"
                                        className="h-10 text-sm border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                        {...registerSignIn('password', {
                                            required: 'Password is required',
                                            minLength: {
                                                value: 6,
                                                message: 'Password must be at least 6 characters',
                                            },
                                        })}
                                    />
                                    {errorsSignIn.password && (
                                        <p className="text-xs text-red-600">{errorsSignIn.password.message}</p>
                                    )}
                                </div>

                                {/* Error Message */}
                                {signInError && (
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <p className="text-xs text-red-700">{signInError}</p>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors"
                                >
                                    {loading ? 'Signing in...' : 'Login now'}
                                </Button>

                                {/* Toggle */}
                                <p className="text-xs text-center text-gray-600">
                                    Don't have an account?{' '}
                                    <button
                                        type="button"
                                        className="text-blue-600 hover:underline font-medium"
                                        onClick={() => document.getElementById('signup-name')?.focus()}
                                    >
                                        Sign up
                                    </button>
                                </p>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Mobile Header - Shows on small screens */}
            <div className="lg:hidden fixed top-0 left-0 right-0 bg-slate-900 text-white p-4 z-50">
                <h1 className="text-xl font-bold">AI DOC FLOW.</h1>
            </div>
        </div>
    );
}
