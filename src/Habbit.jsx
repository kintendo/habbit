import { useState, useEffect, useCallback, useRef } from "react";

const PASTEL = {
  bg: "#FFF5F0",
  card: "#FFFFFF",
  pink: "#FFB5C2",
  pinkLight: "#FFD6DD",
  pinkDark: "#E8899A",
  lavender: "#D4C5F9",
  lavenderLight: "#EDE5FF",
  mint: "#B8E8D0",
  mintLight: "#D6F5E5",
  peach: "#FFDAB3",
  peachLight: "#FFE8CC",
  cream: "#FFF8F0",
  text: "#4A3728",
  textLight: "#8B7355",
  textMuted: "#C4A882",
  shadow: "rgba(74, 55, 40, 0.08)",
  danger: "#FF8A8A",
  dangerBg: "#FFF0F0",
};

// Rabbit SVG component
function RabbitIcon({ size = 24, color = PASTEL.pink, style = {} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" style={style}>
      {/* Left ear */}
      <ellipse cx="35" cy="25" rx="10" ry="25" fill={color} opacity="0.9" />
      <ellipse cx="35" cy="25" rx="6" ry="18" fill={color} opacity="0.4" />
      {/* Right ear */}
      <ellipse cx="65" cy="25" rx="10" ry="25" fill={color} opacity="0.9" />
      <ellipse cx="65" cy="25" rx="6" ry="18" fill={color} opacity="0.4" />
      {/* Head */}
      <circle cx="50" cy="58" r="28" fill={color} opacity="0.85" />
      {/* Eyes */}
      <circle cx="40" cy="53" r="4" fill="#4A3728" />
      <circle cx="60" cy="53" r="4" fill="#4A3728" />
      <circle cx="41.5" cy="51.5" r="1.5" fill="white" />
      <circle cx="61.5" cy="51.5" r="1.5" fill="white" />
      {/* Nose */}
      <ellipse cx="50" cy="62" rx="3" ry="2.5" fill={PASTEL.pinkDark} />
      {/* Mouth */}
      <path d="M47 65 Q50 69 53 65" stroke={PASTEL.pinkDark} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Whiskers */}
      <line x1="30" y1="60" x2="42" y2="62" stroke={PASTEL.textMuted} strokeWidth="0.8" opacity="0.5" />
      <line x1="30" y1="64" x2="42" y2="64" stroke={PASTEL.textMuted} strokeWidth="0.8" opacity="0.5" />
      <line x1="58" y1="62" x2="70" y2="60" stroke={PASTEL.textMuted} strokeWidth="0.8" opacity="0.5" />
      <line x1="58" y1="64" x2="70" y2="64" stroke={PASTEL.textMuted} strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
}

function SmallRabbit({ size = 20, color = PASTEL.pink }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <ellipse cx="38" cy="28" rx="8" ry="20" fill={color} opacity="0.7" />
      <ellipse cx="62" cy="28" rx="8" ry="20" fill={color} opacity="0.7" />
      <circle cx="50" cy="58" r="26" fill={color} opacity="0.6" />
    </svg>
  );
}

// Time formatting
function timeAgo(dateStr) {
  if (!dateStr) return "never";
  const now = new Date();
  const then = new Date(dateStr);
  const diffMs = now - then;
  const mins = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (weeks === 1) return "1 week ago";
  if (weeks < 4) return `${weeks} weeks ago`;
  if (months === 1) return "1 month ago";
  return `${months} months ago`;
}

function cadenceLabel(days) {
  if (!days) return null;
  if (days === 1) return "daily";
  if (days === 7) return "weekly";
  if (days === 14) return "every 2 weeks";
  if (days === 30) return "monthly";
  if (days === 90) return "quarterly";
  if (days === 365) return "yearly";
  return `every ${days} days`;
}

function getUrgency(lastDone, cadenceDays) {
  if (!lastDone || !cadenceDays) return "none";
  const now = new Date();
  const then = new Date(lastDone);
  const daysSince = (now - then) / 86400000;
  const ratio = daysSince / cadenceDays;
  if (ratio >= 1.5) return "overdue";
  if (ratio >= 1) return "due";
  if (ratio >= 0.75) return "soon";
  return "good";
}

function urgencyColor(urgency) {
  switch (urgency) {
    case "overdue": return "#FF6B6B";
    case "due": return "#FFB347";
    case "soon": return "#FFD93D";
    case "good": return PASTEL.mint;
    default: return PASTEL.textMuted;
  }
}

function urgencyEmoji(urgency) {
  switch (urgency) {
    case "overdue": return "🐰💨";
    case "due": return "🐰";
    case "soon": return "🐇";
    case "good": return "✨";
    default: return "";
  }
}

const CADENCE_OPTIONS = [
  { label: "No cadence", value: null },
  { label: "Daily", value: 1 },
  { label: "Every 3 days", value: 3 },
  { label: "Weekly", value: 7 },
  { label: "Every 2 weeks", value: 14 },
  { label: "Monthly", value: 30 },
  { label: "Quarterly", value: 90 },
  { label: "Yearly", value: 365 },
];

const CATEGORY_COLORS = {
  "People": PASTEL.pink,
  "Health": PASTEL.mint,
  "Home": PASTEL.peach,
  "Self-care": PASTEL.lavender,
  "Work": PASTEL.peachLight,
  "Other": PASTEL.textMuted,
};

const CATEGORIES = Object.keys(CATEGORY_COLORS);

const STORAGE_KEY = "habbit-data";

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveData(habits) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch {}
}

// Sort: overdue first, then due, then soon, then good, then never-done
function sortHabits(habits) {
  const urgencyOrder = { overdue: 0, due: 1, soon: 2, good: 3, none: 4 };
  return [...habits].sort((a, b) => {
    const ua = getUrgency(a.lastDone, a.cadenceDays);
    const ub = getUrgency(b.lastDone, b.cadenceDays);
    if (urgencyOrder[ua] !== urgencyOrder[ub]) return urgencyOrder[ua] - urgencyOrder[ub];
    if (!a.lastDone && b.lastDone) return -1;
    if (a.lastDone && !b.lastDone) return 1;
    if (a.lastDone && b.lastDone) return new Date(a.lastDone) - new Date(b.lastDone);
    return 0;
  });
}

// ───────────────────────────────────────
// Main App
// ───────────────────────────────────────
export default function Habbit() {
  const [habits, setHabits] = useState([]);
  const [view, setView] = useState("list"); // list | add | detail | edit
  const [selectedId, setSelectedId] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState(null);

  // Load on mount — use useState initializer would cause SSR issues
  useEffect(() => {
    setHabits(loadData());
    setLoaded(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (loaded) saveData(habits);
  }, [habits, loaded]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  }, []);

  const addHabit = (habit) => {
    const newHabit = {
      id: Date.now().toString(),
      name: habit.name,
      category: habit.category || "Other",
      cadenceDays: habit.cadenceDays,
      lastDone: null,
      history: [],
      createdAt: new Date().toISOString(),
    };
    setHabits((prev) => [newHabit, ...prev]);
    setView("list");
    showToast(`🐰 "${habit.name}" added!`);
  };

  const markDone = (id) => {
    const now = new Date().toISOString();
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? { ...h, lastDone: now, history: [...(h.history || []), now] }
          : h
      )
    );
    showToast("✨ Marked as done!");
  };

  const deleteHabit = (id) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setView("list");
    setSelectedId(null);
    setConfirmDelete(null);
    showToast("Removed!");
  };

  const updateHabit = (id, updates) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...updates } : h)));
    setView("detail");
    showToast("Updated!");
  };

  const selectedHabit = habits.find((h) => h.id === selectedId);
  const sorted = sortHabits(habits);

  return (
    <div style={styles.container}>
      <div style={styles.app}>
        {/* Toast */}
        {toast && (
          <div style={styles.toast}>
            {toast}
          </div>
        )}

        {view === "list" && (
          <ListView
            habits={sorted}
            onAdd={() => setView("add")}
            onSelect={(id) => { setSelectedId(id); setView("detail"); }}
            onMarkDone={markDone}
          />
        )}
        {view === "add" && (
          <AddView onAdd={addHabit} onBack={() => setView("list")} />
        )}
        {view === "detail" && selectedHabit && (
          <DetailView
            habit={selectedHabit}
            onBack={() => { setView("list"); setSelectedId(null); }}
            onMarkDone={() => markDone(selectedHabit.id)}
            onEdit={() => setView("edit")}
            onDelete={() => setConfirmDelete(selectedHabit.id)}
            confirmDelete={confirmDelete}
            onConfirmDelete={() => deleteHabit(selectedHabit.id)}
            onCancelDelete={() => setConfirmDelete(null)}
          />
        )}
        {view === "edit" && selectedHabit && (
          <EditView
            habit={selectedHabit}
            onSave={(updates) => updateHabit(selectedHabit.id, updates)}
            onBack={() => setView("detail")}
          />
        )}
      </div>
    </div>
  );
}

// ───────────────────────────────────────
// List View
// ───────────────────────────────────────
function ListView({ habits, onAdd, onSelect, onMarkDone }) {
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all"
    ? habits
    : habits.filter((h) => h.category === filter);

  const usedCategories = [...new Set(habits.map((h) => h.category))];

  return (
    <div style={styles.view}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <RabbitIcon size={36} color={PASTEL.pink} />
            <div>
              <h1 style={styles.title}>Habbit</h1>
              <p style={styles.subtitle}>when did you last...?</p>
            </div>
          </div>
          <button onClick={onAdd} style={styles.addBtn} aria-label="Add habit">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>

        {/* Category pills */}
        {usedCategories.length > 1 && (
          <div style={styles.pills}>
            <button
              onClick={() => setFilter("all")}
              style={{
                ...styles.pill,
                background: filter === "all" ? PASTEL.text : "transparent",
                color: filter === "all" ? "white" : PASTEL.textLight,
                border: `1.5px solid ${filter === "all" ? PASTEL.text : PASTEL.textMuted}`,
              }}
            >
              All
            </button>
            {usedCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                style={{
                  ...styles.pill,
                  background: filter === cat ? CATEGORY_COLORS[cat] : "transparent",
                  color: filter === cat ? PASTEL.text : PASTEL.textLight,
                  border: `1.5px solid ${filter === cat ? CATEGORY_COLORS[cat] : PASTEL.textMuted}`,
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Empty state */}
      {habits.length === 0 && (
        <div style={styles.empty}>
          <RabbitIcon size={80} color={PASTEL.pinkLight} />
          <p style={styles.emptyText}>No habbits yet!</p>
          <p style={styles.emptySubtext}>Tap + to track something you want to remember</p>
        </div>
      )}

      {/* Cards */}
      <div style={styles.cardList}>
        {filtered.map((habit, i) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            index={i}
            onSelect={() => onSelect(habit.id)}
            onMarkDone={() => onMarkDone(habit.id)}
          />
        ))}
      </div>
    </div>
  );
}

function HabitCard({ habit, index, onSelect, onMarkDone }) {
  const urgency = getUrgency(habit.lastDone, habit.cadenceDays);
  const catColor = CATEGORY_COLORS[habit.category] || PASTEL.textMuted;

  return (
    <div
      style={{
        ...styles.card,
        animationDelay: `${index * 60}ms`,
        borderLeft: `4px solid ${urgencyColor(urgency)}`,
      }}
      onClick={onSelect}
    >
      <div style={styles.cardContent}>
        <div style={styles.cardTop}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.cardName}>{habit.name}</div>
            <div style={styles.cardMeta}>
              <span style={{
                ...styles.categoryBadge,
                background: catColor + "30",
                color: PASTEL.text,
              }}>
                {habit.category}
              </span>
              {habit.cadenceDays && (
                <span style={styles.cadenceText}>
                  {cadenceLabel(habit.cadenceDays)}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onMarkDone(); }}
            style={styles.doneBtn}
            aria-label="Mark done"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PASTEL.pink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </button>
        </div>
        <div style={styles.cardBottom}>
          <span style={styles.timeAgo}>
            {habit.lastDone ? timeAgo(habit.lastDone) : "never done"}
          </span>
          {urgency !== "none" && urgency !== "good" && (
            <span style={{ fontSize: 14 }}>{urgencyEmoji(urgency)}</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────
// Add View
// ───────────────────────────────────────
function AddView({ onAdd, onBack }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Other");
  const [cadenceDays, setCadenceDays] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 300);
  }, []);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd({ name: name.trim(), category, cadenceDays });
  };

  return (
    <div style={styles.view}>
      <div style={styles.navBar}>
        <button onClick={onBack} style={styles.backBtn}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PASTEL.text} strokeWidth="2" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>
        <SmallRabbit size={24} color={PASTEL.pinkLight} />
      </div>

      <div style={styles.formSection}>
        <h2 style={styles.formTitle}>New Habbit</h2>
        <p style={styles.formSubtitle}>What do you want to keep track of?</p>

        <label style={styles.label}>Name</label>
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Call Mom, Clean gutters, Dentist..."
          style={styles.input}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />

        <label style={styles.label}>Category</label>
        <div style={styles.chipRow}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                ...styles.chip,
                background: category === cat ? CATEGORY_COLORS[cat] : "transparent",
                border: `1.5px solid ${CATEGORY_COLORS[cat]}`,
                color: category === cat ? PASTEL.text : PASTEL.textLight,
                fontWeight: category === cat ? 600 : 400,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <label style={styles.label}>Typical cadence</label>
        <div style={styles.chipRow}>
          {CADENCE_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              onClick={() => setCadenceDays(opt.value)}
              style={{
                ...styles.chip,
                background: cadenceDays === opt.value ? PASTEL.lavender : "transparent",
                border: `1.5px solid ${cadenceDays === opt.value ? PASTEL.lavender : PASTEL.textMuted}`,
                color: cadenceDays === opt.value ? PASTEL.text : PASTEL.textLight,
                fontWeight: cadenceDays === opt.value ? 600 : 400,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!name.trim()}
          style={{
            ...styles.primaryBtn,
            opacity: name.trim() ? 1 : 0.4,
          }}
        >
          <SmallRabbit size={18} color="white" />
          <span>Add Habbit</span>
        </button>
      </div>
    </div>
  );
}

// ───────────────────────────────────────
// Detail View
// ───────────────────────────────────────
function DetailView({ habit, onBack, onMarkDone, onEdit, onDelete, confirmDelete, onConfirmDelete, onCancelDelete }) {
  const urgency = getUrgency(habit.lastDone, habit.cadenceDays);
  const catColor = CATEGORY_COLORS[habit.category] || PASTEL.textMuted;
  const history = [...(habit.history || [])].reverse();

  return (
    <div style={styles.view}>
      <div style={styles.navBar}>
        <button onClick={onBack} style={styles.backBtn}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PASTEL.text} strokeWidth="2" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>
        <button onClick={onEdit} style={styles.editBtn}>Edit</button>
      </div>

      <div style={styles.detailHeader}>
        <div style={{
          ...styles.urgencyDot,
          background: urgencyColor(urgency),
          boxShadow: `0 0 12px ${urgencyColor(urgency)}40`,
        }} />
        <h2 style={styles.detailName}>{habit.name}</h2>
        <div style={styles.detailMeta}>
          <span style={{
            ...styles.categoryBadge,
            background: catColor + "30",
            color: PASTEL.text,
            fontSize: 13,
            padding: "4px 12px",
          }}>
            {habit.category}
          </span>
          {habit.cadenceDays && (
            <span style={{ ...styles.cadenceText, fontSize: 13 }}>
              {cadenceLabel(habit.cadenceDays)}
            </span>
          )}
        </div>
      </div>

      {/* Big time display */}
      <div style={styles.bigTime}>
        <div style={styles.bigTimeLabel}>Last done</div>
        <div style={styles.bigTimeValue}>
          {habit.lastDone ? timeAgo(habit.lastDone) : "never"}
        </div>
        {habit.lastDone && (
          <div style={styles.bigTimeDate}>
            {new Date(habit.lastDone).toLocaleDateString("en-US", {
              weekday: "short", month: "short", day: "numeric", year: "numeric"
            })}
          </div>
        )}
      </div>

      <button onClick={onMarkDone} style={styles.bigDoneBtn}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span>I just did this</span>
      </button>

      {/* History */}
      {history.length > 0 && (
        <div style={styles.historySection}>
          <h3 style={styles.historyTitle}>History</h3>
          <div style={styles.historyList}>
            {history.slice(0, 20).map((date, i) => (
              <div key={i} style={styles.historyItem}>
                <div style={styles.historyDot} />
                <div>
                  <div style={styles.historyDate}>
                    {new Date(date).toLocaleDateString("en-US", {
                      weekday: "short", month: "short", day: "numeric",
                    })}
                  </div>
                  <div style={styles.historyTime}>
                    {new Date(date).toLocaleTimeString("en-US", {
                      hour: "numeric", minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete */}
      <div style={styles.dangerZone}>
        {confirmDelete ? (
          <div style={styles.confirmRow}>
            <span style={{ color: PASTEL.danger, fontSize: 14, fontWeight: 500 }}>
              Delete "{habit.name}"?
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={onCancelDelete} style={styles.cancelBtn}>Cancel</button>
              <button onClick={onConfirmDelete} style={styles.deleteConfirmBtn}>Delete</button>
            </div>
          </div>
        ) : (
          <button onClick={onDelete} style={styles.deleteBtn}>
            Delete this habbit
          </button>
        )}
      </div>
    </div>
  );
}

// ───────────────────────────────────────
// Edit View
// ───────────────────────────────────────
function EditView({ habit, onSave, onBack }) {
  const [name, setName] = useState(habit.name);
  const [category, setCategory] = useState(habit.category);
  const [cadenceDays, setCadenceDays] = useState(habit.cadenceDays);

  return (
    <div style={styles.view}>
      <div style={styles.navBar}>
        <button onClick={onBack} style={styles.backBtn}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PASTEL.text} strokeWidth="2" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>
        <SmallRabbit size={24} color={PASTEL.pinkLight} />
      </div>

      <div style={styles.formSection}>
        <h2 style={styles.formTitle}>Edit Habbit</h2>

        <label style={styles.label}>Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={styles.input}
        />

        <label style={styles.label}>Category</label>
        <div style={styles.chipRow}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                ...styles.chip,
                background: category === cat ? CATEGORY_COLORS[cat] : "transparent",
                border: `1.5px solid ${CATEGORY_COLORS[cat]}`,
                color: category === cat ? PASTEL.text : PASTEL.textLight,
                fontWeight: category === cat ? 600 : 400,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <label style={styles.label}>Typical cadence</label>
        <div style={styles.chipRow}>
          {CADENCE_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              onClick={() => setCadenceDays(opt.value)}
              style={{
                ...styles.chip,
                background: cadenceDays === opt.value ? PASTEL.lavender : "transparent",
                border: `1.5px solid ${cadenceDays === opt.value ? PASTEL.lavender : PASTEL.textMuted}`,
                color: cadenceDays === opt.value ? PASTEL.text : PASTEL.textLight,
                fontWeight: cadenceDays === opt.value ? 600 : 400,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => onSave({ name: name.trim(), category, cadenceDays })}
          disabled={!name.trim()}
          style={{
            ...styles.primaryBtn,
            opacity: name.trim() ? 1 : 0.4,
          }}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}

// ───────────────────────────────────────
// Styles
// ───────────────────────────────────────
const styles = {
  container: {
    minHeight: "100vh",
    background: PASTEL.bg,
    display: "flex",
    justifyContent: "center",
    fontFamily: "'Nunito', 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    WebkitFontSmoothing: "antialiased",
  },
  app: {
    width: "100%",
    maxWidth: 480,
    minHeight: "100vh",
    position: "relative",
    background: PASTEL.bg,
  },
  view: {
    padding: "0 20px 100px",
  },
  toast: {
    position: "fixed",
    top: 20,
    left: "50%",
    transform: "translateX(-50%)",
    background: PASTEL.text,
    color: "white",
    padding: "10px 24px",
    borderRadius: 20,
    fontSize: 14,
    fontWeight: 600,
    zIndex: 100,
    boxShadow: `0 8px 24px ${PASTEL.shadow}`,
    animation: "slideDown 0.3s ease",
  },
  // Header
  header: {
    paddingTop: 52,
    paddingBottom: 12,
    position: "sticky",
    top: 0,
    background: PASTEL.bg,
    zIndex: 10,
  },
  headerTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    color: PASTEL.text,
    margin: 0,
    letterSpacing: "-0.5px",
  },
  subtitle: {
    fontSize: 13,
    color: PASTEL.textMuted,
    margin: 0,
    fontWeight: 500,
    fontStyle: "italic",
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    background: PASTEL.pink,
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: `0 4px 16px ${PASTEL.pink}60`,
    transition: "transform 0.15s ease",
  },
  pills: {
    display: "flex",
    gap: 8,
    marginTop: 16,
    overflowX: "auto",
    paddingBottom: 4,
    WebkitOverflowScrolling: "touch",
  },
  pill: {
    padding: "6px 14px",
    borderRadius: 16,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.15s ease",
    fontFamily: "inherit",
  },
  // Empty
  empty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 700,
    color: PASTEL.textLight,
    margin: 0,
  },
  emptySubtext: {
    fontSize: 14,
    color: PASTEL.textMuted,
    margin: 0,
  },
  // Cards
  cardList: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    paddingTop: 12,
  },
  card: {
    background: PASTEL.card,
    borderRadius: 16,
    padding: "14px 16px",
    cursor: "pointer",
    boxShadow: `0 2px 12px ${PASTEL.shadow}`,
    transition: "transform 0.12s ease, box-shadow 0.12s ease",
    animation: "fadeUp 0.4s ease both",
  },
  cardContent: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  cardTop: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  cardName: {
    fontSize: 16,
    fontWeight: 700,
    color: PASTEL.text,
    lineHeight: 1.3,
  },
  cardMeta: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  categoryBadge: {
    fontSize: 11,
    fontWeight: 600,
    padding: "2px 8px",
    borderRadius: 8,
    letterSpacing: "0.3px",
  },
  cadenceText: {
    fontSize: 12,
    color: PASTEL.textMuted,
    fontWeight: 500,
  },
  doneBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    background: PASTEL.pinkLight + "60",
    border: `1.5px solid ${PASTEL.pinkLight}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    transition: "all 0.15s ease",
  },
  cardBottom: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeAgo: {
    fontSize: 14,
    color: PASTEL.textLight,
    fontWeight: 600,
  },
  // Nav
  navBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 52,
    paddingBottom: 12,
  },
  backBtn: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    background: "none",
    border: "none",
    color: PASTEL.text,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    padding: "8px 0",
    fontFamily: "inherit",
  },
  editBtn: {
    background: "none",
    border: `1.5px solid ${PASTEL.textMuted}`,
    color: PASTEL.textLight,
    fontSize: 13,
    fontWeight: 600,
    padding: "6px 16px",
    borderRadius: 12,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  // Form
  formSection: {
    paddingTop: 8,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 800,
    color: PASTEL.text,
    margin: "0 0 4px",
  },
  formSubtitle: {
    fontSize: 14,
    color: PASTEL.textMuted,
    margin: "0 0 24px",
    fontWeight: 500,
  },
  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 700,
    color: PASTEL.textLight,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    fontSize: 16,
    border: `2px solid ${PASTEL.pinkLight}`,
    borderRadius: 14,
    outline: "none",
    color: PASTEL.text,
    fontFamily: "inherit",
    fontWeight: 500,
    marginBottom: 20,
    boxSizing: "border-box",
    background: "white",
    transition: "border-color 0.15s ease",
  },
  chipRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  chip: {
    padding: "8px 14px",
    borderRadius: 12,
    fontSize: 13,
    cursor: "pointer",
    transition: "all 0.15s ease",
    fontFamily: "inherit",
  },
  primaryBtn: {
    width: "100%",
    padding: "16px",
    borderRadius: 16,
    background: PASTEL.pink,
    border: "none",
    color: "white",
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    boxShadow: `0 4px 16px ${PASTEL.pink}50`,
    fontFamily: "inherit",
    marginTop: 8,
    transition: "opacity 0.15s ease",
  },
  // Detail
  detailHeader: {
    textAlign: "center",
    paddingBottom: 16,
  },
  urgencyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    margin: "0 auto 12px",
  },
  detailName: {
    fontSize: 24,
    fontWeight: 800,
    color: PASTEL.text,
    margin: "0 0 8px",
  },
  detailMeta: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  bigTime: {
    background: PASTEL.card,
    borderRadius: 20,
    padding: "28px 20px",
    textAlign: "center",
    boxShadow: `0 4px 20px ${PASTEL.shadow}`,
    marginBottom: 16,
  },
  bigTimeLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: PASTEL.textMuted,
    textTransform: "uppercase",
    letterSpacing: "1px",
    marginBottom: 8,
  },
  bigTimeValue: {
    fontSize: 32,
    fontWeight: 800,
    color: PASTEL.text,
    lineHeight: 1.2,
  },
  bigTimeDate: {
    fontSize: 13,
    color: PASTEL.textMuted,
    marginTop: 8,
    fontWeight: 500,
  },
  bigDoneBtn: {
    width: "100%",
    padding: "16px",
    borderRadius: 16,
    background: PASTEL.pink,
    border: "none",
    color: "white",
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    boxShadow: `0 4px 16px ${PASTEL.pink}50`,
    fontFamily: "inherit",
    marginBottom: 28,
  },
  // History
  historySection: {
    marginBottom: 32,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: PASTEL.textLight,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: 12,
  },
  historyList: {
    display: "flex",
    flexDirection: "column",
    gap: 0,
    borderLeft: `2px solid ${PASTEL.pinkLight}`,
    marginLeft: 6,
    paddingLeft: 16,
  },
  historyItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 0",
    position: "relative",
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    background: PASTEL.pink,
    position: "absolute",
    left: -21,
  },
  historyDate: {
    fontSize: 14,
    fontWeight: 600,
    color: PASTEL.text,
  },
  historyTime: {
    fontSize: 12,
    color: PASTEL.textMuted,
  },
  // Danger zone
  dangerZone: {
    paddingTop: 8,
    borderTop: `1px solid ${PASTEL.pinkLight}40`,
  },
  deleteBtn: {
    background: "none",
    border: "none",
    color: PASTEL.danger,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    padding: "12px 0",
    fontFamily: "inherit",
  },
  confirmRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 0",
  },
  cancelBtn: {
    background: "none",
    border: `1.5px solid ${PASTEL.textMuted}`,
    color: PASTEL.textLight,
    fontSize: 13,
    fontWeight: 600,
    padding: "6px 16px",
    borderRadius: 10,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  deleteConfirmBtn: {
    background: PASTEL.danger,
    border: "none",
    color: "white",
    fontSize: 13,
    fontWeight: 600,
    padding: "6px 16px",
    borderRadius: 10,
    cursor: "pointer",
    fontFamily: "inherit",
  },
};

// Inject keyframes + font
if (typeof document !== "undefined") {
  const styleEl = document.createElement("style");
  styleEl.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap');
    
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideDown {
      from { opacity: 0; transform: translate(-50%, -20px); }
      to { opacity: 1; transform: translate(-50%, 0); }
    }
    
    input:focus {
      border-color: #FFB5C2 !important;
      box-shadow: 0 0 0 3px rgba(255, 181, 194, 0.2) !important;
    }
    
    button:active {
      transform: scale(0.97) !important;
    }

    * { -webkit-tap-highlight-color: transparent; }
    
    ::-webkit-scrollbar { width: 0; height: 0; }
  `;
  document.head.appendChild(styleEl);
}
