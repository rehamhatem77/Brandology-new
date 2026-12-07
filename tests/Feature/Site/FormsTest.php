<?php

use App\Models\ContactMessage;
use App\Models\Quote;

beforeEach(fn () => $this->seed());

test('a contact message is saved with its service', function () {
    $this->from('/ar/contact')->post('/ar/contact', [
        'name' => 'Mona', 'email' => 'mona@example.com', 'topic' => 'web', 'message' => 'Hello',
    ])->assertSessionHasNoErrors()->assertRedirect('/ar/contact');

    $message = ContactMessage::query()->sole();

    expect($message->locale)->toBe('ar')
        ->and($message->status)->toBe('new')
        ->and($message->service?->slug)->toBe('web');
});

test('a contact message needs a name, a real email and a text', function () {
    $this->post('/contact', ['email' => 'nope'])->assertSessionHasErrors(['name', 'email', 'message']);

    expect(ContactMessage::query()->count())->toBe(0);
});

test('robots that fill the hidden field are refused', function () {
    $this->post('/contact', [
        'name' => 'Bot', 'email' => 'bot@example.com', 'message' => 'Spam', 'website' => 'http://spam.test',
    ])->assertSessionHasErrors('website');
});

test('a quote request keeps its items, labelled from the catalogue', function () {
    $this->post('/quote', [
        'name' => 'Omar', 'email' => 'omar@example.com', 'phone' => '+20 100 123 4567', 'wants_survey' => true,
        'items' => [
            ['kind' => 'sign', 'id' => 'W001', 'size' => '300×300 mm', 'material' => 'aluminium', 'qty' => 5, 'label' => 'forged'],
            ['kind' => 'service', 'id' => 'print'],
        ],
    ])->assertSessionHasNoErrors();

    $quote = Quote::query()->with('items')->sole();

    expect($quote->reference)->toStartWith('BRD-')
        ->and($quote->items)->toHaveCount(2)
        ->and($quote->items[0]->label)->toBe('W001 General warning')
        ->and($quote->items[0]->quantity)->toBe(5)
        ->and($quote->items[0]->material_id)->not->toBeNull()
        ->and($quote->items[1]->label)->toBe('Printing & Packaging');
});

test('a quote request needs items or a description', function () {
    $this->post('/quote', ['name' => 'Omar', 'email' => 'omar@example.com', 'phone' => '01001234567'])
        ->assertSessionHasErrors('message');
    $this->post('/quote', ['name' => 'Omar', 'email' => 'omar@example.com', 'phone' => '12', 'message' => 'Hi'])
        ->assertSessionHasErrors('phone');
});

test('the public forms are rate limited', function () {
    foreach (range(1, 6) as $i) {
        $this->post('/contact', []);
    }

    $this->post('/contact', [])->assertTooManyRequests();
});
