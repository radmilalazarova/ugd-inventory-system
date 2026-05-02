// src/hooks/useSignalR.js
import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";

export function useSignalR(censusId) {
    const connectionRef = useRef(null);
    const [progress, setProgress] = useState(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (!censusId) return;

        // Kreiraj SignalR konekcija
        const connection = new signalR.HubConnectionBuilder()
            .withUrl("http://localhost:5167/hubs/census", {
                // Za mock rezim - bez token
                skipNegotiation: false,
            })
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Warning)
            .build();

        // Slusaj za real-time updates
        connection.on("CensusProgressUpdated", (data) => {
            if (data.censusId === censusId) {
                setProgress(data);
            }
        });

        // Povrzuvanje
        connection.start()
            .then(() => {
                setIsConnected(true);
                connection.invoke("JoinCensusGroup", censusId);
            })
            .catch(() => {
                // Vo mock rezim - normalno e da ne se povrzuva
                setIsConnected(false);
            });

        connectionRef.current = connection;

        // Cleanup pri unmount
        return () => {
            connection.invoke("LeaveCensusGroup", censusId)
                .catch(() => { })
                .finally(() => connection.stop());
        };
    }, [censusId]);

    return { progress, isConnected };
}