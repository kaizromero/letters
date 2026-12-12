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

    return (
        <main className="mx-auto max-w-2xl space-y-6 p-6">
            <Head title="Edit Letter" />
            <Link href="/letters" className="underline">Back to My Letters</Link>
            <h1 className="text-2xl font-bold">Edit Letter</h1>

            <form
                className="space-y-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.patch(`/letters/${letter.id}`);
                }}
            >
                <label className="block">
                    Recipient
                    <input
                        className="block w-full rounded border p-2"
                        value={form.data.recipient_name}
                        onChange={(event) =>
                            form.setData('recipient_name', event.target.value)
                        }
                        required
                    />
                    <span className="text-red-600">{form.errors.recipient_name}</span>
                </label>

                <label className="block">
                    Title
                    <input
                        className="block w-full rounded border p-2"
                        value={form.data.title}
                        onChange={(event) => form.setData('title', event.target.value)}
                        required
                    />
                    <span className="text-red-600">{form.errors.title}</span>
                </label>

                <label className="block">
                    Message
                    <textarea
                        className="block w-full rounded border p-2"
                        rows={6}
                        value={form.data.body}
                        onChange={(event) => form.setData('body', event.target.value)}
                        required
                    />
                    <span className="text-red-600">{form.errors.body}</span>
                </label>

                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-60"
                >
                    {form.processing ? 'Saving…' : 'Save Changes'}
                </button>
            </form>
        </main>
    );
}