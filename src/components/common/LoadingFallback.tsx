import React from 'react';

export const LoadingFallback: React.FC = () => (
    <div className="flex items-center justify-center min-h-[60vh]" role="status">
        <div className="animate-spin motion-reduce:animate-none h-12 w-12 border-4 border-slate-950 border-t-[#ccff00]" aria-hidden="true"></div>
        <span className="sr-only">Carregando conteúdo...</span>
    </div>
);
