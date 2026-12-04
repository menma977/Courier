<?php

namespace Database\Factories;

use App\Enums\CourierLevel;
use App\Models\Courier;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Courier>
 */
class CourierFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->numerify('08##########'),
            'address' => fake()->address(),
            'level' => CourierLevel::from(fake()->numberBetween(1, 5)),
            'is_active' => fake()->boolean(80),
        ];
    }
}
