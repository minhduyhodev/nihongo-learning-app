import { useEffect, useRef, useState } from 'react';
import { Eraser, Eye, EyeOff } from 'lucide-react';

interface WritingCanvasProps {
  guideChar: string;
  label?: string;
}

export function WritingCanvas({ guideChar, label = 'Ô tập viết nét' }: WritingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [showGuide, setShowGuide] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);

  useEffect(() => {
    clearCanvas();
  }, [guideChar]);

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width || 1);
    const scaleY = canvas.height / (rect.height || 1);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d');
    if (!canvas || !ctx) return;
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#E85D4A';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setStrokeCount((c) => c + 1);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d');
    if (!canvas || !ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  }

  function handlePointerUp() {
    drawingRef.current = false;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setStrokeCount(0);
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-muted">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            className="surface-subtle rounded-lg px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            {showGuide ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{showGuide ? 'Ẩn chữ mẫu' : 'Hiện chữ mẫu'}</span>
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="surface-subtle rounded-lg px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Xóa ({strokeCount} nét)</span>
          </button>
        </div>
      </div>

      <div className="relative w-full max-w-[260px] mx-auto aspect-square rounded-2xl border-2 border-dashed border-[var(--border-soft)] bg-[var(--surface-bg)] overflow-hidden select-none">
        {/* Crosshair guides */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-full h-px bg-[var(--border-soft)]/70" />
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-full w-px bg-[var(--border-soft)]/70" />
        </div>

        {/* Watermark character */}
        {showGuide && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-jp text-[130px] leading-none text-[var(--text-secondary)]/20"
          >
            {guideChar.slice(0, 1)}
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={260}
          height={260}
          aria-label={`Khung tập viết chữ ${guideChar}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative z-10 w-full h-full touch-none cursor-crosshair"
        />
      </div>
    </div>
  );
}
