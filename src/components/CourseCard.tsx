import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import PurchaseButton from "./PurchaseButton";
import { Id } from "../../convex/_generated/dataModel";

type CourseCardProps = {
	course: {
		_id: Id<"courses">;
		title: string;
		description: string;
		imageUrl: string;
		price: number;
	};
};

const CourseCard = ({ course }: CourseCardProps) => {
	return (
		<Card className='flex flex-col overflow-hidden bg-white/90 shadow-sm hover:shadow-md transition-shadow'>
			<Link href={`/courses/${course._id}`} className='cursor-pointer'>
				<CardHeader className='p-4 pb-0'>
					<Image
						src={course.imageUrl}
						alt={course.title}
						width={640}
						height={360}
						className='rounded-md object-cover w-full aspect-video'
					/>
				</CardHeader>
				<CardContent className='flex-grow p-4'>
					<CardTitle className='text-xl mb-2 hover:underline'>{course.title}</CardTitle>
					<p className='text-sm text-muted-foreground line-clamp-2'>{course.description}</p>
				</CardContent>
			</Link>

			<CardFooter className='flex flex-col items-stretch gap-3 p-4 pt-0 sm:flex-row sm:items-end sm:justify-between'>
				<Badge variant='secondary' className='text-base px-3 py-1 w-fit'>
					${course.price.toFixed(2)}
				</Badge>

				<SignedIn>
					<div className='w-full sm:max-w-xs'>
						<PurchaseButton courseId={course._id} />
					</div>
				</SignedIn>

				<SignedOut>
					<SignInButton mode='modal'>
						<Button variant='outline'>Enroll Now</Button>
					</SignInButton>
				</SignedOut>
			</CardFooter>
		</Card>
	);
};

export default CourseCard;
