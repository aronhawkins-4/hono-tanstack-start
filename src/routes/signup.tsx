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

import { useState } from "react"
import { getCurrentUser } from "@/lib/auth-helpers"
import { useAuthClient } from "@/lib/auth-client.client"

const signupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 8 characters"),
    passwordConfirm: z.string().min(6, "Password must be at least 8 characters"),
})

type SignupFormData = z.infer<typeof signupSchema>

export const Route = createFileRoute('/signup')({
    component: SignupComponent,
    beforeLoad: async () => {
        try {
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

function SignupComponent() {
    const [isLoading, setIsLoading] = useState(false);
    const [signupError, setSignupError] = useState<string | null>(null);
    const navigation = useNavigate();
    const authClient = useAuthClient();

    const form = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            passwordConfirm: ""
        },
    })

    const onSubmit = async (data: SignupFormData) => {
        if (data.password !== data.passwordConfirm) {
            form.setError("passwordConfirm", { message: "Passwords do not match" });
            return;
        }
        try {
            await authClient.signUp.email({
                name: form.getValues("name"),
                email: form.getValues("email"),
                password: form.getValues("password"),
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
                    setSignupError(ctx.error.message)
                },
            });
        } catch (error) {
            console.error("Signup failed:", error);
            setSignupError("Signup failed. Please try again.");
            setIsLoading(false);
        }

    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Signup</CardTitle>
                    <CardDescription>
                        Enter credentials to create an account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="text"
                                                placeholder="Enter your name"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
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
                            <FormField
                                control={form.control}
                                name="passwordConfirm"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Confirm Password</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder="Confirm your password"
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
                    {signupError && <p className="text-destructive-foreground mt-4">{signupError}</p>}
                    <div className="mt-4">
                        <Link to="/login" className="text-blue-500 text-sm hover:underline">
                            Already have an account? Log in
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}