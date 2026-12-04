<?php

use App\Enums\CourierLevel;
use App\Models\Courier;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('courier.index'));

    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the courier index', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->get(route('courier.index'));

    $response->assertOk();
});

test('authenticated users can create a courier', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->post(route('courier.store'), [
        'name' => 'Budi Santoso',
        'email' => 'budi@example.com',
        'phone' => '081234567890',
        'address' => 'Jl. Contoh No. 1',
        'level' => CourierLevel::LEVEL_3->value,
        'is_active' => true,
    ]);

    $courier = Courier::query()->where('email', 'budi@example.com')->firstOrFail();

    $response->assertRedirect(route('courier.show', ['courier' => $courier->ulid]));
    $response->assertSessionHas('success', 'Courier created successfully.');

    $this->assertDatabaseHas('couriers', [
        'name' => 'Budi Santoso',
        'email' => 'budi@example.com',
        'phone' => '081234567890',
        'level' => CourierLevel::LEVEL_3->value,
        'is_active' => true,
    ]);
});

test('courier creation validates the payload', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->post(route('courier.store'), []);

    $response->assertSessionHasErrors([
        'name',
        'email',
        'phone',
        'address',
        'level',
    ]);
});

test('authenticated users can update a courier', function () {
    $this->actingAs(User::factory()->create());

    $courier = Courier::factory()->create([
        'name' => 'Nama Lama',
        'level' => CourierLevel::LEVEL_1->value,
        'is_active' => true,
    ]);

    $response = $this->put(route('courier.update', ['courier' => $courier->ulid]), [
        'name' => 'Nama Baru',
        'email' => $courier->email,
        'phone' => $courier->phone,
        'address' => $courier->address,
        'level' => CourierLevel::LEVEL_5->value,
        'is_active' => false,
    ]);

    $response->assertRedirect(route('courier.index'));
    $response->assertSessionHas('success', 'Courier saved.');

    $this->assertDatabaseHas('couriers', [
        'ulid' => $courier->ulid,
        'name' => 'Nama Baru',
        'level' => CourierLevel::LEVEL_5->value,
        'is_active' => false,
    ]);
});

test('authenticated users can visit the courier show and edit pages', function () {
    $this->actingAs(User::factory()->create());

    $courier = Courier::factory()->create();

    $this->get(route('courier.show', ['courier' => $courier->ulid]))->assertOk();
    $this->get(route('courier.edit', ['courier' => $courier->ulid]))->assertOk();
});

test('authenticated users can delete a courier', function () {
    $this->actingAs(User::factory()->create());

    $courier = Courier::factory()->create();

    $response = $this->post(route('courier.delete', ['courier' => $courier->ulid]));

    $response->assertRedirect(route('courier.index'));
    $response->assertSessionHas('success', 'Courier deleted.');

    $this->assertDatabaseMissing('couriers', [
        'ulid' => $courier->ulid,
    ]);
});

test('the courier api returns a paginated list', function () {
    $this->actingAs(User::factory()->create());

    Courier::factory()->count(3)->create();

    $response = $this->getJson('/api/v1/courier/index');

    $response->assertOk();
    $response->assertJsonCount(3, 'data');
    $response->assertJsonStructure([
        'data' => [
            '*' => ['ulid', 'name', 'email', 'phone', 'address', 'level', 'is_active'],
        ],
        'current_page',
        'last_page',
        'per_page',
        'total',
    ]);
});

test('the courier api can search by level', function () {
    $this->actingAs(User::factory()->create());

    Courier::factory()->create([
        'name' => 'Alpha Courier',
        'email' => 'alpha@example.com',
        'phone' => '081111111111',
        'level' => CourierLevel::LEVEL_1->value,
    ]);
    Courier::factory()->create([
        'name' => 'Beta Courier',
        'email' => 'beta@example.com',
        'phone' => '082222222222',
        'level' => CourierLevel::LEVEL_4->value,
    ]);

    $response = $this->getJson('/api/v1/courier/index?search='.CourierLevel::LEVEL_4->value);

    $response->assertOk();
    $response->assertJsonCount(1, 'data');
    $response->assertJsonPath('data.0.level', CourierLevel::LEVEL_4->value);
});

test('the courier api can sort the list', function () {
    $this->actingAs(User::factory()->create());

    Courier::factory()->create(['name' => 'Zulu Courier']);
    Courier::factory()->create(['name' => 'Alpha Courier']);

    $ascendingResponse = $this->getJson('/api/v1/courier/index?order_by=name&order_direction=asc');

    $ascendingResponse->assertOk();
    $ascendingResponse->assertJsonPath('data.0.name', 'Alpha Courier');
    $ascendingResponse->assertJsonPath('data.1.name', 'Zulu Courier');

    $descendingResponse = $this->getJson('/api/v1/courier/index?order_by=name&order_direction=desc');

    $descendingResponse->assertOk();
    $descendingResponse->assertJsonPath('data.0.name', 'Zulu Courier');
    $descendingResponse->assertJsonPath('data.1.name', 'Alpha Courier');
});

test('the courier index exposes the active sort state', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->get(route('courier.index', [
        'order_by' => 'name',
        'order_direction' => 'asc',
    ]));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('courier/index')
        ->where('order_by', 'name')
        ->where('order_direction', 'asc')
    );
});

test('the courier api can create a courier', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->postJson('/api/v1/courier/store', [
        'name' => 'Api Courier',
        'email' => 'api@example.com',
        'phone' => '081200000000',
        'address' => 'Jl. Api No. 1',
        'level' => CourierLevel::LEVEL_2->value,
        'is_active' => true,
    ]);

    $response->assertCreated();
    $response->assertJsonPath('message', 'Courier created successfully.');
    $response->assertJsonPath('data.email', 'api@example.com');

    $this->assertDatabaseHas('couriers', [
        'email' => 'api@example.com',
        'level' => CourierLevel::LEVEL_2->value,
    ]);
});

test('the courier api validates the payload', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->postJson('/api/v1/courier/store', []);

    $response->assertUnprocessable();
    $response->assertJsonValidationErrors([
        'name',
        'email',
        'phone',
        'address',
        'level',
    ]);
});

test('the courier api can update and delete a courier', function () {
    $this->actingAs(User::factory()->create());

    $courier = Courier::factory()->create([
        'name' => 'Api Lama',
        'level' => CourierLevel::LEVEL_1->value,
        'is_active' => true,
    ]);

    $updateResponse = $this->putJson('/api/v1/courier/update/'.$courier->ulid, [
        'name' => 'Api Baru',
        'email' => $courier->email,
        'phone' => $courier->phone,
        'address' => $courier->address,
        'level' => CourierLevel::LEVEL_4->value,
        'is_active' => false,
    ]);

    $updateResponse->assertOk();
    $updateResponse->assertJsonPath('message', 'Courier saved.');
    $updateResponse->assertJsonPath('data.name', 'Api Baru');

    $deleteResponse = $this->postJson('/api/v1/courier/delete/'.$courier->ulid);

    $deleteResponse->assertOk();
    $deleteResponse->assertJsonPath('message', 'Courier deleted.');

    $this->assertDatabaseMissing('couriers', [
        'ulid' => $courier->ulid,
    ]);
});
