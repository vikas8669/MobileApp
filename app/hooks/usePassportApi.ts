import { useQuery, useMutation } from "@tanstack/react-query";
import { checkBackendHealth, uploadImageToBackend, removeBackgroundOnBackend } from "@/app/utils/api";

/**
 * Fast TanStack Query hook for backend health status
 */
export function useBackendHealth() {
  return useQuery({
    queryKey: ["backendHealth"],
    queryFn: checkBackendHealth,
    staleTime: 1000 * 10, // 10 seconds
    retry: false,
  });
}

/**
 * TanStack Mutation hook for uploading images
 */
export function useUploadImage() {
  return useMutation({
    mutationFn: (fileUri: string) => uploadImageToBackend(fileUri),
  });
}

/**
 * TanStack Mutation hook for AI background removal
 */
export function useRemoveBg() {
  return useMutation({
    mutationFn: (imageId: string) => removeBackgroundOnBackend(imageId),
  });
}
