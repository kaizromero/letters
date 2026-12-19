import { Head, Link, router, useForm } from '@inertiajs/react';
import QRCode from 'qrcode';
import { useRef, useState } from 'react';

type Letter = {
    id: number;
    recipient_name: string;
    title: string;
    published_at: string | null;
    public_token: string;
};

export default function LetterIndex({ letters }: { letters: Letter[] }) {
    const form = useForm({ recipient_name: '', title: '', body: '' });
    const newLetterDialog = useRef<HTMLDialogElement>(null);
    const qrDialog = useRef<HTMLDialogElement>(null);

    const [search, setSearch] = useState('');
    const [qrPreview, setQrPreview] = useState<{
        image: string;
        recipient: string;
        filename: string;
    } | null>(null);

    const query = search.trim().toLowerCase();
    const visibleLetters = letters.filter((letter) =>
        [letter.title, letter.recipient_name].some((value) =>
            value.toLowerCase().includes(query),
        ),
    );

    async function showLetterQr(letter: Letter) {
        try {
            const url = new URL(`/l/${letter.public_token}`, window.location.origin);
            const image = await QRCode.toDataURL(url.href, {
                width: 768,
                margin: 4,
            });

            setQrPreview({
                image,
                recipient: letter.recipient_name,
                filename: `letter-${letter.id}-qr.png`,
            });
            qrDialog.current?.showModal();
        } catch {
            window.alert('Could not generate the QR code. Please try again.');
        }
    }

    return (
        <main className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6">
            <Head title="Letters" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold">Letters</h1>

                <div className="flex flex-wrap gap-3">
                    <input
                        type="search"
                        aria-label="Search letters by title or recipient"
                        placeholder="Search title or recipient"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="rounded-md border bg-background px-3 py-2"
                    />
                    <button
                        type="button"
                        onClick={() => newLetterDialog.current?.showModal()}
                        className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
                    >
                        + New Letter
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-sm">
                    <thead className="border-b bg-muted/50">
                        <tr>
                            {['Title', 'Recipient', 'Status', 'Actions'].map((heading) => (
                                <th key={heading} scope="col" className="px-4 py-3">
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {visibleLetters.map((letter) => (
                            <tr key={letter.id}>
                                <td className="px-4 py-3 font-medium">{letter.title}</td>
                                <td className="px-4 py-3">{letter.recipient_name}</td>
                                <td className="px-4 py-3">
                                    <span className="whitespace-nowrap rounded-full bg-muted px-2.5 py-1">
                                        {letter.published_at ? 'Published' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                                        <Link href={`/letters/${letter.id}/edit`} className="underline">
                                            Edit
                                        </Link>
                                        <Link href={`/letters/${letter.id}/preview`} className="underline">
                                            Preview
                                        </Link>
                                        <button
                                            type="button"
                                            className="underline"
                                            onClick={() =>
                                                router.patch(
                                                    `/letters/${letter.id}/publication`,
                                                    { published: letter.published_at === null },
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            {letter.published_at ? 'Unpublish' : 'Publish'}
                                        </button>

                                        {letter.published_at && (
                                            <>
                                                <a
                                                    href={`/l/${letter.public_token}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="underline"
                                                >
                                                    Open Recipient Link
                                                </a>
                                                <button
                                                    type="button"
                                                    className="underline"
                                                    onClick={() => void showLetterQr(letter)}
                                                >
                                                    Download QR
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {visibleLetters.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                                    {query ? 'No matching letters.' : 'No letters yet.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <dialog
                ref={newLetterDialog}
                aria-labelledby="new-letter-title"
                className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl bg-background p-6 text-foreground shadow-xl backdrop:bg-black/60"
            >
                <h2 id="new-letter-title" className="mb-4 text-lg font-semibold">
                    New Letter
                </h2>

                <form
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/letters', {
                            preserveScroll: true,
                            onSuccess: () => {
                                form.reset();
                                setSearch('');
                                newLetterDialog.current?.close();
                            },
                        });
                    }}
                >
                    <label className="block">
                        Recipient
                        <input
                            required
                            maxLength={255}
                            className="mt-1 block w-full rounded-md border p-2"
                            value={form.data.recipient_name}
                            onChange={(event) => form.setData('recipient_name', event.target.value)}
                        />
                        {form.errors.recipient_name && (
                            <span role="alert" className="text-red-600">
                                {form.errors.recipient_name}
                            </span>
                        )}
                    </label>

                    <label className="block">
                        Title
                        <input
                            required
                            maxLength={255}
                            className="mt-1 block w-full rounded-md border p-2"
                            value={form.data.title}
                            onChange={(event) => form.setData('title', event.target.value)}
                        />
                        {form.errors.title && (
                            <span role="alert" className="text-red-600">{form.errors.title}</span>
                        )}
                    </label>

                    <label className="block">
                        Message
                        <textarea
                            required
                            maxLength={10000}
                            rows={6}
                            className="mt-1 block w-full rounded-md border p-2"
                            value={form.data.body}
                            onChange={(event) => form.setData('body', event.target.value)}
                        />
                        {form.errors.body && (
                            <span role="alert" className="text-red-600">{form.errors.body}</span>
                        )}
                    </label>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => newLetterDialog.current?.close()}
                            className="rounded-md border px-4 py-2"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
                        >
                            {form.processing ? 'Saving…' : 'Save Draft'}
                        </button>
                    </div>
                </form>
            </dialog>

            <dialog
                ref={qrDialog}
                aria-labelledby="qr-preview-title"
                className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-6 text-center text-gray-900 shadow-xl backdrop:bg-black/60"
            >
                <h2 id="qr-preview-title" className="text-lg font-semibold">
                    Letter QR Code
                </h2>
                <h2 id="qr-preview-title" className="text-lg font-semibold">
                    SCAN ME
                </h2>

                {qrPreview && (
                    <>
                        <img
                            src={qrPreview.image}
                            alt={`QR code for ${qrPreview.recipient}`}
                            className="mx-auto mt-4 w-full max-w-64"
                        />
                        <p className="mt-2 break-words text-lg font-semibold">
                            {qrPreview.recipient}
                        </p>

                        <div className="mt-5 flex justify-center gap-4">
                            <a
                                href={qrPreview.image}
                                download={qrPreview.filename}
                                className="rounded bg-blue-700 px-4 py-2 text-white"
                            >
                                Save PNG
                            </a>
                            <button
                                type="button"
                                onClick={() => qrDialog.current?.close()}
                                className="rounded border px-4 py-2"
                            >
                                Close
                            </button>
                        </div>
                    </>
                )}
            </dialog>
        </main>
    );
}