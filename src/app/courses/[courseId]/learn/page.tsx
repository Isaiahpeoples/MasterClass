"use client";

import { SignInButton, useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, ChevronLeft, ChevronRight, Download, Lock, PlayCircle } from "lucide-react";
import { getCourseContent, getCourseLessons } from "@/lib/courseContent";
import { downloadCourseMaterials } from "@/lib/downloadCourseMaterials";
import CourseVideoPlayer from "@/components/CourseVideoPlayer";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";

function LearnPageContent({ courseId }: { courseId: Id<"courses"> }) {
	const { user, isLoaded } = useUser();
	const router = useRouter();
	const searchParams = useSearchParams();
	const requestedLesson = searchParams.get("lesson");

	const userData = useQuery(api.users.getCurrentUser, user ? {} : "skip");
	const courseData = useQuery(api.courses.getCourseById, { courseId });
	const userAccess = useQuery(
		api.users.getUserAccess,
		userData ? { userId: userData._id, courseId } : "skip"
	);

	const content = courseData ? getCourseContent(courseData.title) : null;
	const lessons = useMemo(() => (content ? getCourseLessons(content) : []), [content]);
	const [activeLessonId, setActiveLessonId] = useState(requestedLesson || "");
	const [completed, setCompleted] = useState<string[]>([]);

	useEffect(() => {
		if (!lessons.length) return;
		const nextLesson = lessons.find((lesson) => lesson.id === requestedLesson)?.id || lessons[0].id;
		setActiveLessonId(nextLesson);
	}, [lessons, requestedLesson]);

	useEffect(() => {
		const stored = window.localStorage.getItem(`course-progress:${courseId}`);
		if (stored) {
			setCompleted(JSON.parse(stored));
		}
	}, [courseId]);

	if (!isLoaded || courseData === undefined || (user && userData === undefined)) {
		return <LearnSkeleton />;
	}

	if (courseData === null) return notFound();

	if (!user) {
		return (
			<div className='container mx-auto py-16 px-4 max-w-xl text-center'>
				<Lock className='w-12 h-12 text-gray-400 mx-auto mb-4' />
				<h1 className='text-3xl font-bold mb-3'>Sign in to start learning</h1>
				<p className='text-muted-foreground mb-6'>This player is available after you enroll.</p>
				<SignInButton mode='modal'>
					<Button>Sign in</Button>
				</SignInButton>
			</div>
		);
	}

	if (userAccess === undefined) {
		return <LearnSkeleton />;
	}

	if (!userAccess.hasAccess || !content) {
		return (
			<div className='container mx-auto py-16 px-4 max-w-xl text-center'>
				<Lock className='w-12 h-12 text-gray-400 mx-auto mb-4' />
				<h1 className='text-3xl font-bold mb-3'>This course is locked</h1>
				<p className='text-muted-foreground mb-6'>Enroll or upgrade to Pro to open the course player.</p>
				<Link href={`/courses/${courseId}`}>
					<Button>Back to course</Button>
				</Link>
			</div>
		);
	}

	const activeIndex = Math.max(
		0,
		lessons.findIndex((lesson) => lesson.id === activeLessonId)
	);
	const activeLesson = lessons[activeIndex] ?? lessons[0];
	const previousLesson = lessons[activeIndex - 1];
	const nextLesson = lessons[activeIndex + 1];

	const selectLesson = (lessonId: string) => {
		setActiveLessonId(lessonId);
		router.replace(`/courses/${courseId}/learn?lesson=${lessonId}`);
	};

	const markComplete = () => {
		if (!activeLesson) return;
		const nextCompleted = Array.from(new Set([...completed, activeLesson.id]));
		setCompleted(nextCompleted);
		window.localStorage.setItem(`course-progress:${courseId}`, JSON.stringify(nextCompleted));
		if (nextLesson) selectLesson(nextLesson.id);
	};

	return (
		<div className='container mx-auto py-8 px-4'>
			<div className='flex flex-col lg:flex-row gap-6'>
				<aside className='lg:w-80 shrink-0'>
					<Card className='bg-white/90'>
						<CardContent className='p-4'>
							<Link href={`/courses/${courseId}`} className='text-sm text-purple-600 hover:underline'>
								Back to course
							</Link>
							<h1 className='text-xl font-semibold mt-3 mb-1'>{courseData.title}</h1>
							<p className='text-sm text-muted-foreground mb-4'>
								{completed.length} of {lessons.length} lessons complete
							</p>
							<div className='space-y-4'>
								{content.modules.map((courseModule) => (
									<div key={courseModule.id}>
										<p className='text-sm font-medium mb-2'>{courseModule.title}</p>
										<div className='space-y-1'>
											{courseModule.lessons.map((lesson) => {
												const isActive = lesson.id === activeLesson?.id;
												const isComplete = completed.includes(lesson.id);
												return (
													<button
														key={lesson.id}
														onClick={() => selectLesson(lesson.id)}
														className={`w-full text-left rounded-md px-3 py-2 text-sm flex items-start gap-2 ${
															isActive ? "bg-purple-50 text-purple-800" : "hover:bg-gray-50"
														}`}
													>
														{isComplete ? (
															<CheckCircle2 className='w-4 h-4 mt-0.5 text-green-600' />
														) : (
															<PlayCircle className='w-4 h-4 mt-0.5 text-gray-400' />
														)}
														<span>{lesson.title}</span>
													</button>
												);
											})}
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</aside>

				<section className='flex-1 space-y-4'>
					<CourseVideoPlayer
						src={content.videoSrc}
						title={courseData.title}
						lessonTitle={activeLesson?.title}
					/>

					<Card className='bg-white/90'>
						<CardContent className='p-6'>
							<div className='flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4'>
								<div>
									<p className='text-sm text-muted-foreground'>{activeLesson?.moduleTitle}</p>
									<h2 className='text-2xl font-semibold'>{activeLesson?.title}</h2>
									<p className='text-sm text-muted-foreground mt-1'>{activeLesson?.duration}</p>
								</div>
								<Button
									variant='outline'
									onClick={() =>
										downloadCourseMaterials(courseData.title, courseData.description, content)
									}
								>
									<Download className='w-4 h-4 mr-2' />
									Download Materials
								</Button>
							</div>
							<p className='text-gray-700 mb-4'>{activeLesson?.summary}</p>
							<ul className='space-y-2 mb-6'>
								{activeLesson?.notes.map((note) => (
									<li key={note} className='text-sm text-gray-600'>
										• {note}
									</li>
								))}
							</ul>
							<div className='flex flex-col sm:flex-row gap-3'>
								<Button
									variant='outline'
									disabled={!previousLesson}
									onClick={() => previousLesson && selectLesson(previousLesson.id)}
								>
									<ChevronLeft className='w-4 h-4 mr-1' />
									Previous
								</Button>
								<Button onClick={markComplete}>
									{completed.includes(activeLesson?.id || "") ? "Completed" : "Mark complete"}
								</Button>
								<Button
									variant='outline'
									disabled={!nextLesson}
									onClick={() => nextLesson && selectLesson(nextLesson.id)}
								>
									Next
									<ChevronRight className='w-4 h-4 ml-1' />
								</Button>
							</div>
						</CardContent>
					</Card>
				</section>
			</div>
		</div>
	);
}

export default function LearnPage({ params }: { params: { courseId: Id<"courses"> } }) {
	return (
		<Suspense fallback={<LearnSkeleton />}>
			<LearnPageContent courseId={params.courseId} />
		</Suspense>
	);
}

function LearnSkeleton() {
	return (
		<div className='container mx-auto py-8 px-4'>
			<Skeleton className='h-8 w-48 mb-6' />
			<Skeleton className='w-full aspect-video rounded-xl mb-4' />
			<Skeleton className='h-40 w-full' />
		</div>
	);
}
