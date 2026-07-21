import { useMemo, useState } from "react";
import { useData } from "../../context/DataContext";
import { PageHeader, Panel } from "../../components/dashboard/ui";
import { BoltIcon } from "../../components/icons";
import { ArrowRight } from "../../components/dashboard/icons";
import type { HeroBooking } from "../../db/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

interface DragPayload {
  adId: string;
  brandId: string;
  businessName: string;
  productName: string;
  fromDate?: string;
}

export default function Scheduling() {
  const { ads, heroSchedule, bookHero, rescheduleHero } = useData();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [flash, setFlash] = useState<string>();
  const [drag, setDrag] = useState<DragPayload | null>(null);

  const todayStr = now.toISOString().slice(0, 10);

  const byDate = useMemo(() => {
    const m = new Map<string, HeroBooking>();
    heroSchedule.forEach((h) => m.set(h.date, h));
    return m;
  }, [heroSchedule]);

  // hero ads that are paid but have no calendar booking yet
  const unscheduled = useMemo(
    () =>
      ads.filter(
        (a) =>
          a.tier === "hero" &&
          a.paymentStatus === "paid" &&
          !heroSchedule.some((h) => h.adId === a.id)
      ),
    [ads, heroSchedule]
  );

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const notify = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(undefined), 2600);
  };

  const onDrop = (date: string) => {
    if (!drag) return;
    const conflict = byDate.get(date);
    if (conflict && conflict.adId !== drag.adId) {
      notify(`⛔ ${date} is already taken by ${conflict.businessName}. Only one Hero per day.`);
      setDrag(null);
      return;
    }
    if (drag.fromDate) {
      const ok = rescheduleHero(drag.adId, drag.fromDate, date);
      notify(ok ? `✅ Moved ${drag.businessName} to ${date}.` : `⛔ Couldn't reschedule — date taken.`);
    } else {
      bookHero({
        date,
        adId: drag.adId,
        brandId: drag.brandId,
        businessName: drag.businessName,
        productName: drag.productName,
      });
      notify(`✅ Booked ${drag.businessName} on ${date}.`);
    }
    setDrag(null);
  };

  const shiftMonth = (dir: number) => {
    let m = month + dir;
    let y = year;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setMonth(m);
    setYear(y);
  };

  return (
    <div>
      <PageHeader
        title="Scheduling"
        subtitle="Hero booking calendar — one Hero per day. Drag chips to reschedule."
      />

      {flash && (
        <div className="mb-4 rounded-xl border-2 border-ink bg-yolk px-4 py-3 text-sm font-bold text-ink">
          {flash}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Panel
          title={`${MONTHS[month]} ${year}`}
          action={
            <div className="flex gap-2">
              <button onClick={() => shiftMonth(-1)} className="grid h-8 w-8 place-items-center rounded-lg border-2 border-ink hover:bg-cloud">‹</button>
              <button onClick={() => shiftMonth(1)} className="grid h-8 w-8 place-items-center rounded-lg border-2 border-ink hover:bg-cloud">›</button>
            </div>
          }
        >
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((w) => (
              <div key={w} className="pb-1 text-center text-xs font-bold uppercase text-ink/40">{w}</div>
            ))}
            {cells.map((d, i) => {
              if (d === null) return <div key={`b${i}`} />;
              const date = iso(year, month, d);
              const booking = byDate.get(date);
              const isToday = date === todayStr;
              return (
                <div
                  key={date}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => onDrop(date)}
                  className={`min-h-[76px] rounded-xl border-2 p-1.5 transition-colors ${
                    booking ? "border-ink" : "border-dashed border-ink/20 hover:border-pink"
                  } ${isToday ? "bg-yolk/20" : "bg-white"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${isToday ? "text-pink" : "text-ink/50"}`}>{d}</span>
                    {isToday && <span className="text-[9px] font-bold text-pink">TODAY</span>}
                  </div>
                  {booking && (
                    <div
                      draggable
                      onDragStart={() =>
                        setDrag({ ...booking, fromDate: booking.date })
                      }
                      className="mt-1 cursor-grab rounded-lg bg-pink px-1.5 py-1 text-[10px] font-bold leading-tight text-white active:cursor-grabbing"
                      title={`${booking.businessName} — ${booking.productName}`}
                    >
                      <BoltIcon className="mb-0.5 inline h-2.5 w-2.5 text-yolk" /> {booking.businessName}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Unscheduled Hero ads">
            {unscheduled.length === 0 ? (
              <p className="text-sm text-ink/50">All paid Hero ads are on the calendar.</p>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-ink/50">Drag onto an empty date to book.</p>
                {unscheduled.map((a) => (
                  <div
                    key={a.id}
                    draggable
                    onDragStart={() =>
                      setDrag({
                        adId: a.id,
                        brandId: a.brandId,
                        businessName: a.businessName,
                        productName: a.productName,
                      })
                    }
                    className="flex cursor-grab items-center gap-2 rounded-xl border-2 border-ink p-2 active:cursor-grabbing"
                  >
                    <img src={a.media[0]?.src} alt="" className="h-9 w-9 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold">{a.businessName}</div>
                      <div className="truncate text-xs text-ink/50">{a.productName}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Auto lifecycle">
            <ul className="space-y-2 text-sm text-ink/70">
              <li className="flex gap-2"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-pink" /> Ads auto-activate when their booking date begins.</li>
              <li className="flex gap-2"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-pink" /> Ads auto-expire when the booking period ends.</li>
              <li className="flex gap-2"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-pink" /> Only one Hero ad may occupy a date.</li>
            </ul>
            <p className="mt-3 rounded-xl bg-cloud p-3 text-xs text-ink/55">
              The lifecycle sweep runs automatically each time the console loads.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
