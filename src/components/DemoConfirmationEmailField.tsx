"use client";

type DemoConfirmationEmailFieldProps = {
	id: string;
	value: string;
	onChange: (value: string) => void;
	disabled?: boolean;
};

const DemoConfirmationEmailField = ({
	id,
	value,
	onChange,
	disabled = false,
}: DemoConfirmationEmailFieldProps) => {
	return (
		<div className='space-y-2 text-left'>
			<label htmlFor={id} className='text-sm font-medium text-gray-800'>
				Send the confirmation to your email (optional)
			</label>
			<input
				id={id}
				type='email'
				autoComplete='email'
				placeholder='you@example.com'
				value={value}
				disabled={disabled}
				onChange={(event) => onChange(event.target.value)}
				className='w-full rounded-md border border-input bg-white px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-purple-500'
			/>
			<p className='text-sm text-muted-foreground'>
				The demo account uses a shared inbox. Enter your own email if you want to receive this
				confirmation.
			</p>
		</div>
	);
};

export default DemoConfirmationEmailField;
