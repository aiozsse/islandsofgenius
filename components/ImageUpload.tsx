import { upload } from "@vercel/blob/client";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

interface DropzoneProps {
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  label: string;
  value?: string;
  disabled?: boolean;
}

const ImageUpload: React.FC<DropzoneProps> = ({
  onChange,
  onUploadingChange,
  label,
  value,
  disabled,
}) => {
  const [preview, setPreview] = useState(value || "");
  const [isUploading, setIsUploading] = useState(false);

  const handleDrop = useCallback(
    async (files: File[]) => {
      const file = files[0];

      if (!file) {
        return;
      }

      const localPreview = URL.createObjectURL(file);

      // Immediately show the newly selected image.
      setPreview(localPreview);
      setIsUploading(true);
      onUploadingChange?.(true);

      try {
        const blob = await upload(file.name, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          multipart: true,
        });

        // Replace the temporary preview with the permanent Blob URL.
        setPreview(blob.url);
        onChange(blob.url);
      } catch (error) {
        console.error("Image upload failed:", error);

        // Restore the previously saved image if the upload fails.
        setPreview(value || "");
      } finally {
        setIsUploading(false);
        onUploadingChange?.(false);

        setTimeout(() => {
          URL.revokeObjectURL(localPreview);
        }, 1000);
      }
    },
    [onChange, onUploadingChange, value]
  );

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    onDrop: handleDrop,
    disabled: disabled || isUploading,
    accept: {
      "image/jpeg": [],
      "image/png": [],
    },
  });

  return (
    <div
      {...getRootProps({
        className:
          "w-full p-4 text-white text-center border-2 border-dotted rounded-md border-neutral-700",
      })}
    >
      <input {...getInputProps()} />

      {preview ? (
        <div className="flex items-center justify-center">
          <img
            src={preview}
            height="100"
            width="100"
            alt="Uploaded image"
          />
        </div>
      ) : (
        <p className="text-black">
          {isUploading ? "Uploading..." : label}
        </p>
      )}
    </div>
  );
};

export default ImageUpload;

/*import Image from "next/image";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

interface DropzoneProps {
  onChange: (base64: string) => void;
  label: string;
  value?: string;
  disabled?: boolean;
}

const ImageUpload: React.FC<DropzoneProps> = ({ onChange, label, value, disabled }) => {
  const [base64, setBase64] = useState(value);

  const handleChange = useCallback((base64: string) => {
    onChange(base64);
  }, [onChange]);

  const handleDrop = useCallback((files: any) => {
      const file = files[0]
      const reader = new FileReader();
      reader.onload = (event: any) => {
        setBase64(event.target.result);
        handleChange(event.target.result);
      };
      reader.readAsDataURL(file);
  }, [handleChange])

  const { getRootProps, getInputProps } = useDropzone({ 
    maxFiles: 1, 
    onDrop: handleDrop, 
    disabled,
    accept: {
      'image/jpeg': [],
      'image/png': [],
    } 
  });

  return ( 
    <div {...getRootProps({className: 'w-full p-4 text-white text-center border-2 border-dotted rounded-md border-neutral-700'})}>
      <input {...getInputProps()} />
      {base64 ? (
        <div className="flex items-center justify-center">
          <Image
            src={base64}
            height="100"
            width="100"
            alt="Uploaded image"
          />
        </div>
      ) : (
        <p className="text-black">{label}</p>
      )}
    </div>
   );
}
 
export default ImageUpload;*/