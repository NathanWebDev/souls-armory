import { APIError } from "better-auth/api"

import { validateProfileUpdate } from "@/lib/avatar"

interface HookContext {
    path?: string
    context?: { session?: { user: { id: string } } | null }
}

export async function checkProfileUpdate<T extends Record<string, unknown>>(
    user: T,
    context?: HookContext | null
) {
    const path = context?.path

    if (path === "/update-user" || path === "/sign-up/email") {
        const userId = path === "/update-user" ? context?.context?.session?.user.id : undefined
        const message = validateProfileUpdate(user, userId)

        if (message) {
            throw new APIError("BAD_REQUEST", { message })
        }
    }

    return { data: user }
}
