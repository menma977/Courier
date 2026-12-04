<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Seed the application's users for testing.
     */
    public function run(): void
    {
        $adminUser = User::query()->firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin Courier',
                'password' => 'password',
            ],
        );

        if ($adminUser->email_verified_at === null) {
            $adminUser->forceFill(['email_verified_at' => now()])->save();
        }

        User::factory()->count(9)->create();
    }
}
