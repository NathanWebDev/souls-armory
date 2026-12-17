import Link from "next/link"

import { Button } from "@/shad-components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shad-components/ui/card"

const messages: Record<string, { title: string; description: string }> = {
  account_not_linked: {
    title: "This email is already registered",
    description:
      "An account with this email already exists but its email address was never verified. Log in with your password, or use the verification link we emailed when you signed up.",
  },
  access_denied: {
    title: "Sign in cancelled",
    description: "The sign in was cancelled before it finished. You can try again whenever you are ready.",
  },
}

const fallback = {
  title: "Something went wrong",
  description: "We could not sign you in. Please try again, or log in with your email and password.",
}

export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  const { error } = await searchParams
  const code = (Array.isArray(error) ? error[0] : error)?.toLowerCase() ?? ""
  const { title, description } = Object.hasOwn(messages, code) ? messages[code] : fallback

  return (
    <div className="flex w-full min-h-svh flex-col items-center justify-center p-6 md:p-10">
      <Card className="w-full max-w-sm md:max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button asChild>
            <Link href="/user/login">Back to log in</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/home">Go to home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
