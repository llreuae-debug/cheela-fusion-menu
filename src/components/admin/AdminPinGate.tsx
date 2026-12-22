import React, { useEffect, useState } from 'react';
import { ArrowLeft, Delete, Lock, Sparkles } from 'lucide-react';
import { BRAND_LOGO_URL } from '../../data/menuData';

interface AdminPinGateProps {
  onUnlock: () => void;
  onExit: () => void;
}

const ADMIN_PASSCODE = '8654411';
const PIN_LENGTH = ADMIN_PASSCODE.length;

export const AdminPinGate: React.FC<AdminPinGateProps> = ({
  onUnlock,
  onExit,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const trySubmit = (nextPin: string) => {
    if (nextPin === ADMIN_PASSCODE) {
      setError(false);
      onUnlock();
    } else if (nextPin.length === PIN_LENGTH) {
      setError(true);
      setTimeout(() => {
        setPin('');
        setError(false);
      }, 650);
    }
  };

  const handleDigit = (d: string) => {
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + d;
    setPin(next);
    setError(false);
    trySubmit(next);
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleClear = () => {
    setPin('');
    setError(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        setPin((prev) => {
          if (prev.length >= PIN_LENGTH) return prev;
          const next = prev + e.key;
          trySubmit(next);
          return next;
        });
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setPin((prev) => prev.slice(0, -1));
        setError(false);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setPin('');
        setError(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[#fffdf5] text-[#111111] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[400px]">
        <button
          type="button"
          onClick={onExit}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#3a322d] hover:text-[#c64112] transition-colors cursor-pointer min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Storefront</span>
        </button>

        <div
          className={`glass-elevated rounded-[30px] p-6 sm:p-8 text-center transition-all ${
            error ? 'border-[#E0521F] shadow-[0_0_32px_rgba(224,82,31,0.35)]' : ''
          }`}
        >
          <div className="w-36 mx-auto mb-3">
            <img
              src={BRAND_LOGO_URL}
              alt="Cheela Fusion"
              className="w-full h-auto object-contain drop-shadow-[0_3px_6px_rgba(17,17,17,0.45)]"
            />
          </div>

          <div className="inline-flex items-center gap-1 bg-[#5AA9E6] text-[#111111] text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full border-[1.5px] border-[#111111] mb-2">
            <Sparkles className="w-3 h-3 text-[#111111]" />
            <span>Back-Office Access</span>
          </div>

          <h1 className="font-black text-[clamp(1.9rem,4vw,2.4rem)] leading-tight text-[#111111]">
            Admin Studio
          </h1>
          <p className="text-xs font-semibold text-[#3a322d] mt-1.5">
            Enter your 7-digit admin passcode to continue.
          </p>

          {/* 7-dot PIN display */}
          <div
            className="flex items-center justify-center gap-2 my-5"
            aria-label={`Entered ${pin.length} of ${PIN_LENGTH} digits`}
          >
            {Array.from({ length: PIN_LENGTH }).map((_, idx) => {
              const filled = idx < pin.length;
              return (
                <div
                  key={idx}
                  className={`w-9 h-10 sm:w-10 sm:h-11 rounded-[12px] border-[1.5px] flex items-center justify-center text-xl font-black transition-all ${
                    error
                      ? 'bg-[#E0521F] border-[#111111] text-[#ffffff]'
                      : filled
                      ? 'bg-[#FFD400] border-[#111111] text-[#111111] shadow-[2px_2px_0px_#111111]'
                      : 'bg-[#f4efe9] border-[#d5ccc2] text-[#111111]'
                  }`}
                >
                  {filled ? '•' : ''}
                </div>
              );
            })}
          </div>

          {error && (
            <p className="text-xs font-extrabold text-[#c64112] mb-3" role="alert">
              Incorrect passcode. Please try again.
            </p>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="glass-card-sm min-h-[52px] rounded-2xl hover:bg-[#FFD400] hover:border-[#111111] text-xl font-black text-[#111111] cursor-pointer transition-colors"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              className="glass-card-sm min-h-[52px] rounded-2xl hover:bg-[#e8dfd3] text-xs font-black uppercase tracking-wide text-[#3a322d] hover:text-[#111111] cursor-pointer transition-colors"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="glass-card-sm min-h-[52px] rounded-2xl hover:bg-[#FFD400] hover:border-[#111111] text-xl font-black text-[#111111] cursor-pointer transition-colors"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="glass-card-sm min-h-[52px] rounded-2xl hover:bg-[#E0521F] hover:text-white flex items-center justify-center text-[#111111] cursor-pointer transition-colors"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5c534d]">
            <Lock className="w-3 h-3" />
            <span>Protected Admin Area</span>
          </p>
        </div>
      </div>
    </div>
  );
};
