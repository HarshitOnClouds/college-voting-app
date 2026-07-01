import React from 'react';
import { Vote } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-blue-600">
          <Vote className="w-6 h-6 animate-pulse" />
        </div>
      </div>
      <p className="mt-4 text-slate-600 text-sm font-semibold animate-pulse">
        Verifying institutional credentials & loading ballot data...
      </p>
    </div>
  );
}
