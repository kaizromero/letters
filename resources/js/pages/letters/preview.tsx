import { Head, Link } from '@inertiajs/react';
import './preview.css';

type Letter = {
    recipient_name: string;
    title: string;
    body: string;
};

export default function PreviewLetter({
    letter,
    publicView = false,
}: {
    letter: Letter;
    publicView?: boolean;
}) {
    return (
        <main className="grid min-h-screen place-items-center bg-[#36221f] p-4 text-[#30231f]">
            <Head title={publicView ? 'May sulat para sa iyo' : `Preview · ${letter.title}`} />

            <div className="letter-snow" aria-hidden="true">
                {Array.from({ length: 24 }, (_, i) => (
                    <span
                        key={i}
                        style={{
                            left: `${(i * 37) % 100}%`,
                            fontSize: `${8 + (i % 5) * 3}px`,
                            animationDuration: `${12 + (i % 7) * 2}s`,
                            animationDelay: `-${(i * 2.7) % 24}s`,
                        }}
                    >
                        {i % 3 === 0 ? '❄' : '•'}
                    </span>
                ))}
            </div>

            <div className="w-full max-w-xl">
                {!publicView && (
                    <Link href="/letters" className="mb-4 inline-block text-white underline">
                        Back to My Letters
                    </Link>
                )}

                <details className="group overflow-hidden rounded-xl bg-[#fff7e9] shadow-2xl">
                    <summary className="relative cursor-pointer list-none p-6 text-center group-open:pt-28 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#78352e] [&::-webkit-details-marker]:hidden">
                        <span
                            aria-hidden="true"
                            className="relative mx-auto mb-5 grid aspect-[8/5] w-60 max-w-full place-items-center rounded-md bg-[#e2ad87] motion-safe:transition-transform motion-safe:duration-300 [@media(hover:hover)]:motion-safe:hover:-translate-y-1.5"
                        >
                            <span className="absolute inset-0 origin-top bg-[#efc19d] [clip-path:polygon(0_0,100%_0,50%_61%)] group-open:[transform:perspective(550px)_rotateX(-165deg)] motion-safe:transition-transform motion-safe:duration-500" />
                            <span className="relative grid size-10 place-items-center rounded-full bg-[#8a3938] text-white group-open:opacity-0 motion-safe:transition-opacity">
                                🎄
                            </span>
                        </span>

                        <h1 className="block font-serif text-2xl">
                            To: {letter.recipient_name}
                        </h1>
                        <span className="mt-2 block font-semibold text-[#78352e] group-open:hidden">
                            Open the Letter
                        </span>
                        <span className="mt-2 hidden font-semibold text-[#78352e] group-open:block">
                            Close the letter
                        </span>
                    </summary>

                    <article className="letter-message border-t border-[#dfc5ac] p-6 font-serif letter-message">
                        {/* <h1 className="letter-title mb-4">{letter.title}</h1> */}
                        <p className="letter-body mb-3 break-words">
                            Dear {letter.recipient_name},
                        </p>
                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                            {letter.body}
                        </p>
                    </article>
                </details>
            </div>
        </main>
    );
}