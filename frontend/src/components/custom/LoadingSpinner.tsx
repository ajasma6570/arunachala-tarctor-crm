"use client";

interface LoadingSpinnerProps {
  height?: string;
}

export default function LoadingSpinner({
  height = "min-h-[400px]",
}: LoadingSpinnerProps) {
  return (
    <div
      className={`flex items-center flex-col justify-center gap-2 ${height}`}
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-primary"></div>
      <p>Loading data...</p>
    </div>
  );
}
