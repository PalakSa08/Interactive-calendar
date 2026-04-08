"use client";
import { useState, useEffect, useCallback } from "react";

// Month hero images from Unsplash (landscape/nature, one per month)
const MONTH_IMAGES = [
  "https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=800&q=80", // Jan - winter
  "https://images.unsplash.com/photo-1612208695882-02f2322b7fee?w=800&q=80", // Feb - snowy forest
  "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=800&q=80", // Mar - spring bloom
  "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=800&q=80", // Apr - pink blossoms
  "https://images.unsplash.com/photo-1491147334573-44cbb4602074?w=800&q=80", // May - meadow
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80", // Jun - beach
  "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800&q=80", // Jul - summer mountain
  "https://images.unsplash.com/photo-1473186505569-9c61870c11f9?w=800&q=80", // Aug - sunflower field
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80", // Sep - autumn mountain
  "https://images.unsplash.com/photo-1477414956199-7dafc86a4056?w=800&q=80", // Oct - fall foliage
  "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&q=80", // Nov - misty forest
  "https://images.unsplash.com/photo-1543589077-47d81606c1bf?w=800&q=80", // Dec - winter snow
];

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const HOLIDAYS = {
  "1-1": "New Year's Day",
  "2-14": "Valentine's Day",
  "3-17": "St. Patrick's Day",
  "7-4": "Independence Day",
  "10-31": "Halloween",
  "11-11": "Veterans Day",
  "12-25": "Christmas Day",
  "12-31": "New Year's Eve",
};

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

function isSameDay(d1, d2) {
  if (!d1 || !d2) return false;
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
}

function isBetween(date, start, end) {
  if (!start || !end || !date) return false;
  const [s, e] = start <= end ? [start, end] : [end, start];
  return date > s && date < e;
}

export default function WallCalendar() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [selecting, setSelecting] = useState(false); // true = waiting for end
  const [notes, setNotes] = useState({}); // { "YYYY-M": "text" }
  const [showNotesSaved, setShowNotesSaved] = useState(false);
  const [flipping, setFlipping] = useState(false);
  const [flipDir, setFlipDir] = useState("next");

  const noteKey = `${currentYear}-${currentMonth}`;

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const navigate = useCallback((dir) => {
    setFlipDir(dir);
    setFlipping(true);
    setTimeout(() => {
      if (dir === "next") {
        if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
        else setCurrentMonth(m => m + 1);
      } else {
        if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
        else setCurrentMonth(m => m - 1);
      }
      setFlipping(false);
    }, 350);
  }, [currentMonth]);

  const handleDayClick = (day) => {
    const clicked = new Date(currentYear, currentMonth, day);
    if (!selecting) {
      setRangeStart(clicked);
      setRangeEnd(null);
      setSelecting(true);
    } else {
      if (clicked < rangeStart) {
        setRangeEnd(rangeStart);
        setRangeStart(clicked);
      } else {
        setRangeEnd(clicked);
      }
      setSelecting(false);
    }
  };

  const getDayStatus = (day) => {
    const date = new Date(currentYear, currentMonth, day);
    const end = selecting ? hoverDate : rangeEnd;
    const [s, e] = rangeStart && end && rangeStart > end ? [end, rangeStart] : [rangeStart, end];
    if (isSameDay(date, rangeStart)) return "start";
    if (isSameDay(date, rangeEnd)) return "end";
    if (isBetween(date, s, e)) return "between";
    if (isSameDay(date, today)) return "today";
    return "default";
  };

  const clearRange = () => {
    setRangeStart(null);
    setRangeEnd(null);
    setSelecting(false);
  };

  const saveNote = () => {
    setShowNotesSaved(true);
    setTimeout(() => setShowNotesSaved(false), 2000);
  };

  const heroImage = MONTH_IMAGES[currentMonth];

  // Build grid cells
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const formatRange = () => {
    if (!rangeStart) return null;
    const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    if (!rangeEnd) return fmt(rangeStart);
    return `${fmt(rangeStart)} → ${fmt(rangeEnd)}`;
  };

  const holidayKey = `${currentMonth + 1}-`;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .cal-root {
          min-height: 100vh;
          background: #f0ece4;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1rem;
          font-family: 'DM Sans', sans-serif;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='4' height='4' fill='%23f0ece4'/%3E%3Ccircle cx='1' cy='1' r='0.5' fill='%23d8d0c4' opacity='0.4'/%3E%3C/svg%3E");
        }

        .cal-card {
          background: #faf8f4;
          border-radius: 4px;
          box-shadow: 0 8px 40px rgba(60,45,30,0.18), 0 2px 8px rgba(60,45,30,0.10);
          width: 100%;
          max-width: 860px;
          overflow: hidden;
          position: relative;
        }

        /* Spiral binding */
        .binding {
          height: 28px;
          background: #2a2520;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
          position: relative;
          z-index: 10;
        }
        .spiral {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          border: 3px solid #c8b89a;
          background: #2a2520;
          margin: 0 5px;
          box-shadow: inset 0 1px 2px rgba(0,0,0,0.5);
          flex-shrink: 0;
        }

        .cal-body {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 480px;
        }

        /* LEFT: image panel */
        .cal-image-panel {
          position: relative;
          overflow: hidden;
          min-height: 340px;
        }
        .cal-hero-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.6s ease;
        }
        .cal-image-panel:hover .cal-hero-img {
          transform: scale(1.03);
        }
        .cal-month-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(20,15,8,0.88) 0%, transparent 100%);
          padding: 2rem 1.5rem 1.25rem;
        }
        .cal-year {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.75rem;
          font-weight: 300;
          color: #c8b89a;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          margin-bottom: 0.15rem;
        }
        .cal-month-name {
          font-family: 'Cormorant Garamond', serif;
          font-size: 2.6rem;
          font-weight: 700;
          color: #faf8f4;
          line-height: 1;
          letter-spacing: 0.02em;
        }

        /* Nav arrows on image */
        .cal-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          justify-content: space-between;
          width: 100%;
          padding: 0 0.75rem;
          pointer-events: none;
        }
        .cal-nav-btn {
          pointer-events: all;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: rgba(250,248,244,0.18);
          backdrop-filter: blur(4px);
          color: #faf8f4;
          font-size: 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
        }
        .cal-nav-btn:hover { background: rgba(250,248,244,0.35); }

        /* RIGHT: calendar grid panel */
        .cal-grid-panel {
          display: flex;
          flex-direction: column;
          background: #faf8f4;
          border-left: 1px solid #e0d8cc;
        }

        .cal-grid-inner {
          padding: 1.25rem 1.25rem 0.75rem;
          flex: 1;
        }

        /* Range label */
        .range-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.75rem;
          min-height: 22px;
        }
        .range-label {
          font-size: 0.72rem;
          font-weight: 500;
          color: #8a7660;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .range-value {
          font-family: 'Cormorant Garamond', serif;
          font-size: 0.9rem;
          color: #3d2f1e;
          font-style: italic;
        }
        .clear-btn {
          font-size: 0.68rem;
          color: #b09070;
          background: none;
          border: none;
          cursor: pointer;
          text-decoration: underline;
          padding: 0;
          font-family: 'DM Sans', sans-serif;
        }
        .clear-btn:hover { color: #c0604a; }

        /* Day headers */
        .day-headers {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          margin-bottom: 0.3rem;
        }
        .day-header {
          text-align: center;
          font-size: 0.6rem;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #a09080;
          padding: 0.25rem 0;
        }
        .day-header.weekend { color: #c0604a; }

        /* Days grid */
        .days-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
        }

        .day-cell {
          aspect-ratio: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: 3px;
          cursor: pointer;
          position: relative;
          transition: all 0.15s ease;
          font-size: 0.78rem;
          font-weight: 400;
          color: #3d2f1e;
          user-select: none;
        }
        .day-cell:hover:not(.empty) {
          background: #ede7db;
        }
        .day-cell.empty { cursor: default; }
        .day-cell.weekend-day { color: #c0604a; }
        .day-cell.today {
          font-weight: 500;
        }
        .day-cell.today .day-num::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 50%;
          transform: translateX(-50%);
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: #c0604a;
        }
        .day-cell .day-num {
          position: relative;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }
        .day-cell.start .day-num, .day-cell.end .day-num {
          background: #3d2f1e;
          color: #faf8f4;
        }
        .day-cell.between {
          background: #e8e0d4;
        }
        .holiday-dot {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #c0604a;
          position: absolute;
          top: 3px;
          right: 3px;
        }
        .selecting-cursor { cursor: crosshair !important; }

        /* Notes section */
        .notes-section {
          border-top: 1px solid #e0d8cc;
          padding: 0.85rem 1.25rem 1rem;
          background: #f5f1eb;
        }
        .notes-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }
        .notes-title {
          font-size: 0.62rem;
          font-weight: 500;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #8a7660;
        }
        .notes-range {
          font-family: 'Cormorant Garamond', serif;
          font-size: 0.78rem;
          color: #a09080;
          font-style: italic;
        }
        .notes-textarea {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid #d0c8bc;
          outline: none;
          resize: none;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.78rem;
          color: #3d2f1e;
          line-height: 1.8;
          min-height: 60px;
          padding: 0.25rem 0;
          transition: border-color 0.2s;
        }
        .notes-textarea::placeholder { color: #c0b8ac; }
        .notes-textarea:focus { border-bottom-color: #8a7660; }
        .notes-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 0.4rem;
          gap: 0.75rem;
          align-items: center;
        }
        .saved-msg {
          font-size: 0.65rem;
          color: #7a9a70;
          font-style: italic;
          opacity: 0;
          transition: opacity 0.3s;
        }
        .saved-msg.visible { opacity: 1; }
        .save-btn {
          font-size: 0.65rem;
          font-family: 'DM Sans', sans-serif;
          background: #3d2f1e;
          color: #faf8f4;
          border: none;
          border-radius: 2px;
          padding: 0.3rem 0.75rem;
          cursor: pointer;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          transition: background 0.2s;
        }
        .save-btn:hover { background: #5a4530; }

        /* Flip animation */
        .flip-enter { animation: flipIn 0.35s ease forwards; }
        @keyframes flipIn {
          from { opacity: 0; transform: rotateY(-8deg) scale(0.97); }
          to { opacity: 1; transform: rotateY(0deg) scale(1); }
        }

        /* Responsive */
        @media (max-width: 640px) {
          .cal-body { grid-template-columns: 1fr; }
          .cal-image-panel { min-height: 200px; max-height: 230px; }
          .cal-grid-panel { border-left: none; border-top: 1px solid #e0d8cc; }
          .cal-month-name { font-size: 2rem; }
          .day-cell { font-size: 0.72rem; }
        }
      `}</style>

      <div className="cal-root">
        <div className={`cal-card ${!flipping ? "flip-enter" : ""}`} key={`${currentYear}-${currentMonth}`}>
          {/* Spiral binding */}
          <div className="binding">
            {Array.from({ length: 22 }).map((_, i) => (
              <div key={i} className="spiral" />
            ))}
          </div>

          <div className="cal-body">
            {/* LEFT: Image */}
            <div className="cal-image-panel">
              <img src={heroImage} alt={MONTH_NAMES[currentMonth]} className="cal-hero-img" />
              <div className="cal-month-overlay">
                <div className="cal-year">{currentYear}</div>
                <div className="cal-month-name">{MONTH_NAMES[currentMonth]}</div>
              </div>
              <div className="cal-nav">
                <button className="cal-nav-btn" onClick={() => navigate("prev")} aria-label="Previous month">‹</button>
                <button className="cal-nav-btn" onClick={() => navigate("next")} aria-label="Next month">›</button>
              </div>
            </div>

            {/* RIGHT: Grid + Notes */}
            <div className="cal-grid-panel">
              <div className="cal-grid-inner">
                {/* Range bar */}
                <div className="range-bar">
                  <span className="range-label">
                    {selecting ? "Select end date" : "Date Range"}
                  </span>
                  <span>
                    {formatRange() && (
                      <span className="range-value">{formatRange()}&nbsp;&nbsp;</span>
                    )}
                    {(rangeStart || selecting) && (
                      <button className="clear-btn" onClick={clearRange}>clear</button>
                    )}
                  </span>
                </div>

                {/* Day headers */}
                <div className="day-headers">
                  {DAY_NAMES.map((d, i) => (
                    <div key={d} className={`day-header ${i === 0 || i === 6 ? "weekend" : ""}`}>{d}</div>
                  ))}
                </div>

                {/* Days */}
                <div className={`days-grid ${selecting ? "selecting-cursor" : ""}`}>
                  {cells.map((day, idx) => {
                    if (!day) return <div key={`e-${idx}`} className="day-cell empty" />;
                    const dayOfWeek = (firstDay + (day - 1)) % 7;
                    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                    const status = getDayStatus(day);
                    const holidayK = `${currentMonth + 1}-${day}`;
                    const hasHoliday = !!HOLIDAYS[holidayK];
                    return (
                      <div
                        key={day}
                        className={`day-cell ${isWeekend ? "weekend-day" : ""} ${status}`}
                        onClick={() => handleDayClick(day)}
                        onMouseEnter={() => {
                          if (selecting) setHoverDate(new Date(currentYear, currentMonth, day));
                        }}
                        onMouseLeave={() => { if (selecting) setHoverDate(null); }}
                        title={hasHoliday ? HOLIDAYS[holidayK] : ""}
                      >
                        {hasHoliday && <span className="holiday-dot" />}
                        <span className="day-num">{day}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div className="notes-section">
                <div className="notes-header">
                  <span className="notes-title">Notes</span>
                  {formatRange() && <span className="notes-range">{formatRange()}</span>}
                </div>
                <textarea
                  className="notes-textarea"
                  rows={3}
                  placeholder={rangeStart ? "Add a note for this date range…" : "Select dates, then add a note…"}
                  value={notes[noteKey] || ""}
                  onChange={e => setNotes(n => ({ ...n, [noteKey]: e.target.value }))}
                />
                <div className="notes-footer">
                  <span className={`saved-msg ${showNotesSaved ? "visible" : ""}`}>Saved ✓</span>
                  <button className="save-btn" onClick={saveNote}>Save</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
