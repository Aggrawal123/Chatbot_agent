import { useEffect, useState } from "react";
import socket from "../socket";
import WaitingList from "../components/WaitingList";
import ChatWindow from "../components/ChatWindow";

export default function AgentDashboard() {
    const [waitingUsers, setWaitingUsers] = useState([]);
    const [activeUser, setActiveUser] = useState(null);

    useEffect(() => {
        // Agent joins agent room
        socket.emit("join_agent");

        // Listen for waiting candidates
        socket.on("candidate_waiting", (data) => {
            setWaitingUsers((prev) => [...prev, data]);
        });

        return () => {
            socket.off("candidate_waiting");
        };
    }, []);

    const joinChat = (user) => {
        setActiveUser(user);
        setWaitingUsers((prev) =>
            prev.filter((u) => u.userId !== user.userId)
        );
    };

    return (
        <div className="dashboard">
            <WaitingList users={waitingUsers} onJoin={joinChat} />
            {activeUser && <ChatWindow user={activeUser} />}
        </div>
    );
}
