import { useCallback, useState } from "react";

export class ApiError extends Error {
    constructor(
        message: string,
        public status: number
    ) {
        super(message);
    }
}

export function useApi() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const clearError = useCallback(() => setError(null), []);

    const execute = useCallback(
        async <T>(
            url: string,
            options?: RequestInit
        ): Promise<T> => {
            setLoading(true);
            setError(null);

            try {
                const response = await fetch(url, {
                    headers: {
                        Accept: "application/json",
                        ...(options?.headers ?? {}),
                    },
                    ...options,
                });

                const contentType = response.headers.get("content-type");

                let body: any = null;

                if (contentType?.includes("application/json")) {
                    body = await response.json();
                } else {
                    body = await response.text();
                }

                if (!response.ok) {
                    const message =
                        body?.message ??
                        body ??
                        `HTTP ${response.status}`;

                    throw new ApiError(message, response.status);
                }

                return body as T;
            } catch (err) {
                const message =
                    err instanceof Error
                        ? err.message
                        : "Unknown error";

                setError(message);

                throw err;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    return {
        loading,
        error,
        execute,
        clearError,
    };
}