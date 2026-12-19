'use client';

import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type HTMLAttributes,
  type Ref,
} from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { FileIcon, TrashIcon, UploadIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  files?: File[];
  defaultFiles?: File[];
  onFilesChange?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeBytes?: number;
  variant?: 'dropzone' | 'compact';
  disabled?: boolean;
  loading?: boolean;
  invalid?: boolean;
  ref?: Ref<HTMLDivElement>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUpload({
  files,
  defaultFiles = [],
  onFilesChange,
  accept,
  multiple = true,
  maxFiles = 5,
  maxSizeBytes = 10 * 1024 * 1024,
  variant = 'dropzone',
  disabled,
  loading = false,
  invalid,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
  ref,
  ...rest
}: FileUploadProps) {
  const field = useFormFieldContext();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fileList, setFileList] = useControllableState<File[]>({
    prop: files,
    defaultProp: defaultFiles,
    onChange: onFilesChange,
  });

  const isDisabled = Boolean(disabled ?? field?.disabled ?? loading);
  const isInvalid = Boolean(invalid ?? field?.invalid ?? validationError);
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  const ingestFiles = (incoming: FileList | File[] | null) => {
    if (!incoming || isDisabled) return;
    const arr = Array.from(incoming);
    const valid: File[] = [];
    for (const file of arr) {
      if (file.size > maxSizeBytes) {
        setValidationError(`"${file.name}" exceeds ${formatBytes(maxSizeBytes)} limit.`);
        return;
      }
      valid.push(file);
    }
    setValidationError(null);
    const combined = multiple ? [...fileList, ...valid].slice(0, maxFiles) : valid.slice(0, 1);
    setFileList(combined);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    ingestFiles(event.target.files);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    ingestFiles(event.dataTransfer.files);
  };

  return (
    <div ref={ref} className={cx('ts-file-upload', className)} {...rest}>
      <input
        ref={inputRef}
        id={id ?? field?.id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={isDisabled}
        aria-label={ariaLabel ?? (multiple ? 'Upload files' : 'Upload file')}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        className="ts-sr-only"
        onChange={handleInputChange}
      />

      {variant === 'compact' ? (
        <button
          type="button"
          disabled={isDisabled}
          className={cx(
            'ts-button ts-button--outline ts-button--md',
            isInvalid && 'ts-input-wrap--invalid',
          )}
          onClick={() => inputRef.current?.click()}
        >
          <UploadIcon size={15} />
          <span>Choose {multiple ? 'files' : 'file'}</span>
        </button>
      ) : (
        <div
          role="button"
          tabIndex={isDisabled ? -1 : 0}
          aria-disabled={isDisabled || undefined}
          data-dragging={dragging ? 'true' : undefined}
          data-invalid={isInvalid ? 'true' : undefined}
          className={cx(
            'ts-dropzone',
            dragging && 'ts-dropzone--dragging',
            isInvalid && 'ts-dropzone--invalid',
            isDisabled && 'ts-dropzone--disabled',
          )}
          onClick={() => {
            if (!isDisabled) inputRef.current?.click();
          }}
          onKeyDown={(e) => {
            if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragEnter={(e) => {
            e.preventDefault();
            if (!isDisabled) setDragging(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <UploadIcon size={20} className="ts-dropzone-icon" aria-hidden="true" />
          <div className="ts-dropzone-title">
            Drop {multiple ? 'files' : 'a file'} here or click to browse
          </div>
          <div className="ts-dropzone-meta">
            {accept ? `Accepted: ${accept} · ` : ''}Max {formatBytes(maxSizeBytes)}
          </div>
        </div>
      )}

      {validationError && (
        <p role="alert" className="ts-form-field-error">
          {validationError}
        </p>
      )}

      {fileList.length > 0 && (
        <ul className="ts-file-list" aria-label="Selected files">
          {fileList.map((file, idx) => (
            <li key={`${file.name}-${idx}`} className="ts-file-item">
              <FileIcon size={15} className="ts-file-item-icon" aria-hidden="true" />
              <span className="ts-file-item-name">{file.name}</span>
              <span className="ts-file-item-size ts-text--numeric">{formatBytes(file.size)}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                className="ts-file-item-remove"
                onClick={() => setFileList(fileList.filter((_, i) => i !== idx))}
              >
                <TrashIcon size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
