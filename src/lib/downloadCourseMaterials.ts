import { buildCourseMaterials, CourseContent } from "./courseContent";

export function downloadCourseMaterials(title: string, description: string, content: CourseContent) {
	const text = buildCourseMaterials(title, description, content);
	const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	const slug = title
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");

	link.href = url;
	link.download = `${slug || "course"}-materials.txt`;
	document.body.appendChild(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}
