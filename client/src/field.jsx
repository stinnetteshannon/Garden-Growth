// shortcut for structure in registration, used from prof repo

export default function Field({ name, error, children }) {
    return (
        <div className="field">
             <label htmlFor={children.props.id}>{name}</label>
            {children}
            {error && <p className="error">{error}</p>}
        </div>
    );
}