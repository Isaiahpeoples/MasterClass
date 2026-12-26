import { GraduationCap } from "lucide-react";
import Link from "next/link";

const Footer = () => {
	return (
		<footer className='border-t bg-white/80 backdrop-blur-sm mt-auto'>
			<div className='container mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4'>
				<Link href='/' className='flex items-center gap-2 font-semibold text-gray-800'>
					<GraduationCap className='size-5' />
					MasterClass
				</Link>
				<p className='text-sm text-muted-foreground text-center'>
					Project-based courses, one-time purchases, and Pro subscriptions.
				</p>
				<div className='flex items-center gap-4 text-sm text-muted-foreground'>
					<Link href='/courses' className='hover:text-primary transition-colors'>
						Courses
					</Link>
					<Link href='/pro' className='hover:text-primary transition-colors'>
						Pro
					</Link>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
