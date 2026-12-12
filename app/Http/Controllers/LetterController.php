<?php

namespace App\Http\Controllers;

use App\Models\Letter;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class LetterController extends Controller
{
    //
    public function index(Request $request)
    {
        $letters = Letter::query()
            ->where('user_id', $request->user()->id)
            ->latest('id')
            // ->get(['id', 'recipient_name', 'title', 'published_at']);
            ->get(['id', 'recipient_name', 'title', 'published_at', 'public_token']);

        return Inertia::render('letters/index', ['letters' => $letters]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'recipient_name' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string', 'max:10000'],
        ]);

        $letter = new Letter();
        $letter->user_id = $request->user()->id;
        $letter->recipient_name = $validated['recipient_name'];
        $letter->title = $validated['title'];
        $letter->body = $validated['body'];
        $letter->public_token = Str::random(48);
        $letter->save();

        return redirect()->route('letters.index');
    }
    public function edit(Request $request, Letter $letter)
    {
        abort_unless((int) $letter->user_id === (int) $request->user()->id, 403);

        return Inertia::render('letters/edit', [
            'letter' => $letter->only(['id', 'recipient_name', 'title', 'body']),
        ]);
    }

    public function update(Request $request, Letter $letter)
    {
        abort_unless((int) $letter->user_id === (int) $request->user()->id, 403);

        $validated = $request->validate([
            'recipient_name' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string', 'max:10000'],
        ]);

        $letter->recipient_name = $validated['recipient_name'];
        $letter->title = $validated['title'];
        $letter->body = $validated['body'];
        $letter->save();

        return redirect()->route('letters.index');
    }
    public function preview(Request $request, Letter $letter)
    {
        abort_unless((int) $letter->user_id === (int) $request->user()->id, 403);

        return Inertia::render('letters/preview', [
            'letter' => $letter->only(['recipient_name', 'title', 'body']),
        ]);
    }
    public function publication(Request $request, Letter $letter)
    {
        abort_unless((int) $letter->user_id === (int) $request->user()->id, 403);

        $request->validate([
            'published' => ['required', 'boolean'],
        ]);

        $letter->published_at = $request->boolean('published')
            ? ($letter->published_at ?? now())
            : null;

        $letter->save();

        return redirect()->route('letters.index');
    }

    public function showPublished(Request $request, string $token)
    {
        $letter = Letter::query()
            ->where('public_token', $token)
            ->whereNotNull('published_at')
            ->firstOrFail();

        $response = Inertia::render('letters/preview', [
            'letter' => $letter->only(['recipient_name', 'title', 'body']),
            'publicView' => true,
        ])->toResponse($request);

        $response->headers->set('Cache-Control', 'private, no-store');
        $response->headers->set('X-Robots-Tag', 'noindex');

        return $response;
    }
}
