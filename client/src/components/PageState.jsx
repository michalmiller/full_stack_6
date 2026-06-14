export function Loader() {
  return <div className="state-box">טוען נתונים...</div>;
}

export function EmptyState({ text = 'אין נתונים להצגה' }) {
  return <div className="state-box">{text}</div>;
}

export function ErrorState({ text = 'אירעה שגיאה, נסי שוב' }) {
  return <div className="state-box error">{text}</div>;
}
