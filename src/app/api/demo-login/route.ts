import { NextResponse } from "next/server";
import { ensureDemoUser } from "@/lib/ensureDemoUser";

export async function POST() {
	try {
		const ticket = await ensureDemoUser();
		return NextResponse.json({ ticket });
	} catch (error) {
		console.error("Failed to start demo session:", error);
		return NextResponse.json({ error: "Unable to start the demo session." }, { status: 500 });
	}
}
