import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";
import CourseCard from "@/components/CourseCard";

const CoursesPage = async () => {
	const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
	const courses = await convex.query(api.courses.getCourses);

	return (
		<div className='container mx-auto py-12 px-4'>
			<div className='mb-8'>
				<h1 className='text-3xl font-bold mb-2'>All Courses</h1>
				<p className='text-muted-foreground'>
					Enroll in a single course, or upgrade to Pro for unlimited access.
				</p>
			</div>

			{courses.length === 0 ? (
				<div className='rounded-xl border bg-white/80 p-10 text-center text-muted-foreground'>
					No courses are available yet.
				</div>
			) : (
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
					{courses.map((course) => (
						<CourseCard key={course._id} course={course} />
					))}
				</div>
			)}
		</div>
	);
};
export default CoursesPage;
