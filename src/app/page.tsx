import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";
import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ArrowRight, CreditCard, PlayCircle, ShieldCheck } from "lucide-react";
import CourseCard from "@/components/CourseCard";

export default async function Home() {
	const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
	const courses = await convex.query(api.courses.getCourses);

	return (
		<div className='flex flex-col min-h-screen'>
			<main className='flex-grow container mx-auto px-4 py-16'>
				<div className='text-center mb-12'>
					<p className='text-sm font-semibold tracking-wide uppercase text-purple-600 mb-3'>
						Learn by building
					</p>
					<h1 className='text-4xl font-extrabold tracking-tight lg:text-5xl mb-4'>
						Forge Your Path in Modern Development
					</h1>
					<p className='text-xl text-muted-foreground max-w-2xl mx-auto'>
						Master fullstack skills through engaging, project-based learning. Unlock your potential with
						MasterClass.
					</p>
					<div className='flex flex-col sm:flex-row items-center justify-center gap-3 mt-8'>
						<Link href='/courses'>
							<Button size='lg'>
								Browse Courses
								<ArrowRight className='ml-2 h-4 w-4' />
							</Button>
						</Link>
						<SignedIn>
							<Link href='/pro'>
								<Button size='lg' variant='outline'>
									View Pro Plans
								</Button>
							</Link>
						</SignedIn>
					</div>
					<SignedOut>
						<p className='text-sm text-muted-foreground mt-4'>
							Use Demo User in the navigation bar to explore checkout instantly.
						</p>
					</SignedOut>
				</div>

				<div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-16'>
					<div className='rounded-xl border bg-white/80 p-5'>
						<PlayCircle className='size-6 text-purple-600 mb-3' />
						<h2 className='font-semibold mb-1'>Project-based courses</h2>
						<p className='text-sm text-muted-foreground'>
							Buy a single course or unlock the full catalog with Pro.
						</p>
					</div>
					<div className='rounded-xl border bg-white/80 p-5'>
						<CreditCard className='size-6 text-purple-600 mb-3' />
						<h2 className='font-semibold mb-1'>Simple checkout</h2>
						<p className='text-sm text-muted-foreground'>
							One-time purchases, monthly plans, and yearly billing in one place.
						</p>
					</div>
					<div className='rounded-xl border bg-white/80 p-5'>
						<ShieldCheck className='size-6 text-purple-600 mb-3' />
						<h2 className='font-semibold mb-1'>Demo-ready access</h2>
						<p className='text-sm text-muted-foreground'>
							Sign in with one click and complete a test purchase without extra setup.
						</p>
					</div>
				</div>

				<div className='flex items-end justify-between mb-6'>
					<div>
						<h2 className='text-2xl font-bold'>Featured courses</h2>
						<p className='text-muted-foreground'>Start with a few of the most popular builds.</p>
					</div>
					<Link href='/courses' className='text-sm font-medium text-purple-600 hover:underline'>
						View all
					</Link>
				</div>

				<div className='grid grid-cols-1 md:grid-cols-3 gap-8 mb-16'>
					{courses.slice(0, 3).map((course) => (
						<CourseCard key={course._id} course={course} />
					))}
				</div>

				<div className='text-center rounded-2xl border bg-white/80 px-6 py-12'>
					<h2 className='text-3xl font-bold mb-3'>Go Pro and unlock every course</h2>
					<p className='text-muted-foreground mb-6 max-w-xl mx-auto'>
						Monthly and yearly plans include the full catalog, community access, and billing management.
					</p>
					<Link href='/pro'>
						<Button size='lg' className='group hover:bg-purple-600 transition-colors duration-300'>
							Explore Pro Plans
							<ArrowRight className='ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform' />
						</Button>
					</Link>
				</div>
			</main>
		</div>
	);
}
