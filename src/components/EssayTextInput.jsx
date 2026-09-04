export default function EssayTextInput({ value, onChange }) {
  return (
    <div className="text-input-panel">
      <label className="field-label" htmlFor="essay-text">
        Tvoje besedilo
      </label>
      <textarea
        id="essay-text"
        className="textarea essay-textarea"
        rows={12}
        value={value}
        placeholder="Sem prilepi svoj esej …"
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
