import { Head, Link, router, useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';
import QRCode from 'qrcode';

type Letter = {
    id: number;
    recipient_name: string;
    title: string;
    published_at: string | null;
    public_token: string;
};

async function downloadLetterQr(letter: Letter) {
    const url = new URL(`/l/${letter.public_token}`, window.location.origin);

    try {
        const link = document.createElement('a');
        link.href = await QRCode.toDataURL(url.href, {
            width: 768,
            margin: 4,
        });
        link.download = `letter-${letter.id}-qr.png`;
        link.click();
    } catch {
        window.alert('Could not generate the QR code. Please try again.');
    }
}

export default function LetterIndex({ letters }: { letters: Letter[] }) {
    const form = useForm({
        recipient_name: '',
        title: '',
        body: '',
    });

    const qrDialog = useRef<HTMLDialogElement>(null);
    const [qrPreview, setQrPreview] = useState<{
        image: string;
        recipient: string;
        filename: string;
    } | null>(null);

    async function showLetterQr(letter: Letter) {
        const url = new URL(`/l/${letter.public_token}`, window.location.origin);

        try {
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
        <main className="mx-auto max-w-2xl space-y-8 p-6">
            <Head title="My Letters" />
            <h1 className="text-2xl font-bold">My Letters</h1>

            <form
                className="space-y-4 rounded-lg border p-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post('/letters', { onSuccess: () => form.reset() });
                }}
            >
                <h2 className="text-lg font-semibold">New Letter</h2>

                <label className="block">
                    Recipient
                    <input
                        className="mt-1 block w-full rounded border p-2"
                        value={form.data.recipient_name}
                        onChange={(event) =>
                            form.setData('recipient_name', event.target.value)
                        }
                        required
                    />
                    {form.errors.recipient_name && (
                        <span className="text-red-600">{form.errors.recipient_name}</span>
                    )}
                </label>

                <label className="block">
                    Title
                    <input
                        className="mt-1 block w-full rounded border p-2"
                        value={form.data.title}
                        onChange={(event) => form.setData('title', event.target.value)}
                        required
                    />
                    {form.errors.title && (
                        <span className="text-red-600">{form.errors.title}</span>
                    )}
                </label>

                <label className="block">
                    Message
                    <textarea
                        className="mt-1 block w-full rounded border p-2"
                        rows={5}
                        value={form.data.body}
                        onChange={(event) => form.setData('body', event.target.value)}
                        required
                    />
                    {form.errors.body && (
                        <span className="text-red-600">{form.errors.body}</span>
                    )}
                </label>

                <button
                    className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-60"
                    disabled={form.processing}
                >
                    {form.processing ? 'Saving…' : 'Save Draft'}
                </button>
            </form>

            {letters.length === 0 ? (
                <p>No letters yet.</p>
            ) : (
                <ul className="divide-y rounded-lg border">
                    {letters.map((letter) => (
                        <li key={letter.id} className="p-4">
                            <p className="font-semibold">{letter.title}</p>
                            <p>
                                To {letter.recipient_name}
                                {' · '}
                                {letter.published_at ? 'Published' : 'Draft'}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-4">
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
                                        router.patch(`/letters/${letter.id}/publication`, {
                                            published: letter.published_at === null,
                                        })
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
                            <Link href={`/letters/${letter.id}/edit`} className="underline">
                                Edit
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            <dialog
                ref={qrDialog}
                aria-labelledby="qr-preview-title"
                className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-6 text-center text-gray-900 shadow-xl backdrop:bg-black/60"
            >
                <h2 id="qr-preview-title" className="text-lg font-semibold">
                    Letter QR Code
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