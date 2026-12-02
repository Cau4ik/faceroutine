import { Camera, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Sheet } from '../../components/ui'
import { useObjectUrl } from '../../hooks/useObjectUrl'
import { useApp } from '../../store/AppStore'
import type { Photo } from '../../types'
import { parseDay } from '../../utils/date'

const fmtDate = (d: string) => parseDay(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })

/** hidden file input styled as a button; on iPhone `capture="user"` opens the front camera */
function CameraInput({ children, className }: { children: React.ReactNode; className: string }) {
  const { addPhoto } = useApp()
  const [busy, setBusy] = useState(false)
  return (
    <label className={`${className} ${busy ? 'pointer-events-none opacity-60' : ''}`}>
      {children}
      <input
        type="file"
        accept="image/*"
        capture="user"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = '' // allow picking the same file again
          if (!f) return
          setBusy(true)
          addPhoto(f)
            .catch((err: Error) => alert(err.message))
            .finally(() => setBusy(false))
        }}
      />
    </label>
  )
}

function Img({ blob, alt, className }: { blob: Blob; alt: string; className: string }) {
  const url = useObjectUrl(blob)
  return url ? <img src={url} alt={alt} className={className} /> : <div className={`${className} bg-line`} />
}

/** Home: take or retake today's photo */
export function PhotoCard() {
  const { data, today } = useApp()
  const photo = data.photos.find((p) => p.date === today)
  return (
    <Card className="flex items-center gap-3">
      {photo ? (
        <Img blob={photo.thumb} alt="Фото сегодня" className="size-14 rounded-2xl object-cover" />
      ) : (
        <div className="grid size-14 place-items-center rounded-2xl bg-violet/15 text-violet">
          <Camera size={24} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="font-semibold">Фото дня</div>
        <div className="text-sm text-sub">{photo ? 'Готово ✓' : 'Тот же свет и ракурс каждый день'}</div>
      </div>
      <CameraInput className="flex min-h-11 cursor-pointer items-center rounded-2xl bg-violet px-4 font-semibold text-white active:scale-95">
        {photo ? 'Переснять' : 'Снять'}
      </CameraInput>
    </Card>
  )
}

/** Stats: first vs latest, then every day */
export function PhotoGallery() {
  const { data, removePhoto } = useApp()
  const [open, setOpen] = useState<Photo | null>(null)
  const list = [...data.photos].sort((a, b) => b.date.localeCompare(a.date))

  if (!list.length)
    return (
      <Card>
        <p className="text-sm text-sub">Пока нет фото. Сделайте первое на главной — здесь появится сравнение «было / стало».</p>
      </Card>
    )

  const first = list[list.length - 1]
  const last = list[0]
  return (
    <Card>
      {list.length > 1 && (
        <div className="mb-3 grid grid-cols-2 gap-2">
          {[
            { p: first, label: 'Было' },
            { p: last, label: 'Стало' },
          ].map(({ p, label }) => (
            <button key={label} onClick={() => setOpen(p)} className="text-left">
              <Img blob={p.image} alt={`${label}: ${fmtDate(p.date)}`} className="aspect-[3/4] w-full rounded-2xl object-cover" />
              <div className="mt-1 text-sm">
                <b>{label}</b> <span className="text-sub">· {fmtDate(p.date)}</span>
              </div>
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-4 gap-1.5">
        {list.map((p) => (
          <button key={p.id} onClick={() => setOpen(p)} aria-label={`Фото ${fmtDate(p.date)}`}>
            <Img blob={p.thumb} alt="" className="aspect-square w-full rounded-xl object-cover" />
          </button>
        ))}
      </div>

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? fmtDate(open.date) : ''}>
        {open && (
          <>
            <Img blob={open.image} alt={`Фото ${fmtDate(open.date)}`} className="mb-3 max-h-[60vh] w-full rounded-2xl object-contain" />
            <Button
              variant="danger"
              className="w-full"
              onClick={() => {
                if (!confirm('Удалить это фото? Его нельзя будет вернуть.')) return
                removePhoto(open.id)
                setOpen(null)
              }}
            >
              <Trash2 size={18} /> Удалить фото
            </Button>
          </>
        )}
      </Sheet>
    </Card>
  )
}
