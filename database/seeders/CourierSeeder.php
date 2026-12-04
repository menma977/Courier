<?php

namespace Database\Seeders;

use App\Models\Courier;
use Illuminate\Database\Seeder;

class CourierSeeder extends Seeder
{
    /**
     * Seed the application's couriers for testing.
     */
    public function run(): void
    {
        if (Courier::query()->doesntExist()) {
            Courier::factory()->count(50)->create();
        }
    }
}
