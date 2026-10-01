export default function Field({ name, error, children }) {
    return (
        <div className="field">
            <label>{name}</label>
            {children}
            {error && <p className="error">{error}</p>}
        </div>
    );
}