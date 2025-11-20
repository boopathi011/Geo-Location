'use client';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
}

export default function Header({ title, showBack = false, onBack }: HeaderProps) {
  return (
    <div className="fixed top-0 w-full bg-blue-600 text-white z-50 px-4 py-4 flex items-center justify-between">
      {showBack ? (
        <button onClick={onBack} className="flex items-center justify-center w-8 h-8">
          <i className="ri-arrow-left-line text-xl"></i>
        </button>
      ) : (
        <div className="w-8"></div>
      )}
      <h1 className="text-lg font-semibold text-center flex-1">{title}</h1>
      <div className="w-8"></div>
    </div>
  );
}