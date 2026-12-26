"use client";

import { SignInButton, SignedIn, SignedOut, useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { notFound, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Download, FileText, Lock, PlayCircle } from "lucide-react";
import PurchaseButton from "@/components/PurchaseButton";
import { getCourseContent } from "@/lib/courseContent";
import { downloadCourseMaterials } from "@/lib/downloadCourseMaterials";
import Link from "next/link";

const CourseDetailPage = ({ params }: { params: { courseId: Id<"courses"> } }) => {
	const { user, isLoaded: isUserLoaded } = useUser();
	const router = useRouter();

	const userData = useQuery(api.users.getCurrentUser, user ? {} : "skip");
	const courseData = useQuery(api.courses.getCourseById, { courseId: params.courseId });

	const userAccess = useQuery(
		api.users.getUserAccess,
		userData
			? {
					userId: userData._id,
					courseId: params.courseId,
				}
			: "skip"
	) || { hasAccess: false };

	if (!isUserLoaded || courseData === undefined) {
		return <CourseDetailSkeleton />;
	}

	if (courseData === null) return notFound();

	const content = getCourseContent(courseData.title);

	return (
		<div className='container mx-auto py-8 px-4'>
			<Card className='max-w-4xl mx-auto bg-white/90'>
				<CardHeader>
					<Image
						src={courseData.imageUrl}
						alt={courseData.title}
						width={1200}
						height={600}
						className='rounded-md object-cover w-full'
					/>
				</CardHeader>

				<CardContent>
					<div className='flex flex-wrap items-center gap-3 mb-3 text-sm text-muted-foreground'>
						<span>{content.level}</span>
						<span>•</span>
						<span>{content.duration}</span>
						<span>•</span>
						<span>{content.modules.length} modules</span>
					</div>
					<CardTitle className='text-3xl mb-4'>{courseData.title}</CardTitle>
					<p className='text-gray-600 mb-6'>{courseData.description}</p>

					{user && userAccess.hasAccess ? (
						<>
							<div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-8'>
								<Button
									className='flex items-center justify-center space-x-2'
									onClick={() => router.push(`/courses/${params.courseId}/learn`)}
								>
									<PlayCircle className='w-5 h-5' />
									<span>Start Course</span>
								</Button>
								<Button
									variant='outline'
									className='flex items-center justify-center space-x-2'
									onClick={() =>
										downloadCourseMaterials(courseData.title, courseData.description, content)
									}
								>
									<Download className='w-5 h-5' />
									<span>Download Materials</span>
								</Button>
							</div>
							<h3 className='text-xl font-semibold mb-4'>What you will learn</h3>
							<ul className='space-y-2 mb-8'>
								{content.outcomes.map((outcome) => (
									<li key={outcome} className='flex items-start space-x-2'>
										<FileText className='w-5 h-5 text-gray-400 mt-0.5' />
										<span>{outcome}</span>
									</li>
								))}
							</ul>
							<h3 className='text-xl font-semibold mb-4'>Course Modules</h3>
							<div className='space-y-4'>
								{content.modules.map((courseModule) => (
									<div key={courseModule.id} className='rounded-lg border p-4'>
										<p className='font-medium mb-2'>{courseModule.title}</p>
										<ul className='space-y-2'>
											{courseModule.lessons.map((lesson) => (
												<li key={lesson.id} className='flex items-center justify-between gap-3 text-sm'>
													<Link
														href={`/courses/${params.courseId}/learn?lesson=${lesson.id}`}
														className='flex items-center space-x-2 hover:underline'
													>
														<PlayCircle className='w-4 h-4 text-purple-600' />
														<span>{lesson.title}</span>
													</Link>
													<span className='text-muted-foreground'>{lesson.duration}</span>
												</li>
											))}
										</ul>
									</div>
								))}
							</div>
						</>
					) : (
						<div className='text-center'>
							<div className='flex flex-col items-center space-y-4'>
								<Lock className='w-16 h-16 text-gray-400' />
								<p className='text-lg text-gray-600'>This course is locked.</p>
								<p className='text-gray-500 mb-4'>
									Enroll in this course or upgrade to Pro to access the full content.
								</p>
								<p className='text-2xl font-bold mb-4'>${courseData.price.toFixed(2)}</p>
								<SignedIn>
									<PurchaseButton courseId={params.courseId} />
								</SignedIn>
								<SignedOut>
									<SignInButton mode='modal'>
										<Button size='lg' variant='outline'>
											Log in to enroll
										</Button>
									</SignInButton>
								</SignedOut>
							</div>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
};
export default CourseDetailPage;

function CourseDetailSkeleton() {
	return (
		<div className='container mx-auto py-8 px-4'>
			<Card className='max-w-4xl mx-auto'>
				<CardHeader>
					<Skeleton className='w-full h-[360px] rounded-md' />
				</CardHeader>
				<CardContent>
					<Skeleton className='h-10 w-3/4 mb-4' />
					<Skeleton className='h-4 w-full mb-2' />
					<Skeleton className='h-4 w-full mb-2' />
					<Skeleton className='h-4 w-2/3 mb-6' />
					<div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-8'>
						<Skeleton className='h-10 w-full' />
						<Skeleton className='h-10 w-full' />
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
