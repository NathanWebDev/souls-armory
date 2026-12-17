import { formRules } from "@/app/components/form-rules"

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024

export const AVATAR_TYPES: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
}

export function getS3Config() {
    const { S3_STORAGE_S3_BUCKET_NAME: bucket, S3_STORAGE_AWS_REGION: region, S3_STORAGE_AWS_ROLE_ARN: roleArn } = process.env

    return { bucket, region, roleArn }
}

export function getAvatarPublicBase() {
    const { bucket, region } = getS3Config()

    return process.env.S3_PUBLIC_URL_BASE || `https://${bucket}.s3.${region}.amazonaws.com`
}

export function validateProfileUpdate(data: { name?: unknown; description?: unknown; image?: unknown }, userId?: string) {
    const { name, description, image } = data
    const { minLength, maxLength } = formRules.userNameRules
    const descriptionMax = formRules.descriptionRules.maxLength

    if (typeof name === "string") {
        if (name.length < minLength.minLengthValue) return minLength.errorMessage
        if (name.length > maxLength.maxLengthValue) return maxLength.errorMessage
    }

    if (typeof description === "string" && description.length > descriptionMax.maxLengthValue) {
        return descriptionMax.errorMessage
    }

    const ownFolder = userId ? `${getAvatarPublicBase()}/avatars/${userId}/` : null

    if (typeof image === "string" && image !== "" && !(ownFolder && image.startsWith(ownFolder))) {
        return "Profile picture must be uploaded through Souls Armory."
    }

    return null
}
