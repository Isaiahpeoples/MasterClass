"use client";

import { useUser } from "@clerk/nextjs";
import { useAction, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect, useRef } from "react";

export default function SyncCurrentUser() {
	const { user, isLoaded } = useUser();
	const currentUser = useQuery(api.users.getCurrentUser, user ? {} : "skip");
	const syncCurrentUser = useAction(api.stripe.syncCurrentUser);
	const syncing = useRef(false);

	useEffect(() => {
		if (!isLoaded || !user || currentUser === undefined || currentUser || syncing.current) {
			return;
		}

		syncing.current = true;
		syncCurrentUser({})
			.catch((error) => {
				console.error("Failed to sync the signed-in user:", error);
			})
			.finally(() => {
				syncing.current = false;
			});
	}, [currentUser, isLoaded, syncCurrentUser, user]);

	return null;
}
