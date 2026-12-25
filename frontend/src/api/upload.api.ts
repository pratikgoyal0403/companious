import { api } from "./axios";

export const ALLOWED_UPLOAD_EXTENSIONS = [".md", ".pdf"] as const;

export const isAllowedUploadFile = (file: File): boolean => {
  const lowerName = file.name.toLowerCase();
  return ALLOWED_UPLOAD_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
};

export interface UploadFileParams {
  file: File;
  onProgress?: (percent: number) => void;
}

export const uploadFile = async ({
  file,
  onProgress,
}: UploadFileParams): Promise<unknown> => {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await api.post("/upload-file", formData, {
    headers: {
      "Content-Type": undefined,
    },
    onUploadProgress: (event) => {
      if (!onProgress || !event.total) return;
      const percent = Math.round((event.loaded * 100) / event.total);
      onProgress(percent);
    },
  });

  return data;
};
