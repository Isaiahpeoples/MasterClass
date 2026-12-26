export type CourseLesson = {
	id: string;
	title: string;
	duration: string;
	summary: string;
	notes: string[];
};

export type CourseModule = {
	id: string;
	title: string;
	lessons: CourseLesson[];
};

export const PLACEHOLDER_VIDEO_SRC = "/videos/placeholder-lesson.mp4";

export type CourseContent = {
	videoSrc: string;
	level: string;
	duration: string;
	outcomes: string[];
	modules: CourseModule[];
	resources: string[];
};

const DEFAULT_CONTENT: CourseContent = {
	videoSrc: PLACEHOLDER_VIDEO_SRC,
	level: "Intermediate",
	duration: "3 hours",
	outcomes: ["Follow a project-based build", "Apply the core concepts", "Ship a working demo"],
	modules: [
		{
			id: "intro",
			title: "Getting started",
			lessons: [
				{
					id: "setup",
					title: "Project setup",
					duration: "12 min",
					summary: "Prepare the workspace and understand the finished app.",
					notes: ["Install the required tools", "Create the project structure", "Run the starter app"],
				},
			],
		},
	],
	resources: ["Course notes", "Project checklist", "Deployment guide"],
};

export const COURSE_CONTENT: Record<string, CourseContent> = {
	"Golang for Node.js Developers": {
		videoSrc: PLACEHOLDER_VIDEO_SRC,
		level: "Intermediate",
		duration: "4.5 hours",
		outcomes: [
			"Build a Go API that a React frontend can consume",
			"Replace common Node.js patterns with Go equivalents",
			"Deploy a full-stack Go and React application",
		],
		modules: [
			{
				id: "go-foundations",
				title: "Go foundations for JavaScript developers",
				lessons: [
					{
						id: "why-go",
						title: "Why Go after Node.js",
						duration: "14 min",
						summary: "Compare the runtime model, typing, and tooling you already know.",
						notes: [
							"Go compiles to a single binary, which simplifies deploys.",
							"Use structs and interfaces instead of loosely typed objects.",
							"The standard library covers HTTP, JSON, and testing without a large framework.",
						],
					},
					{
						id: "tooling",
						title: "Modules, packages, and the Go toolchain",
						duration: "18 min",
						summary: "Create a module, organize packages, and run the app locally.",
						notes: [
							"Initialize the project with go mod init.",
							"Keep HTTP handlers, models, and config in separate packages.",
							"Use go run and go test as the default feedback loop.",
						],
					},
				],
			},
			{
				id: "api",
				title: "Building the API",
				lessons: [
					{
						id: "http",
						title: "HTTP handlers and JSON responses",
						duration: "22 min",
						summary: "Create routes, parse request bodies, and return typed JSON.",
						notes: [
							"Decode JSON into structs and validate required fields.",
							"Return consistent error payloads for the React client.",
							"Keep handlers thin and move persistence into a store package.",
						],
					},
					{
						id: "react-client",
						title: "Connecting the React frontend",
						duration: "20 min",
						summary: "Fetch API data, handle loading states, and submit forms.",
						notes: [
							"Point the React app at the Go API origin.",
							"Share TypeScript types that match the JSON contract.",
							"Show empty, loading, and error states in the UI.",
						],
					},
				],
			},
			{
				id: "ship",
				title: "Deploy and next steps",
				lessons: [
					{
						id: "deploy",
						title: "Build and deploy the full-stack app",
						duration: "16 min",
						summary: "Compile the Go binary, serve the frontend, and verify production.",
						notes: [
							"Build the frontend first, then embed or serve the static files.",
							"Set environment variables for ports and allowed origins.",
							"Confirm health checks and API routes after deploy.",
						],
					},
				],
			},
		],
		resources: [
			"Go module starter layout",
			"API route checklist",
			"React fetch helper notes",
			"Production environment checklist",
		],
	},
	"GraphQL Crash Course": {
		videoSrc: PLACEHOLDER_VIDEO_SRC,
		level: "Beginner",
		duration: "3 hours",
		outcomes: [
			"Design a GraphQL schema for a MERN app",
			"Write queries, mutations, and subscriptions",
			"Avoid over-fetching with a typed client",
		],
		modules: [
			{
				id: "schema",
				title: "Schema and resolvers",
				lessons: [
					{
						id: "schema-basics",
						title: "Types, queries, and mutations",
						duration: "16 min",
						summary: "Model the data graph and implement the first resolvers.",
						notes: [
							"Start with the product types the UI actually needs.",
							"Keep resolvers focused on one field or operation.",
							"Return useful errors instead of silent nulls.",
						],
					},
					{
						id: "mern",
						title: "Connecting GraphQL to MongoDB",
						duration: "20 min",
						summary: "Load documents in resolvers and persist new records.",
						notes: [
							"Map MongoDB documents to GraphQL types.",
							"Use IDs consistently between the database and schema.",
							"Validate mutation input before writing.",
						],
					},
				],
			},
			{
				id: "client",
				title: "Client queries and realtime updates",
				lessons: [
					{
						id: "queries",
						title: "Fetching exactly the fields you need",
						duration: "15 min",
						summary: "Write client queries and keep the UI in sync with cache updates.",
						notes: [
							"Request only the fields rendered on the page.",
							"Handle loading and GraphQL error states separately.",
							"Refetch or update the cache after mutations.",
						],
					},
					{
						id: "subscriptions",
						title: "Realtime subscriptions",
						duration: "18 min",
						summary: "Push live updates to connected clients.",
						notes: [
							"Use subscriptions for events the UI should reflect immediately.",
							"Authenticate subscription connections the same way as queries.",
							"Clean up listeners when a component unmounts.",
						],
					},
				],
			},
		],
		resources: ["Schema design worksheet", "Query and mutation examples", "Subscription checklist"],
	},
	"Full Stack Social Media App": {
		videoSrc: PLACEHOLDER_VIDEO_SRC,
		level: "Intermediate",
		duration: "6 hours",
		outcomes: [
			"Build authenticated social feeds and profiles",
			"Add likes, comments, and image uploads",
			"Keep the UI responsive with realtime updates",
		],
		modules: [
			{
				id: "core",
				title: "App foundation",
				lessons: [
					{
						id: "auth-feed",
						title: "Auth, profiles, and the home feed",
						duration: "24 min",
						summary: "Create accounts, profiles, and a chronological feed.",
						notes: [
							"Protect write routes with authenticated sessions.",
							"Store profile fields separately from credentials.",
							"Paginate the feed so the first load stays fast.",
						],
					},
					{
						id: "posts",
						title: "Creating posts with image uploads",
						duration: "22 min",
						summary: "Accept post text, upload images, and render them in the feed.",
						notes: [
							"Validate file type and size before upload.",
							"Save the hosted image URL on the post document.",
							"Show upload progress in the composer.",
						],
					},
				],
			},
			{
				id: "social",
				title: "Interactions",
				lessons: [
					{
						id: "engagement",
						title: "Likes, comments, and follows",
						duration: "20 min",
						summary: "Add the social graph and engagement actions.",
						notes: [
							"Make like and follow actions idempotent.",
							"Load comment threads on demand.",
							"Update counts optimistically, then reconcile with the server.",
						],
					},
					{
						id: "realtime",
						title: "Realtime notifications",
						duration: "18 min",
						summary: "Notify users when someone interacts with their posts.",
						notes: [
							"Emit events after the write succeeds.",
							"Mark notifications as read from the client.",
							"Keep the notification list scoped to the signed-in user.",
						],
					},
				],
			},
		],
		resources: ["Data model notes", "Upload checklist", "Realtime event list"],
	},
	"Advanced MERN Authentication": {
		videoSrc: PLACEHOLDER_VIDEO_SRC,
		level: "Advanced",
		duration: "4 hours",
		outcomes: [
			"Implement email verification and password recovery",
			"Harden sessions, cookies, and password storage",
			"Protect routes on both the API and the client",
		],
		modules: [
			{
				id: "accounts",
				title: "Account lifecycle",
				lessons: [
					{
						id: "signup",
						title: "Signup, hashing, and email verification",
						duration: "20 min",
						summary: "Create accounts safely and confirm email ownership.",
						notes: [
							"Hash passwords with a modern algorithm and unique salts.",
							"Send a time-limited verification token.",
							"Block unverified accounts from sensitive actions.",
						],
					},
					{
						id: "recovery",
						title: "Password reset and session recovery",
						duration: "18 min",
						summary: "Let users recover access without exposing account details.",
						notes: [
							"Always return a generic reset response.",
							"Expire reset tokens after a short window.",
							"Invalidate existing sessions after a password change.",
						],
					},
				],
			},
			{
				id: "hardening",
				title: "Security hardening",
				lessons: [
					{
						id: "sessions",
						title: "Cookies, CSRF, and protected routes",
						duration: "19 min",
						summary: "Keep sessions secure across the MERN stack.",
						notes: [
							"Use HTTP-only cookies for session tokens.",
							"Check auth on the server even if the UI hides a button.",
							"Rate-limit login and reset endpoints.",
						],
					},
				],
			},
		],
		resources: ["Auth flow diagram", "Security checklist", "Email template notes"],
	},
	"Build an E-commerce Store": {
		videoSrc: PLACEHOLDER_VIDEO_SRC,
		level: "Intermediate",
		duration: "5 hours",
		outcomes: [
			"Build a Next.js catalog, cart, and checkout flow",
			"Use server rendering for product pages",
			"Connect payments and order confirmation",
		],
		modules: [
			{
				id: "storefront",
				title: "Storefront",
				lessons: [
					{
						id: "catalog",
						title: "Catalog, product pages, and search",
						duration: "21 min",
						summary: "Render products with Next.js and keep pages shareable.",
						notes: [
							"Use server rendering for product details and metadata.",
							"Keep cart state on the client until checkout.",
							"Handle missing products with a not-found page.",
						],
					},
					{
						id: "cart",
						title: "Cart and checkout",
						duration: "23 min",
						summary: "Collect items, calculate totals, and start payment.",
						notes: [
							"Recalculate prices on the server before charging.",
							"Create a checkout session with the current cart.",
							"Show a confirmation page after a successful payment.",
						],
					},
				],
			},
			{
				id: "ops",
				title: "Orders and launch",
				lessons: [
					{
						id: "orders",
						title: "Orders, webhooks, and admin basics",
						duration: "17 min",
						summary: "Record paid orders and keep inventory in sync.",
						notes: [
							"Fulfill orders from verified payment events.",
							"Store the payment ID with each order.",
							"Give customers a simple order history view.",
						],
					},
				],
			},
		],
		resources: ["Product schema notes", "Checkout checklist", "Webhook event list"],
	},
	"Build Your Own Twitter Clone": {
		videoSrc: PLACEHOLDER_VIDEO_SRC,
		level: "Advanced",
		duration: "5.5 hours",
		outcomes: [
			"Model tweets, follows, and timelines in TypeScript",
			"Build a typed API and React client",
			"Add realtime updates without losing type safety",
		],
		modules: [
			{
				id: "typed-core",
				title: "Typed application core",
				lessons: [
					{
						id: "models",
						title: "Domain models and shared types",
						duration: "18 min",
						summary: "Define users, posts, and timeline contracts.",
						notes: [
							"Share types between the API and the client.",
							"Use branded IDs or explicit string aliases.",
							"Keep create and update payloads separate from stored records.",
						],
					},
					{
						id: "timeline",
						title: "Posting and building the timeline",
						duration: "22 min",
						summary: "Create posts and assemble a following feed.",
						notes: [
							"Validate post length on the server.",
							"Query the timeline from the follow graph.",
							"Paginate with a stable cursor.",
						],
					},
				],
			},
			{
				id: "realtime-ts",
				title: "Realtime TypeScript features",
				lessons: [
					{
						id: "live",
						title: "Live updates and optimistic UI",
						duration: "19 min",
						summary: "Push new posts to the timeline and keep the UI snappy.",
						notes: [
							"Insert optimistic posts, then replace them with server records.",
							"Type realtime events as a discriminated union.",
							"Ignore events for timelines the user is not viewing.",
						],
					},
				],
			},
		],
		resources: ["Type contracts", "Timeline query notes", "Realtime event union"],
	},
	"Build a Netflix Clone": {
		videoSrc: PLACEHOLDER_VIDEO_SRC,
		level: "Beginner",
		duration: "3.5 hours",
		outcomes: [
			"Build a React movie catalog with reusable components",
			"Fetch and display titles from a movie API",
			"Manage UI state for rows, details, and playback",
		],
		modules: [
			{
				id: "react-ui",
				title: "React interface",
				lessons: [
					{
						id: "layout",
						title: "Hero, rows, and movie cards",
						duration: "17 min",
						summary: "Compose the browse experience from reusable components.",
						notes: [
							"Keep movie cards presentational.",
							"Load each row from a dedicated request or selector.",
							"Use skeletons while posters are loading.",
						],
					},
					{
						id: "api",
						title: "Movie API data and details",
						duration: "20 min",
						summary: "Fetch titles, open a details view, and handle missing artwork.",
						notes: [
							"Store the API key in environment variables.",
							"Normalize API responses before they reach the UI.",
							"Fall back to a placeholder image when artwork is missing.",
						],
					},
				],
			},
			{
				id: "playback",
				title: "Playback and polish",
				lessons: [
					{
						id: "player",
						title: "Trailer playback and responsive layout",
						duration: "15 min",
						summary: "Open a player view and keep the catalog usable on mobile.",
						notes: [
							"Pause browsing video when the player opens.",
							"Make rows horizontally scrollable on small screens.",
							"Keep focus states visible for keyboard users.",
						],
					},
				],
			},
		],
		resources: ["Component map", "API response notes", "Responsive layout checklist"],
	},
};

export function getCourseContent(title: string): CourseContent {
	return COURSE_CONTENT[title] ?? DEFAULT_CONTENT;
}

export function getCourseLessons(content: CourseContent) {
	return content.modules.flatMap((module) =>
		module.lessons.map((lesson) => ({
			...lesson,
			moduleId: module.id,
			moduleTitle: module.title,
		}))
	);
}

export function buildCourseMaterials(title: string, description: string, content: CourseContent) {
	const lines = [
		`MasterClass course materials`,
		title,
		"",
		description,
		"",
		`Level: ${content.level}`,
		`Duration: ${content.duration}`,
		"",
		"What you will learn",
		...content.outcomes.map((outcome) => `- ${outcome}`),
		"",
		"Syllabus",
	];

	for (const courseModule of content.modules) {
		lines.push("", courseModule.title);
		for (const lesson of courseModule.lessons) {
			lines.push(`- ${lesson.title} (${lesson.duration})`);
			lines.push(`  ${lesson.summary}`);
			for (const note of lesson.notes) {
				lines.push(`  * ${note}`);
			}
		}
	}

	lines.push("", "Resources", ...content.resources.map((resource) => `- ${resource}`), "");
	return lines.join("\n");
}
