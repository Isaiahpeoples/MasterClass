"use client";

type CourseVideoPlayerProps = {
	src: string;
	title: string;
	lessonTitle?: string;
};

export default function CourseVideoPlayer({ src, title, lessonTitle }: CourseVideoPlayerProps) {
	return (
		<div className='relative overflow-hidden rounded-xl bg-black aspect-video'>
			<video
				key={`${src}-${lessonTitle ?? title}`}
				className='h-full w-full'
				controls
				playsInline
				preload='metadata'
				src={src}
			>
				Your browser does not support the placeholder lesson video.
			</video>
			<div className='pointer-events-none absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white'>
				Placeholder video
			</div>
		</div>
	);
}
