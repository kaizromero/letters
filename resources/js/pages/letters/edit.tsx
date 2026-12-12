import { Head, Link, useForm } from '@inertiajs/react';

type Letter = {
    id: number;
    recipient_name: string;
    title: string;
    body: string;
};

export default function EditLetter({ letter }: { letter: Letter }) {
    const form = useForm({
        recipient_name: letter.recipient_name,
        title: letter.title,
        body: letter.body,
    });

    const inputClass = 'mt-1 block w-full rounded-md border bg-background px-3 py-2';

    return (
        <main className="mx-auto w-full max-w-3xl space-y-5 p-4 sm:p-6">
            <Head title="Edit Letter" />

            <header className="space-y-2">
                <Link href="/letters" className="text-sm underline">
                    Back to Letters
                </Link>
                <h1 className="text-2xl font-semibold">Edit Letter</h1>
            </header>

            <form
                className="space-y-5 rounded-lg border p-4 sm:p-6"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.patch(`/letters/${letter.id}`);
                }}
            >
                <label className="block font-medium">
                    Recipient
                    <input
                        required
                        maxLength={255}
                        className={inputClass}
                        value={form.data.recipient_name}
                        onChange={(event) => form.setData('recipient_name', event.target.value)}
                    />
                    {form.errors.recipient_name && (
                        <span role="alert" className="mt-1 block text-sm text-red-600">
                            {form.errors.recipient_name}
                        </span>
                    )}
                </label>

                <label className="block font-medium">
                    Title
                    <input
                        required
                        maxLength={255}
                        className={inputClass}
                        value={form.data.title}
                        onChange={(event) => form.setData('title', event.target.value)}
                    />
                    {form.errors.title && (
                        <span role="alert" className="mt-1 block text-sm text-red-600">
                            {form.errors.title}
                        </span>
                    )}
                </label>

                <label className="block font-medium">
                    Message
                    <textarea
                        required
                        rows={10}
                        maxLength={10000}
                        className={`${inputClass} resize-y font-normal`}
                        value={form.data.body}
                        onChange={(event) => form.setData('body', event.target.value)}
                    />
                    {form.errors.body && (
                        <span role="alert" className="mt-1 block text-sm text-red-600">
                            {form.errors.body}
                        </span>
                    )}
                </label>

                <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
                    <Link href="/letters" className="rounded-md border px-4 py-2">
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={form.processing || !form.isDirty}
                        className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                    >
                        {form.processing ? 'Saving…' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </main>
    );
}