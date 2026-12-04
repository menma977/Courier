<?php

namespace App\Http\Controllers;

use App\Enums\CourierLevel;
use App\Http\Requests\StoreCourierRequest;
use App\Http\Requests\UpdateCourierRequest;
use App\Models\Courier;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CourierController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $search = trim((string) $request->input('search', ''));

        $couriersQuery = Courier::query();

        if ($search !== '') {
            $couriersQuery->where(function (Builder $query) use ($search): void {
                $query->whereLike('name', '%'.$search.'%')
                    ->orWhereLike('email', '%'.$search.'%')
                    ->orWhereLike('phone', '%'.$search.'%');

                if (is_numeric($search)) {
                    $query->orWhere('level', (int) $search);
                }
            });
        }

        $allowedOrderColumns = ['id', 'name', 'email', 'phone', 'level', 'is_active', 'created_at'];
        $requestedOrderColumn = (string) $request->input('order_by', 'id');
        $orderColumn = in_array($requestedOrderColumn, $allowedOrderColumns, true)
            ? $requestedOrderColumn
            : 'id';

        $requestedOrderDirection = (string) $request->input('order_direction', 'desc');
        $orderDirection = in_array($requestedOrderDirection, ['asc', 'desc'], true)
            ? $requestedOrderDirection
            : 'desc';

        $couriersQuery->orderBy($orderColumn, $orderDirection);

        $perPageInput = $request->input('per_page', 10);
        $perPage = is_numeric($perPageInput) ? (int) $perPageInput : 10;
        $perPage = max(1, min(100, $perPage));

        $paginate = $couriersQuery->paginate($perPage)->withQueryString();

        if ($request->expectsJson()) {
            return response()->json($paginate);
        }

        return Inertia::render('courier/index', [
            'search' => $request->only(['search']),
            'order_by' => $orderColumn,
            'order_direction' => $orderDirection,
            'paginate' => $paginate,
            'levels' => $this->levelOptions(),
        ]);
    }

    public function store(StoreCourierRequest $request): RedirectResponse|JsonResponse
    {
        $courier = Courier::create([
            'ulid' => Str::ulid()->toBase32(),
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'phone' => $request->input('phone'),
            'address' => $request->input('address'),
            'level' => $request->input('level'),
            'is_active' => $request->boolean('is_active', true),
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Courier created successfully.',
                'data' => $courier,
            ], 201);
        }

        return redirect()->route('courier.show', ['courier' => $courier->ulid])
            ->with('success', 'Courier created successfully.');
    }

    public function show(Request $request, Courier $courier): Response|JsonResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'data' => $courier,
            ]);
        }

        return Inertia::render('courier/show', [
            'courier' => $courier,
            'levels' => $this->levelOptions(),
        ]);
    }

    public function edit(Request $request, Courier $courier): Response|JsonResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'data' => $courier,
                'levels' => $this->levelOptions(),
            ]);
        }

        return Inertia::render('courier/edit', [
            'courier' => $courier,
            'levels' => $this->levelOptions(),
        ]);
    }

    public function update(UpdateCourierRequest $request, Courier $courier): RedirectResponse|JsonResponse
    {
        $courier->update([
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'phone' => $request->input('phone'),
            'address' => $request->input('address'),
            'level' => $request->input('level'),
            'is_active' => $request->has('is_active')
                ? $request->boolean('is_active')
                : $courier->is_active,
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Courier saved.',
                'data' => $courier,
            ]);
        }

        return redirect()->route('courier.index')->with('success', 'Courier saved.');
    }

    public function delete(Request $request, Courier $courier): RedirectResponse|JsonResponse
    {
        $courier->delete();

        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Courier deleted.',
            ]);
        }

        return redirect()->route('courier.index')->with('success', 'Courier deleted.');
    }

    /**
     * Get the courier level options.
     *
     * @return array<int, array{value: int, label: string}>
     */
    private function levelOptions(): array
    {
        return collect(CourierLevel::cases())
            ->map(fn (CourierLevel $courierLevel): array => [
                'value' => $courierLevel->value,
                'label' => 'Level '.$courierLevel->value,
            ])
            ->values()
            ->all();
    }
}
