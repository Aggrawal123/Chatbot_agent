export default function WaitingList({ users, onJoin }) {
    return (
        <div className="waiting-list">
            <h2>🕒 Waiting Queue</h2>

            <div className="waiting-list__content">
                {users.length === 0 && (
                    <div className="empty-state">
                        <p>No candidates waiting...</p>
                    </div>
                )}

                {users.map((user) => (
                    <div key={user.userId} className="user-card">
                        <div className="user-card__info">
                            <div className="user-card__name"><strong>Name:</strong> {user.name || "Unknown"}</div>
                            <div className="user-card__phone"><strong>Contact No:</strong> {user.phone || "No Phone"}</div>
                        </div>
                        <button className="user-card__btn" onClick={() => onJoin(user)}>
                            Start Chat
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
