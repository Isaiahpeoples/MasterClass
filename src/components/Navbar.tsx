"use client";

import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { BookOpenIcon, CreditCardIcon, GraduationCap, ZapIcon } from "lucide-react";
import Link from "next/link";
import DemoUserButton from "./DemoUserButton";
import { Button } from "./ui/button";

const Navbar = () => {
	return (
		<nav className='flex justify-between items-center py-4 px-6 bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50'>
			<Link href={"/"} className='text-xl font-extrabold text-primary flex items-center gap-2'>
				MasterClass <GraduationCap className='size-6' />
			</Link>

			<div className='flex items-center space-x-1 sm:space-x-4'>
				<Link
					href={"/courses"}
					className='flex items-center gap-1 px-3 py-2 rounded-md text-muted-foreground hover:text-primary hover:bg-secondary transition-colors'
				>
					<BookOpenIcon className='size-4' />
					<span className='hidden sm:inline'>Courses</span>
				</Link>

				<Link
					href={"/pro"}
					className='flex items-center gap-1 px-3 py-2 rounded-md text-muted-foreground hover:text-primary hover:bg-secondary transition-colors'
				>
					<ZapIcon className='size-4' />
					<span className='hidden sm:inline'>Pro</span>
				</Link>

				<SignedIn>
					<Link href={"/billing"}>
						<Button variant={"outline"} size={"sm"} className='flex items-center gap-2'>
							<CreditCardIcon className='size-4' />
							<span className='hidden sm:inline'>Billing</span>
						</Button>
					</Link>
					<UserButton />
				</SignedIn>

				<SignedOut>
					<DemoUserButton />
					<SignInButton mode='modal'>
						<Button variant='outline' size='sm'>
							Log in
						</Button>
					</SignInButton>
					<SignUpButton mode='modal'>
						<Button size={"sm"} className='hidden sm:inline-flex'>
							Sign Up
						</Button>
					</SignUpButton>
				</SignedOut>
			</div>
		</nav>
	);
};
export default Navbar;
