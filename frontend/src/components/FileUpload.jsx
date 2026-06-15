import { useState, useRef } from "react";

const FileUpload = ({ onFileSelect, selectedFile, disabled }) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div
      className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
        dragActive
          ? "border-primary-500 bg-primary-50"
          : "border-slate-300 bg-white hover:border-primary-400"
      } ${disabled ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.doc"
        onChange={handleChange}
        className="hidden"
        disabled={disabled}
      />
      <div className="text-4xl">📄</div>
      {selectedFile ? (
        <p className="mt-3 font-medium text-primary-700">{selectedFile.name}</p>
      ) : (
        <>
          <p className="mt-3 font-medium text-slate-700">
            Drop your resume here or click to browse
          </p>
          <p className="mt-1 text-sm text-slate-500">PDF or DOCX (max 5MB)</p>
        </>
      )}
    </div>
  );
};

export default FileUpload;
