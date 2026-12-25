import { useMutation } from "@tanstack/react-query";
import { uploadFile, type UploadFileParams } from "../api/upload.api";

export function useUploadFileMutation() {
  return useMutation<unknown, unknown, UploadFileParams>({
    mutationKey: ["files", "upload"],
    mutationFn: uploadFile,
  });
}
