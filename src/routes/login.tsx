import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"

import { Input } from "@/components/ui/input"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router"
import { useAuthClient } from "@/lib/auth-client.client"
import { useState, useEffect } from "react"
import { getCurrentUser } from "@/lib/auth-helpers"


const loginSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
})

type LoginFormData = z.infer<typeof loginSchema>

export const Route = createFileRoute('/login')({
    component: LoginComponent,
    beforeLoad: async (ctx) => {
        try {
            // console.log('CTX', ctx);
            const user = await getCurrentUser();
            if (user.id) {
                throw redirect({ to: '/dashboard' });
            }
        } catch (error) {
            console.log(error)
            // User is not logged in, proceed to login page
        }

    }
})

function LoginComponent() {
    const [isLoading, setIsLoading] = useState(false);
    const [loginError, setLoginError] = useState<string | null>(null);
    const navigation = useNavigate();
    const authClient = useAuthClient();

    const form = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    const onSubmit = async (data: LoginFormData) => {
        try {
            await authClient.signIn.email({
                email: data.email,
                password: data.password
            }, {
                onRequest: () => {
                    console.log('Signing in...');
                    setIsLoading(true)
                },
                onSuccess: () => {
                    console.log('Sign in successful!');
                    setIsLoading(false)
                    navigation({ to: '/dashboard' })
                },
                onError: (ctx) => {
                    setIsLoading(false)
                    setLoginError(ctx.error.message)
                },
            });
        } catch (error) {
            console.error("Login failed:", error);
            setLoginError("Login failed. Please try again.");
            setIsLoading(false);
        }

    }



    return (
        <div className="flex min-h-screen items-center justify-center">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Login</CardTitle>
                    <CardDescription>
                        Enter your credentials to access your account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="email"
                                                placeholder="Enter your email"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder="Enter your password"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full">
                                {isLoading ? 'Logging in...' : 'Login'}
                            </Button>
                        </form>
                    </Form>
                    {loginError && <p className="text-red-500 mt-4">{loginError}</p>}
                    <div className="mt-4">
                        <Link to="/signup" className="text-blue-500 text-sm hover:underline">
                            Don't have an account? Sign up
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}