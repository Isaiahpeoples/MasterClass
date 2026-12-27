import PurchaseConfirmationEmail from "@/emails/PurchaseConfirmationEmail";
import ProPlanActivatedEmail from "@/emails/ProPlanActivatedEmail";
import WelcomeEmail from "@/emails/WelcomeEmail";
import resend from "@/lib/resend";

const PRODUCTION_APP_URL = "https://master-class.dev";

export function getResendFromEmail() {
	return process.env.RESEND_FROM_EMAIL || "MasterClass <no-reply@master-class.dev>";
}

export function getEmailAppUrl() {
	const configured = process.env.EMAIL_APP_URL || process.env.NEXT_PUBLIC_APP_URL || PRODUCTION_APP_URL;

	try {
		const url = new URL(configured);
		if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
			return PRODUCTION_APP_URL;
		}

		return url.origin;
	} catch {
		return PRODUCTION_APP_URL;
	}
}

export function toAbsoluteImageUrl(imageUrl: string, appUrl = getEmailAppUrl()) {
	if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
		try {
			const url = new URL(imageUrl);
			if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
				return `${appUrl}${url.pathname}${url.search}`;
			}
		} catch {
			return imageUrl;
		}

		return imageUrl;
	}

	return `${appUrl}${imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`}`;
}

export async function sendPurchaseConfirmationEmail({
	to,
	customerName,
	courseTitle,
	courseImage,
	courseUrl,
	purchaseAmount,
}: {
	to: string;
	customerName: string;
	courseTitle: string;
	courseImage: string;
	courseUrl: string;
	purchaseAmount: number;
}) {
	return resend.emails.send({
		from: getResendFromEmail(),
		to: [to],
		subject: "Purchase Confirmed",
		react: PurchaseConfirmationEmail({
			customerName,
			courseTitle,
			courseImage,
			courseUrl,
			purchaseAmount,
		}),
	});
}

export async function sendProPlanActivatedEmail({
	to,
	name,
	planType,
	currentPeriodStart,
	currentPeriodEnd,
	url,
}: {
	to: string;
	name: string;
	planType: string;
	currentPeriodStart: number;
	currentPeriodEnd: number;
	url: string;
}) {
	return resend.emails.send({
		from: getResendFromEmail(),
		to: [to],
		subject: "Welcome to MasterClass Pro!",
		react: ProPlanActivatedEmail({
			name,
			planType,
			currentPeriodStart,
			currentPeriodEnd,
			url,
		}),
	});
}

export async function sendWelcomeEmail({
	to,
	name,
	url,
}: {
	to: string;
	name: string;
	url: string;
}) {
	return resend.emails.send({
		from: getResendFromEmail(),
		to: [to],
		subject: "Welcome to MasterClass!",
		react: WelcomeEmail({ name, url }),
	});
}
