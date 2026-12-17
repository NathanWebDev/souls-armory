import { Suspense } from "react";

import { ResetPasswordForm } from "@/shad-components/reset-password-form";

export default function ResetPasswordPage() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm md:max-w-3xl">
                <Suspense>
                    <ResetPasswordForm />
                </Suspense>
            </div>
        </div>
    )
}